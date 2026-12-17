import type { GeneratedAndroidFile } from '../types.ts';

export interface ProviderBuildInput {
  buildId: string;
  packageName: string;
  files: GeneratedAndroidFile[];
  timeoutMs: number;
  isCancelled: () => boolean;
  onLog: (line: string) => void;
  onStage: (stage: 'dependency_installation' | 'gradle_build' | 'apk_packaging') => void;
}

export interface ProviderBuildResult {
  success: boolean;
  logs: string[];
  errorMessage?: string;
  apkBuffer?: Buffer;
}

export interface AndroidBuildProvider {
  readonly id: 'github_actions' | 'remote_worker';
  readonly displayName: string;
  isConfigured(): boolean;
  missingConfig(): string[];
  executeBuild(input: ProviderBuildInput): Promise<ProviderBuildResult>;
}
