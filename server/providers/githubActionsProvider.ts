import JSZip from 'jszip';
import type {
  AndroidBuildProvider,
  ProviderBuildInput,
  ProviderBuildResult,
} from './buildProvider.ts';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class GitHubActionsBuildProvider implements AndroidBuildProvider {
  readonly id = 'github_actions' as const;
  readonly displayName = 'GitHub Actions Android SDK Runner';

  private getConfig() {
    const token = process.env.GITHUB_TOKEN?.trim() || '';
    const repo = process.env.GITHUB_BUILD_REPO?.trim() || '';
    const workflowFile = process.env.GITHUB_WORKFLOW_FILE?.trim() || 'android-build.yml';
    return { token, repo, workflowFile };
  }

  isConfigured(): boolean {
    const { token, repo } = this.getConfig();
    return Boolean(token && repo && repo.includes('/'));
  }

  missingConfig(): string[] {
    const { token, repo } = this.getConfig();
    const missing: string[] = [];
    if (!token) missing.push('GITHUB_TOKEN');
    if (!repo || !repo.includes('/')) missing.push('GITHUB_BUILD_REPO (format: owner/repo)');
    return missing;
  }

  async executeBuild(input: ProviderBuildInput): Promise<ProviderBuildResult> {
    const { token, repo, workflowFile } = this.getConfig();
    const [owner, repoName] = repo.split('/');
    const apiBase = `https://api.github.com/repos/${owner}/${repoName}`;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      'User-Agent': 'SwiftKnot-APK-Builder',
    };

    const branchName = `builds/${input.buildId}`;
    const collectedLogs: string[] = [];
    const log = (msg: string) => {
      collectedLogs.push(msg);
      input.onLog(msg);
    };

    const ghFetch = async (urlPath: string, init?: RequestInit) => {
      const res = await fetch(`${apiBase}${urlPath}`, {
        ...init,
        headers: { ...headers, ...(init?.headers || {}) },
      });
      return res;
    };

    try {
      input.onStage('dependency_installation');
      log(`[GitHubActions] Staging isolated build branch ${branchName}...`);

      // 1. Get default branch SHA
      const repoRes = await ghFetch('');
      if (!repoRes.ok) {
        const body = await repoRes.text();
        throw new Error(`GitHub repository access failed (${repoRes.status}): ${body.slice(0, 300)}`);
      }
      const repoData = (await repoRes.json()) as { default_branch: string };
      const refRes = await ghFetch(`/git/ref/heads/${repoData.default_branch}`);
      if (!refRes.ok) {
        throw new Error(`Could not resolve default branch ${repoData.default_branch}`);
      }
      const refData = (await refRes.json()) as { object: { sha: string } };
      const baseCommitSha = refData.object.sha;

      const commitRes = await ghFetch(`/git/commits/${baseCommitSha}`);
      const commitData = (await commitRes.json()) as { tree: { sha: string } };

      // 2. Create blobs + tree preserving .github/workflows/android-build.yml from base tree
      const treeEntries: {
        path: string;
        mode: string;
        type: string;
        sha: string;
      }[] = [];

      for (const file of input.files) {
        const blobRes = await ghFetch('/git/blobs', {
          method: 'POST',
          body: JSON.stringify({
            content: Buffer.from(file.content, 'utf-8').toString('base64'),
            encoding: 'base64',
          }),
        });
        if (!blobRes.ok) {
          throw new Error(`Failed staging file ${file.path} to GitHub.`);
        }
        const blobData = (await blobRes.json()) as { sha: string };
        treeEntries.push({
          path: file.path,
          mode: '100644',
          type: 'blob',
          sha: blobData.sha,
        });
      }

      const treeRes = await ghFetch('/git/trees', {
        method: 'POST',
        body: JSON.stringify({
          base_tree: commitData.tree.sha,
          tree: treeEntries,
        }),
      });
      if (!treeRes.ok) {
        throw new Error('Failed creating Git tree for Android build.');
      }
      const treeData = (await treeRes.json()) as { sha: string };

      const newCommitRes = await ghFetch('/git/commits', {
        method: 'POST',
        body: JSON.stringify({
          message: `SwiftKnot Android build ${input.buildId}`,
          tree: treeData.sha,
          parents: [baseCommitSha],
        }),
      });
      const newCommitData = (await newCommitRes.json()) as { sha: string };

      const createRefRes = await ghFetch('/git/refs', {
        method: 'POST',
        body: JSON.stringify({
          ref: `refs/heads/${branchName}`,
          sha: newCommitData.sha,
        }),
      });
      if (!createRefRes.ok) {
        throw new Error('Failed creating temporary GitHub build branch.');
      }

      // 3. Dispatch workflow
      input.onStage('gradle_build');
      log(`[GitHubActions] Triggering workflow ${workflowFile} on ${branchName}...`);
      const dispatchStartedAt = Date.now() - 5000;
      const dispatchRes = await ghFetch(`/actions/workflows/${workflowFile}/dispatches`, {
        method: 'POST',
        body: JSON.stringify({
          ref: branchName,
          inputs: {
            build_id: input.buildId,
            package_name: input.packageName,
          },
        }),
      });
      if (!dispatchRes.ok) {
        const errBody = await dispatchRes.text();
        throw new Error(`Failed dispatching GitHub workflow (${dispatchRes.status}): ${errBody}`);
      }

      // 4. Poll for workflow run
      let runId: number | null = null;
      let conclusion: string | null = null;
      const deadline = Date.now() + input.timeoutMs;

      while (Date.now() < deadline) {
        if (input.isCancelled()) {
          if (runId) {
            await ghFetch(`/actions/runs/${runId}/cancel`, { method: 'POST' });
          }
          return {
            success: false,
            logs: collectedLogs,
            errorMessage: 'Build cancelled by user.',
          };
        }

        await sleep(5000);

        if (!runId) {
          const runsRes = await ghFetch(
            `/actions/runs?branch=${encodeURIComponent(branchName)}&event=workflow_dispatch&per_page=5`,
          );
          if (runsRes.ok) {
            const runsData = (await runsRes.json()) as {
              workflow_runs?: {
                id: number;
                created_at: string;
                status: string;
                conclusion: string | null;
              }[];
            };
            const matched = runsData.workflow_runs?.find(
              (r) => new Date(r.created_at).getTime() >= dispatchStartedAt,
            );
            if (matched) {
              runId = matched.id;
              log(`[GitHubActions] Workflow Run #${runId} started (status: ${matched.status}).`);
            }
          }
          continue;
        }

        const runRes = await ghFetch(`/actions/runs/${runId}`);
        if (runRes.ok) {
          const runData = (await runRes.json()) as {
            status: string;
            conclusion: string | null;
          };
          log(`[GitHubActions] Run #${runId} status: ${runData.status}`);
          if (runData.status === 'completed') {
            conclusion = runData.conclusion;
            break;
          }
        }
      }

      if (!runId) {
        throw new Error('Timed out waiting for GitHub Actions workflow run to start.');
      }

      // Fetch real job logs
      const jobsRes = await ghFetch(`/actions/runs/${runId}/jobs`);
      if (jobsRes.ok) {
        const jobsData = (await jobsRes.json()) as {
          jobs?: { id: number; name: string }[];
        };
        const firstJob = jobsData.jobs?.[0];
        if (firstJob) {
          const logRes = await ghFetch(`/actions/jobs/${firstJob.id}/logs`);
          if (logRes.ok) {
            const rawLogs = await logRes.text();
            const tailLines = rawLogs.split('\n').slice(-220);
            for (const line of tailLines) {
              collectedLogs.push(line);
              input.onLog(line);
            }
          }
        }
      }

      if (conclusion !== 'success') {
        return {
          success: false,
          logs: collectedLogs,
          errorMessage: `Gradle build failed on GitHub Actions (conclusion: ${conclusion || 'timeout'}).`,
        };
      }

      // 5. Download APK artifact zip
      input.onStage('apk_packaging');
      log('[GitHubActions] Downloading compiled APK artifact...');
      const artifactsRes = await ghFetch(`/actions/runs/${runId}/artifacts`);
      if (!artifactsRes.ok) {
        throw new Error('Failed listing workflow artifacts.');
      }
      const artifactsData = (await artifactsRes.json()) as {
        artifacts?: { id: number; name: string; archive_download_url: string }[];
      };
      const targetArtifact = artifactsData.artifacts?.find((a) =>
        a.name.includes(input.buildId),
      ) || artifactsData.artifacts?.[0];

      if (!targetArtifact) {
        throw new Error('Workflow succeeded but no APK artifact was uploaded.');
      }

      const zipRes = await ghFetch(`/actions/artifacts/${targetArtifact.id}/zip`);
      if (!zipRes.ok) {
        throw new Error(`Failed downloading APK artifact archive (${zipRes.status}).`);
      }
      const zipArrayBuf = await zipRes.arrayBuffer();
      const zip = await JSZip.loadAsync(zipArrayBuf);
      const apkEntry = Object.values(zip.files).find(
        (entry) => !entry.dir && entry.name.endsWith('.apk'),
      );
      if (!apkEntry) {
        throw new Error('Downloaded artifact archive did not contain an .apk file.');
      }

      const apkBuffer = await apkEntry.async('nodebuffer');
      log(`[GitHubActions] APK ready (${apkBuffer.byteLength} bytes).`);

      return {
        success: true,
        logs: collectedLogs,
        apkBuffer,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'GitHub Actions build failed.';
      log(`[GitHubActions] Error: ${msg}`);
      return {
        success: false,
        logs: collectedLogs,
        errorMessage: msg,
      };
    } finally {
      // Always clean up temporary GitHub branch
      try {
        await ghFetch(`/git/refs/heads/${branchName}`, { method: 'DELETE' });
      } catch {
        // Ignore cleanup errors if branch wasn't created
      }
    }
  }
}
