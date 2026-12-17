import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  AndroidLanguage,
  AndroidProjectType,
  BuildStatus,
  GeneratedAndroidFile,
  ProjectFileKind,
} from '../../server/types';

export interface StoredApkProject {
  id: string;
  ownerId: string;
  appName: string;
  packageName: string;
  language: AndroidLanguage;
  projectType: AndroidProjectType;
  minSdk: number;
  prompt: string;
  planSummary: string;
  iconDataUrl: string;
  fileCount: number;
  totalSizeBytes: number;
  latestBuildId?: string;
  latestBuildStatus:
    | 'generated'
    | 'queued'
    | 'building'
    | 'repairing'
    | 'success'
    | 'failed'
    | 'cancelled'
    | 'unconfigured';
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface StoredProjectFile {
  id: string;
  projectId: string;
  ownerId: string;
  path: string;
  content: string;
  fileKind: ProjectFileKind;
  sizeBytes: number;
}

export interface StoredBuildRecord {
  id: string;
  projectId: string;
  ownerId: string;
  provider: string;
  status: BuildStatus;
  stage: string;
  attempt: number;
  maxAttempts: number;
  logsSummary: string;
  errorMessage: string;
  repairSummary: string;
  artifactAvailable: boolean;
  artifactSizeBytes: number;
  versionName: string;
  buildType: 'debug';
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function filePathToId(filePath: string, index: number): string {
  const clean = filePath
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 96);
  return `f_${index}_${clean}`;
}

export async function saveGeneratedProjectToFirestore(params: {
  ownerId: string;
  appName: string;
  packageName: string;
  language: AndroidLanguage;
  projectType: AndroidProjectType;
  minSdk: number;
  prompt: string;
  planSummary: string;
  iconDataUrl: string;
  files: GeneratedAndroidFile[];
}): Promise<string> {
  const projectId = makeSafeId('proj');
  const projectRef = doc(db, 'apkProjects', projectId);

  const totalSizeBytes = params.files.reduce(
    (sum, f) => sum + new TextEncoder().encode(f.content).length,
    0,
  );

  try {
    await setDoc(projectRef, {
      id: projectId,
      ownerId: params.ownerId,
      appName: params.appName.slice(0, 60),
      packageName: params.packageName.slice(0, 120),
      language: params.language,
      projectType: params.projectType,
      minSdk: params.minSdk,
      prompt: params.prompt.slice(0, 4000),
      planSummary: params.planSummary.slice(0, 6000),
      iconDataUrl: params.iconDataUrl.slice(0, 16000),
      fileCount: params.files.length,
      totalSizeBytes: Math.min(500000, Math.max(1, totalSizeBytes)),
      latestBuildStatus: 'generated',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const batch = writeBatch(db);
    params.files.slice(0, 40).forEach((file, idx) => {
      const fileId = filePathToId(file.path, idx);
      const fileRef = doc(db, 'apkProjects', projectId, 'files', fileId);
      const sizeBytes = new TextEncoder().encode(file.content).length;
      batch.set(fileRef, {
        id: fileId,
        projectId,
        ownerId: params.ownerId,
        path: file.path.slice(0, 240),
        content: file.content.slice(0, 150000),
        fileKind: file.fileKind,
        sizeBytes,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();

    return projectId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `apkProjects/${projectId}`);
  }
}

export async function listUserProjects(ownerId: string): Promise<StoredApkProject[]> {
  const colPath = 'apkProjects';
  try {
    const q = query(
      collection(db, colPath),
      where('ownerId', '==', ownerId),
      orderBy('updatedAt', 'desc'),
      limit(30),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StoredApkProject);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colPath);
  }
}

export async function getProjectWithFiles(
  projectId: string,
  ownerId: string,
): Promise<{
  project: StoredApkProject | null;
  files: StoredProjectFile[];
  builds: StoredBuildRecord[];
}> {
  const projectPath = `apkProjects/${projectId}`;
  try {
    const projSnap = await getDoc(doc(db, 'apkProjects', projectId));
    if (!projSnap.exists()) {
      return { project: null, files: [], builds: [] };
    }
    const project = projSnap.data() as StoredApkProject;

    const filesSnap = await getDocs(
      query(
        collection(db, 'apkProjects', projectId, 'files'),
        where('ownerId', '==', ownerId),
        limit(40),
      ),
    );
    const files = filesSnap.docs
      .map((d) => d.data() as StoredProjectFile)
      .sort((a, b) => a.path.localeCompare(b.path));

    const buildsSnap = await getDocs(
      query(
        collection(db, 'apkProjects', projectId, 'builds'),
        where('ownerId', '==', ownerId),
        orderBy('createdAt', 'desc'),
        limit(20),
      ),
    );
    const builds = buildsSnap.docs.map((d) => d.data() as StoredBuildRecord);

    return { project, files, builds };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, projectPath);
  }
}

export async function updateProjectFileContent(params: {
  projectId: string;
  fileId: string;
  content: string;
  allFiles: StoredProjectFile[];
}): Promise<void> {
  const filePath = `apkProjects/${params.projectId}/files/${params.fileId}`;
  try {
    const sizeBytes = new TextEncoder().encode(params.content).length;
    await updateDoc(doc(db, 'apkProjects', params.projectId, 'files', params.fileId), {
      content: params.content.slice(0, 150000),
      sizeBytes,
      updatedAt: serverTimestamp(),
    });

    const totalSizeBytes = params.allFiles.reduce(
      (sum, f) =>
        sum + (f.id === params.fileId ? sizeBytes : new TextEncoder().encode(f.content).length),
      0,
    );
    await updateDoc(doc(db, 'apkProjects', params.projectId), {
      totalSizeBytes: Math.min(500000, Math.max(1, totalSizeBytes)),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, filePath);
  }
}

export async function saveBuildRecordToFirestore(params: {
  projectId: string;
  ownerId: string;
  build: {
    id: string;
    provider: string;
    status: BuildStatus;
    stage: string;
    attempt: number;
    maxAttempts: number;
    logs: string[];
    errorMessage: string;
    repairSummary: string;
    artifactAvailable: boolean;
    artifactSizeBytes: number;
    versionName: string;
  };
}): Promise<void> {
  const buildPath = `apkProjects/${params.projectId}/builds/${params.build.id}`;
  const buildRef = doc(db, 'apkProjects', params.projectId, 'builds', params.build.id);

  try {
    const existing = await getDoc(buildRef);
    const logsSummary = params.build.logs.join('\n').slice(-95000);

    if (!existing.exists()) {
      await setDoc(buildRef, {
        id: params.build.id,
        projectId: params.projectId,
        ownerId: params.ownerId,
        provider: params.build.provider.slice(0, 64),
        status: params.build.status,
        stage: params.build.stage.slice(0, 64),
        attempt: params.build.attempt,
        maxAttempts: params.build.maxAttempts,
        logsSummary,
        errorMessage: params.build.errorMessage.slice(0, 8000),
        repairSummary: params.build.repairSummary.slice(0, 20000),
        artifactAvailable: params.build.artifactAvailable,
        artifactSizeBytes: params.build.artifactSizeBytes,
        versionName: params.build.versionName.slice(0, 32),
        buildType: 'debug',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const currentStatus = (existing.data() as StoredBuildRecord).status;
      if (!['success', 'failed', 'cancelled', 'unconfigured'].includes(currentStatus)) {
        await updateDoc(buildRef, {
          status: params.build.status,
          stage: params.build.stage.slice(0, 64),
          attempt: params.build.attempt,
          logsSummary,
          errorMessage: params.build.errorMessage.slice(0, 8000),
          repairSummary: params.build.repairSummary.slice(0, 20000),
          artifactAvailable: params.build.artifactAvailable,
          artifactSizeBytes: params.build.artifactSizeBytes,
          updatedAt: serverTimestamp(),
        });
      }
    }

    await updateDoc(doc(db, 'apkProjects', params.projectId), {
      latestBuildId: params.build.id,
      latestBuildStatus: params.build.status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, buildPath);
  }
}

export async function deleteProjectFromFirestore(
  projectId: string,
  ownerId: string,
): Promise<void> {
  const projectPath = `apkProjects/${projectId}`;
  try {
    const filesSnap = await getDocs(
      query(
        collection(db, 'apkProjects', projectId, 'files'),
        where('ownerId', '==', ownerId),
        limit(40),
      ),
    );
    const buildsSnap = await getDocs(
      query(
        collection(db, 'apkProjects', projectId, 'builds'),
        where('ownerId', '==', ownerId),
        limit(30),
      ),
    );

    const batch = writeBatch(db);
    filesSnap.docs.forEach((d) => batch.delete(d.ref));
    buildsSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'apkProjects', projectId));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, projectPath);
  }
}
