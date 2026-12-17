import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import type { AndroidBuildProvider } from '../providers/buildProvider.ts';
import { GitHubActionsBuildProvider } from '../providers/githubActionsProvider.ts';
import { RemoteWorkerBuildProvider } from '../providers/remoteWorkerProvider.ts';
import type {
  BuildJobRecord,
  BuildServiceStatus,
  GeneratedAndroidFile,
  RepairAttemptRecord,
} from '../types.ts';
import { repairAndroidBuildError } from './geminiAndroidService.ts';
import {
  getGlobalQuotaLimits,
  recordBuildFinished,
  recordBuildStarted,
} from './quotaService.ts';
import {
  classifyFileKind,
  MAX_PROJECT_BYTES,
  MAX_PROJECT_FILES,
  validateAndroidProjectFiles,
} from './safetyValidator.ts';

const MAX_AUTO_REPAIR_ATTEMPTS = 3;
const MAX_BUILD_DURATION_MS = Math.max(
  60_000,
  Number(process.env.APK_MAX_BUILD_DURATION_MS) || 900_000,
);
const ARTIFACT_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours temporary storage retention
const ARTIFACT_BASE_DIR = path.resolve(os.tmpdir(), 'swiftknot-apk-artifacts');

const TOKEN_SECRET =
  process.env.APK_DOWNLOAD_TOKEN_SECRET?.trim() ||
  crypto.randomBytes(32).toString('hex');

const remoteWorkerProvider = new RemoteWorkerBuildProvider();
const githubActionsProvider = new GitHubActionsBuildProvider();

const buildJobs = new Map<string, BuildJobRecord>();
const buildQueue: string[] = [];
let runningCount = 0;
const MAX_GLOBAL_CONCURRENT_BUILDS = 2;

function ensureArtifactDir() {
  if (!fs.existsSync(ARTIFACT_BASE_DIR)) {
    fs.mkdirSync(ARTIFACT_BASE_DIR, { recursive: true });
  }
}

export function getActiveBuildProvider(): AndroidBuildProvider | null {
  if (remoteWorkerProvider.isConfigured()) return remoteWorkerProvider;
  if (githubActionsProvider.isConfigured()) return githubActionsProvider;
  return null;
}

export function getBuildServiceStatus(): BuildServiceStatus {
  const geminiKey = process.env.GEMINI_API_KEY?.trim() || '';
  const geminiConfigured = Boolean(geminiKey && geminiKey !== 'MY_GEMINI_API_KEY');
  const active = getActiveBuildProvider();
  const quotas = getGlobalQuotaLimits();

  const missingConfigItems: string[] = [];
  if (!geminiConfigured) {
    missingConfigItems.push('GEMINI_API_KEY');
  }
  if (!active) {
    missingConfigItems.push(
      ...githubActionsProvider.missingConfig(),
      ...remoteWorkerProvider.missingConfig(),
    );
  }

  return {
    geminiConfigured,
    buildProviderConfigured: Boolean(active),
    activeProvider: active ? active.id : 'none',
    missingConfigItems,
    quotas: {
      maxDailyBuildsPerUser: quotas.maxDailyBuildsPerUser,
      maxHourlyAiGenerations: quotas.maxHourlyAiGenerations,
      maxProjectBytes: MAX_PROJECT_BYTES,
      maxProjectFiles: MAX_PROJECT_FILES,
      maxBuildDurationMs: MAX_BUILD_DURATION_MS,
      maxAutoRepairAttempts: MAX_AUTO_REPAIR_ATTEMPTS,
    },
  };
}

export function createDownloadToken(buildId: string, uid: string): string {
  const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes
  const payload = `${buildId}:${uid}:${expiresAt}`;
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('hex');
  return Buffer.from(`${payload}:${sig}`).toString('base64url');
}

export function verifyDownloadToken(
  token: string,
  expectedBuildId: string,
): { ok: true; uid: string } | { ok: false; reason: string } {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf-8');
    const parts = decoded.split(':');
    if (parts.length !== 4) {
      return { ok: false, reason: 'Malformed download token.' };
    }
    const [buildId, uid, expStr, providedSig] = parts;
    if (buildId !== expectedBuildId) {
      return { ok: false, reason: 'Download token does not match build ID.' };
    }
    const exp = Number(expStr);
    if (!Number.isFinite(exp) || Date.now() > exp) {
      return { ok: false, reason: 'Download link has expired. Request a fresh link.' };
    }

    const expectedSig = crypto
      .createHmac('sha256', TOKEN_SECRET)
      .update(`${buildId}:${uid}:${expStr}`)
      .digest('hex');

    const a = Buffer.from(providedSig, 'hex');
    const b = Buffer.from(expectedSig, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return { ok: false, reason: 'Invalid download token signature.' };
    }
    return { ok: true, uid };
  } catch {
    return { ok: false, reason: 'Invalid download token.' };
  }
}

