import type {
  AndroidLanguage,
  AndroidProjectType,
  BuildServiceStatus,
  BuildStage,
  BuildStatus,
  GeneratedAndroidFile,
  GeneratedProjectPayload,
  RepairAttemptRecord,
} from '../../server/types';
import type { UserQuotaSnapshot } from '../../server/services/quotaService';

export interface BuildPollResponse {
  id: string;
  projectId: string;
  appName: string;
  packageName: string;
  versionName: string;
  buildType: 'debug';
  provider: 'github_actions' | 'remote_worker' | 'unconfigured';
  status: BuildStatus;
  stage: BuildStage;
  attempt: number;
  maxAttempts: number;
  logs: string[];
  errorMessage: string;
  repairs: RepairAttemptRecord[];
  artifactAvailable: boolean;
  artifactSizeBytes: number;
  downloadUrl?: string | null;
  updatedFiles?: GeneratedAndroidFile[];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const text = await res.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(text || `Server error (${res.status}).`);
  }
  if (!res.ok) {
    throw new Error(
      typeof parsed.error === 'string' ? parsed.error : `Request failed (${res.status}).`,
    );
  }
  return parsed as T;
}

export async function fetchBuildServiceStatus(): Promise<BuildServiceStatus> {
  const res = await fetch('/api/apk/status');
  return parseJsonOrThrow<BuildServiceStatus>(res);
}

export async function fetchUserQuota(idToken: string): Promise<UserQuotaSnapshot> {
  const res = await fetch('/api/apk/quota', {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  return parseJsonOrThrow<UserQuotaSnapshot>(res);
}

export async function generateAndroidProjectApi(
  idToken: string,
  body: {
    prompt: string;
    language: AndroidLanguage;
    projectType: AndroidProjectType;
    minSdk: number;
    packageName: string;
    appName: string;
  },
): Promise<{ project: GeneratedProjectPayload; quota: UserQuotaSnapshot }> {
  const res = await fetch('/api/apk/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(body),
  });
  return parseJsonOrThrow(res);
}

export async function downloadProjectSourceZip(
  idToken: string,
  body: {
    appName: string;
    packageName: string;
    files: { path: string; content: string; fileKind: string }[];
  },
): Promise<void> {
  const res = await fetch('/api/apk/source-zip', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || 'Failed exporting source ZIP.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const slug =
    body.appName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'android-project';
  a.download = `${slug}-source.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function startAndroidBuildApi(
  idToken: string,
  body: {
    projectId: string;
    appName: string;
    packageName: string;
    versionName: string;
    files: { path: string; content: string; fileKind: string }[];
  },
): Promise<{ build: BuildPollResponse; quota: UserQuotaSnapshot }> {
  const res = await fetch('/api/apk/builds', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(body),
  });
  return parseJsonOrThrow(res);
}

export async function pollAndroidBuildApi(
  idToken: string,
  buildId: string,
): Promise<{ build: BuildPollResponse }> {
  const res = await fetch(`/api/apk/builds/${encodeURIComponent(buildId)}`, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  return parseJsonOrThrow(res);
}

export async function cancelAndroidBuildApi(
  idToken: string,
  buildId: string,
): Promise<{ message: string }> {
  const res = await fetch(`/api/apk/builds/${encodeURIComponent(buildId)}/cancel`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${idToken}` },
  });
  return parseJsonOrThrow(res);
}
