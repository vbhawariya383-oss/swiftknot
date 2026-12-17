import type {
  AndroidBuildProvider,
  ProviderBuildInput,
  ProviderBuildResult,
} from './buildProvider.ts';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class RemoteWorkerBuildProvider implements AndroidBuildProvider {
  readonly id = 'remote_worker' as const;
  readonly displayName = 'Isolated Cloud Android Build Worker';

  private getConfig() {
    const url = process.env.ANDROID_BUILD_WORKER_URL?.trim().replace(/\/+$/, '') || '';
    const token = process.env.ANDROID_BUILD_WORKER_TOKEN?.trim() || '';
    return { url, token };
  }

  isConfigured(): boolean {
    const { url, token } = this.getConfig();
    return Boolean(url && token);
  }

  missingConfig(): string[] {
    const { url, token } = this.getConfig();
    const missing: string[] = [];
    if (!url) missing.push('ANDROID_BUILD_WORKER_URL');
    if (!token) missing.push('ANDROID_BUILD_WORKER_TOKEN');
    return missing;
  }

  async executeBuild(input: ProviderBuildInput): Promise<ProviderBuildResult> {
    const { url, token } = this.getConfig();
    const collectedLogs: string[] = [];
    const log = (msg: string) => {
      collectedLogs.push(msg);
      input.onLog(msg);
    };

    try {
      input.onStage('dependency_installation');
      log(`[CloudWorker] Submitting isolated build job ${input.buildId}...`);

      const submitRes = await fetch(`${url}/builds`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          buildId: input.buildId,
          packageName: input.packageName,
          files: input.files.map((f) => ({ path: f.path, content: f.content })),
        }),
      });

      if (!submitRes.ok) {
        const text = await submitRes.text();
        throw new Error(`Build worker rejected job (${submitRes.status}): ${text.slice(0, 300)}`);
      }

      input.onStage('gradle_build');
      const deadline = Date.now() + input.timeoutMs;
      let status = 'queued';

      while (Date.now() < deadline) {
        if (input.isCancelled()) {
          await fetch(`${url}/builds/${encodeURIComponent(input.buildId)}/cancel`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
          }).catch(() => {});
          return {
            success: false,
            logs: collectedLogs,
            errorMessage: 'Build cancelled by user.',
          };
        }

        await sleep(3000);
        const pollRes = await fetch(`${url}/builds/${encodeURIComponent(input.buildId)}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!pollRes.ok) continue;

        const pollData = (await pollRes.json()) as {
          status: string;
          logs?: string[];
          errorMessage?: string;
        };

        if (Array.isArray(pollData.logs)) {
          for (const line of pollData.logs.slice(collectedLogs.length)) {
            collectedLogs.push(line);
            input.onLog(line);
          }
        }

        status = pollData.status;
        if (status === 'success' || status === 'failed' || status === 'cancelled') {
          if (status !== 'success') {
            return {
              success: false,
              logs: collectedLogs,
              errorMessage: pollData.errorMessage || 'Gradle build failed in isolated worker.',
            };
          }
          break;
        }
      }

      if (status !== 'success') {
        throw new Error('Build timed out waiting for isolated worker.');
      }

      input.onStage('apk_packaging');
      log('[CloudWorker] Fetching compiled APK artifact...');
      const apkRes = await fetch(
        `${url}/builds/${encodeURIComponent(input.buildId)}/apk`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!apkRes.ok) {
        throw new Error(`Failed retrieving APK from worker (${apkRes.status}).`);
      }

      const apkBuffer = Buffer.from(await apkRes.arrayBuffer());
      return {
        success: true,
        logs: collectedLogs,
        apkBuffer,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Isolated worker build failed.';
      log(`[CloudWorker] Error: ${msg}`);
      return {
        success: false,
        logs: collectedLogs,
        errorMessage: msg,
      };
    }
  }
}
