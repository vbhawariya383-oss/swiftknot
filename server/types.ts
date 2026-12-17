export type AndroidLanguage = 'kotlin' | 'java';

export type AndroidProjectType =
  | 'android_app'
  | 'game_2d'
  | 'game_3d'
  | 'utility_app'
  | 'educational_app'
  | 'business_app';

export type ProjectFileKind =
  | 'source'
  | 'manifest'
  | 'gradle'
  | 'layout'
  | 'drawable'
  | 'values'
  | 'other';

export interface GeneratedAndroidFile {
  path: string;
  content: string;
  fileKind: ProjectFileKind;
}

export interface GenerateProjectRequest {
  prompt: string;
  language: AndroidLanguage;
  projectType: AndroidProjectType;
  minSdk: number;
  packageName: string;
  appName: string;
  iconDataUrl?: string;
}

export interface GeneratedProjectPayload {
  appName: string;
  packageName: string;
  language: AndroidLanguage;
  projectType: AndroidProjectType;
  minSdk: number;
  versionName: string;
  planSummary: string;
  dependencies: string[];
  files: GeneratedAndroidFile[];
}

export type BuildStage =
  | 'queued'
  | 'project_generation'
  | 'source_code_creation'
  | 'dependency_installation'
  | 'gradle_build'
  | 'error_detection'
  | 'gemini_repair'
  | 'rebuild'
  | 'apk_packaging'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'setup_required';

export type BuildStatus =
  | 'queued'
  | 'building'
  | 'repairing'
  | 'success'
  | 'failed'
  | 'cancelled'
  | 'unconfigured';

export interface RepairAttemptRecord {
  attempt: number;
  originalError: string;
  explanation: string;
  suggestedFix: string;
  filesChanged: string[];
  status: 'applied' | 'rejected' | 'verified_fixed' | 'failed';
  timestamp: string;
}

export interface BuildJobRecord {
  id: string;
  projectId: string;
  ownerId: string;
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
  artifactPath: string | null;
  artifactSizeBytes: number;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  cancelRequested: boolean;
  files: GeneratedAndroidFile[];
}

export interface BuildServiceStatus {
  geminiConfigured: boolean;
  buildProviderConfigured: boolean;
  activeProvider: 'github_actions' | 'remote_worker' | 'none';
  missingConfigItems: string[];
  quotas: {
    maxDailyBuildsPerUser: number;
    maxHourlyAiGenerations: number;
    maxProjectBytes: number;
    maxProjectFiles: number;
    maxBuildDurationMs: number;
    maxAutoRepairAttempts: number;
  };
}