export function enqueueBuildJob(params: {
  projectId: string;
  ownerId: string;
  appName: string;
  packageName: string;
  versionName: string;
  files: GeneratedAndroidFile[];
}): BuildJobRecord {
  const buildId = `bld_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
  const now = new Date().toISOString();
  const activeProvider = getActiveBuildProvider();

  if (!activeProvider) {
    const unconfiguredJob: BuildJobRecord = {
      id: buildId,
      projectId: params.projectId,
      ownerId: params.ownerId,
      appName: params.appName,
      packageName: params.packageName,
      versionName: params.versionName,
      buildType: 'debug',
      provider: 'unconfigured',
      status: 'unconfigured',
      stage: 'setup_required',
      attempt: 1,
      maxAttempts: MAX_AUTO_REPAIR_ATTEMPTS,
      logs: [
        '[SwiftKnot Build System] Build service setup required.',
        '[SwiftKnot Build System] No external Android SDK build provider is configured.',
        '[SwiftKnot Build System] Configure either GitHub Actions (GITHUB_TOKEN + GITHUB_BUILD_REPO) or an isolated Cloud Build Worker (ANDROID_BUILD_WORKER_URL + ANDROID_BUILD_WORKER_TOKEN).',
        '[SwiftKnot Build System] You can download the complete Gradle Source ZIP right now and compile locally with Android Studio or ./gradlew assembleDebug.',
      ],
      errorMessage:
        'Build service setup required. Configure GitHub Actions or an isolated Android build worker to compile APKs.',
      repairs: [],
      artifactAvailable: false,
      artifactPath: null,
      artifactSizeBytes: 0,
      createdAt: now,
      updatedAt: now,
      completedAt: now,
      cancelRequested: false,
      files: params.files,
    };
    buildJobs.set(buildId, unconfiguredJob);
    return unconfiguredJob;
  }

  const job: BuildJobRecord = {
    id: buildId,
    projectId: params.projectId,
    ownerId: params.ownerId,
    appName: params.appName,
    packageName: params.packageName,
    versionName: params.versionName,
    buildType: 'debug',
    provider: activeProvider.id,
    status: 'queued',
    stage: 'queued',
    attempt: 1,
    maxAttempts: MAX_AUTO_REPAIR_ATTEMPTS,
    logs: [
      `[Queue] Build job ${buildId} queued for ${activeProvider.displayName}.`,
    ],
    errorMessage: '',
    repairs: [],
    artifactAvailable: false,
    artifactPath: null,
    artifactSizeBytes: 0,
    createdAt: now,
    updatedAt: now,
    completedAt: null,
    cancelRequested: false,
    files: params.files,
  };

  buildJobs.set(buildId, job);
  recordBuildStarted(params.ownerId, buildId);
  buildQueue.push(buildId);
  void drainBuildQueue();
  return job;
}

export function getBuildJob(buildId: string): BuildJobRecord | undefined {
  return buildJobs.get(buildId);
}

export function cancelBuildJob(buildId: string, uid: string): { ok: boolean; message: string } {
  const job = buildJobs.get(buildId);
  if (!job) {
    return { ok: false, message: 'Build job not found.' };
  }
  if (job.ownerId !== uid) {
    return { ok: false, message: 'Unauthorized.' };
  }
  if (
    job.status === 'success' ||
    job.status === 'failed' ||
    job.status === 'cancelled' ||
    job.status === 'unconfigured'
  ) {
    return { ok: false, message: `Build is already ${job.status}.` };
  }

  job.cancelRequested = true;
  if (job.status === 'queued') {
    job.status = 'cancelled';
    job.stage = 'cancelled';
    job.completedAt = new Date().toISOString();
    job.updatedAt = job.completedAt;
    job.logs.push('[Queue] Build cancelled before execution started.');
    recordBuildFinished(job.ownerId, job.id);
  } else {
    job.logs.push('[Build] Cancellation requested by user...');
    job.updatedAt = new Date().toISOString();
  }
  return { ok: true, message: 'Build cancellation requested.' };
}

async function drainBuildQueue() {
  if (runningCount >= MAX_GLOBAL_CONCURRENT_BUILDS) return;
  const nextId = buildQueue.shift();
  if (!nextId) return;

  const job = buildJobs.get(nextId);
  if (!job || job.status === 'cancelled') {
    void drainBuildQueue();
    return;
  }

  runningCount += 1;
  try {
    await runBuildWithAutoRepair(job);
  } finally {
    runningCount -= 1;
    recordBuildFinished(job.ownerId, job.id);
    void drainBuildQueue();
  }
}

async function runBuildWithAutoRepair(job: BuildJobRecord) {
  const provider = getActiveBuildProvider();
  if (!provider) {
    job.status = 'unconfigured';
    job.stage = 'setup_required';
    job.errorMessage = 'Build service setup required.';
    job.completedAt = new Date().toISOString();
    job.updatedAt = job.completedAt;
    return;
  }

  let currentFiles = [...job.files];
  let attempt = 1;
  const maxTotalAttempts = 1 + MAX_AUTO_REPAIR_ATTEMPTS; // 1 initial build + up to 3 repair retries

  while (attempt <= maxTotalAttempts) {
    if (job.cancelRequested) {
      job.status = 'cancelled';
      job.stage = 'cancelled';
      job.completedAt = new Date().toISOString();
      job.updatedAt = job.completedAt;
      return;
    }

    job.attempt = attempt;
    job.status = 'building';
    job.stage = attempt === 1 ? 'source_code_creation' : 'rebuild';
    job.updatedAt = new Date().toISOString();
    job.logs.push(
      `[Build] Starting Gradle assembleDebug (attempt ${attempt}/${maxTotalAttempts}) via ${provider.displayName}...`,
    );

    const buildRes = await provider.executeBuild({
      buildId: `${job.id}-a${attempt}`,
      packageName: job.packageName,
      files: currentFiles,
      timeoutMs: MAX_BUILD_DURATION_MS,
      isCancelled: () => job.cancelRequested,
      onLog: (line) => {
        job.logs.push(line);
        if (job.logs.length > 600) {
          job.logs = job.logs.slice(-600);
        }
        job.updatedAt = new Date().toISOString();
      },
      onStage: (stage) => {
        job.stage = stage;
        job.updatedAt = new Date().toISOString();
      },
    });

    if (job.cancelRequested) {
      job.status = 'cancelled';
      job.stage = 'cancelled';
      job.errorMessage = 'Build cancelled by user.';
      job.completedAt = new Date().toISOString();
      job.updatedAt = job.completedAt;
      return;
    }

    if (buildRes.success && buildRes.apkBuffer) {
      ensureArtifactDir();
      const safeFileName = `${job.id}.apk`;
      const targetPath = path.resolve(ARTIFACT_BASE_DIR, safeFileName);
      if (!targetPath.startsWith(ARTIFACT_BASE_DIR + path.sep)) {
        throw new Error('Unsafe artifact path.');
      }
      fs.writeFileSync(targetPath, buildRes.apkBuffer);

      // Mark latest applied repair as verified_fixed ONLY after real build succeeds
      if (job.repairs.length > 0) {
        const lastRepair = job.repairs[job.repairs.length - 1];
        if (lastRepair.status === 'applied') {
          lastRepair.status = 'verified_fixed';
        }
      }

      job.files = currentFiles;
      job.artifactAvailable = true;
      job.artifactPath = targetPath;
      job.artifactSizeBytes = buildRes.apkBuffer.byteLength;
      job.status = 'success';
      job.stage = 'completed';
      job.errorMessage = '';
      job.completedAt = new Date().toISOString();
      job.updatedAt = job.completedAt;
      job.logs.push(
        `[Build] SUCCESS: Debug APK compiled (${buildRes.apkBuffer.byteLength} bytes).`,
      );
      return;
    }

    // Build failed
    const failureLogs = buildRes.logs.slice(-120).join('\n');
    const errorMsg = buildRes.errorMessage || 'Gradle assembleDebug failed.';
    job.errorMessage = errorMsg;

    const repairRetryNumber = attempt; // 1, 2, 3
    if (repairRetryNumber > MAX_AUTO_REPAIR_ATTEMPTS) {
      if (job.repairs.length > 0) {
        const lastRepair = job.repairs[job.repairs.length - 1];
        if (lastRepair.status === 'applied') {
          lastRepair.status = 'failed';
        }
      }
      job.status = 'failed';
      job.stage = 'failed';
      job.completedAt = new Date().toISOString();
      job.updatedAt = job.completedAt;
      job.logs.push(
        `[Repair] Automatic Gemini repair reached maximum ${MAX_AUTO_REPAIR_ATTEMPTS} attempts. Manual debugging required.`,
      );
      return;
    }

    // Trigger Automatic Gemini Error Fixer
    job.status = 'repairing';
    job.stage = 'error_detection';
    job.updatedAt = new Date().toISOString();
    job.logs.push(
      `[Repair] Build error detected. Invoking Gemini Error Fixer (repair ${repairRetryNumber}/${MAX_AUTO_REPAIR_ATTEMPTS})...`,
    );

    try {
      job.stage = 'gemini_repair';
      const repair = await repairAndroidBuildError({
        errorLogs: `${errorMsg}\n${failureLogs}`,
        files: currentFiles,
        packageName: job.packageName,
        attempt: repairRetryNumber,
      });

      const patchedMap = new Map(currentFiles.map((f) => [f.path, f]));
      const changedPaths: string[] = [];

      for (const patch of repair.patches) {
        const existing = patchedMap.get(patch.path);
        patchedMap.set(patch.path, {
          path: patch.path,
          content: patch.content,
          fileKind: existing?.fileKind || classifyFileKind(patch.path),
        });
        changedPaths.push(patch.path);
      }

      const candidateFiles = Array.from(patchedMap.values());
      const validation = validateAndroidProjectFiles(candidateFiles, job.packageName);
      if (!validation.ok) {
        const rejectedRecord: RepairAttemptRecord = {
          attempt: repairRetryNumber,
          originalError: errorMsg,
          explanation: repair.explanation,
          suggestedFix: repair.suggestedFix,
          filesChanged: changedPaths,
          status: 'rejected',
          timestamp: new Date().toISOString(),
        };
        job.repairs.push(rejectedRecord);
        job.logs.push(
          `[Repair] Patch rejected by safety validator: ${validation.reason}`,
        );
        job.status = 'failed';
        job.stage = 'failed';
        job.completedAt = new Date().toISOString();
        job.updatedAt = job.completedAt;
        return;
      }

      currentFiles = validation.files;
      const appliedRecord: RepairAttemptRecord = {
        attempt: repairRetryNumber,
        originalError: errorMsg,
        explanation: repair.explanation,
        suggestedFix: repair.suggestedFix,
        filesChanged: changedPaths,
        status: 'applied',
        timestamp: new Date().toISOString(),
      };
      job.repairs.push(appliedRecord);
      job.logs.push(
        `[Repair] Applied Gemini patch to ${changedPaths.join(', ')}. Starting rebuild...`,
      );
      attempt += 1;
    } catch (repairErr) {
      const msg =
        repairErr instanceof Error ? repairErr.message : 'Gemini repair failed.';
      job.repairs.push({
        attempt: repairRetryNumber,
        originalError: errorMsg,
        explanation: 'Automatic repair could not generate a valid patch.',
        suggestedFix: msg,
        filesChanged: [],
        status: 'failed',
        timestamp: new Date().toISOString(),
      });
      job.logs.push(`[Repair] Error: ${msg}`);
      job.status = 'failed';
      job.stage = 'failed';
      job.completedAt = new Date().toISOString();
      job.updatedAt = job.completedAt;
      return;
    }
  }
}

export function resolveArtifactFile(buildId: string): string | null {
  const job = buildJobs.get(buildId);
  if (!job || !job.artifactAvailable || !job.artifactPath) return null;
  const resolved = path.resolve(job.artifactPath);
  if (!resolved.startsWith(ARTIFACT_BASE_DIR + path.sep)) return null;
  if (!fs.existsSync(resolved)) return null;
  return resolved;
}

// Periodic cleanup of expired temporary APK artifacts
setInterval(() => {
  try {
    if (!fs.existsSync(ARTIFACT_BASE_DIR)) return;
    const now = Date.now();
    for (const file of fs.readdirSync(ARTIFACT_BASE_DIR)) {
      const full = path.resolve(ARTIFACT_BASE_DIR, file);
      if (!full.startsWith(ARTIFACT_BASE_DIR + path.sep)) continue;
      const stat = fs.statSync(full);
      if (now - stat.mtimeMs > ARTIFACT_TTL_MS) {
        fs.unlinkSync(full);
      }
    }
  } catch {
    // Ignore cleanup errors
  }
}, 15 * 60 * 1000).unref();
