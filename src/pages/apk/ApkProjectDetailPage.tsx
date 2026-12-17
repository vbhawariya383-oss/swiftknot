import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Download,
  FileArchive,
  Hammer,
  Loader2,
  LogIn,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApkBuilderSubnav } from '../../components/apk/ApkBuilderSubnav';
import {
  type ExplorerFileItem,
  SourceCodeExplorer,
} from '../../components/apk/SourceCodeExplorer';
import { SeoHead } from '../../components/SeoHead';
import { useAuth } from '../../contexts/AuthContext';
import {
  downloadProjectSourceZip,
  startAndroidBuildApi,
} from '../../services/apkApiClient';
import {
  getProjectWithFiles,
  saveBuildRecordToFirestore,
  type StoredApkProject,
  type StoredBuildRecord,
  type StoredProjectFile,
  updateProjectFileContent,
} from '../../services/apkProjectStore';
import { formatBytes } from '../../utils/toolHelpers';

const PROJECT_TYPE_LABELS: Record<string, string> = {
  android_app: 'Android Application',
  game_2d: '2D Game',
  game_3d: '3D Game (OpenGL ES)',
  utility_app: 'Utility App',
  educational_app: 'Educational App',
  business_app: 'Business App',
};

const BUILD_STATUS_BADGE: Record<string, string> = {
  success:
    'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
  building:
    'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300',
  repairing:
    'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900/60 dark:bg-violet-950/40 dark:text-violet-300',
  queued:
    'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-300',
  failed:
    'border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300',
  unconfigured:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
  cancelled:
    'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400',
};

export function ApkProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, authReady, signingIn, signInWithGoogle, getIdToken } = useAuth();

  const [project, setProject] = useState<StoredApkProject | null>(null);
  const [files, setFiles] = useState<StoredProjectFile[]>([]);
  const [builds, setBuilds] = useState<StoredBuildRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [building, setBuilding] = useState(false);
  const [exportingZip, setExportingZip] = useState(false);
  const [error, setError] = useState('');

  const loadWorkspace = useCallback(async () => {
    if (!user || !id) return;
    setLoading(true);
    setError('');
    try {
      const data = await getProjectWithFiles(id, user.uid);
      setProject(data.project);
      setFiles(data.files);
      setBuilds(data.builds);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load project workspace.');
    } finally {
      setLoading(false);
    }
  }, [user, id]);

  useEffect(() => {
    if (authReady && user && id) {
      void loadWorkspace();
    }
  }, [authReady, user, id, loadWorkspace]);

  const handleSaveFile = async (item: ExplorerFileItem, nextContent: string) => {
    if (!project || !item.id) {
      throw new Error('Missing file identifier.');
    }
    if (!nextContent.trim()) {
      throw new Error('File content cannot be empty.');
    }
    if (new TextEncoder().encode(nextContent).length > 140_000) {
      throw new Error('Edited file exceeds the 140 KB per-file limit.');
    }
    if (/GEMINI_API_KEY|AIzaSy[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}/.test(nextContent)) {
      throw new Error('Blocked: do not embed secrets or API keys inside project files.');
    }

    await updateProjectFileContent({
      projectId: project.id,
      fileId: item.id,
      content: nextContent,
      allFiles: files,
    });

    const nextSize = new TextEncoder().encode(nextContent).length;
    setFiles((prev) =>
      prev.map((f) =>
        f.id === item.id ? { ...f, content: nextContent, sizeBytes: nextSize } : f,
      ),
    );
  };

  const handleDownloadZip = async () => {
    if (!project || files.length === 0) return;
    setExportingZip(true);
    setError('');
    try {
      const token = await getIdToken();
      await downloadProjectSourceZip(token, {
        appName: project.appName,
        packageName: project.packageName,
        files: files.map((f) => ({
          path: f.path,
          content: f.content,
          fileKind: f.fileKind,
        })),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed exporting source ZIP.');
    } finally {
      setExportingZip(false);
    }
  };

  const handleStartBuild = async () => {
    if (!project || !user || files.length === 0) return;
    setBuilding(true);
    setError('');
    try {
      const token = await getIdToken();
      const { build } = await startAndroidBuildApi(token, {
        projectId: project.id,
        appName: project.appName,
        packageName: project.packageName,
        versionName: '1.0.0',
        files: files.map((f) => ({
          path: f.path,
          content: f.content,
          fileKind: f.fileKind,
        })),
      });

      await saveBuildRecordToFirestore({
        projectId: project.id,
        ownerId: user.uid,
        build: {
          id: build.id,
          provider: build.provider,
          status: build.status,
          stage: build.stage,
          attempt: build.attempt,
          maxAttempts: build.maxAttempts,
          logs: build.logs,
          errorMessage: build.errorMessage,
          repairSummary: '',
          artifactAvailable: build.artifactAvailable,
          artifactSizeBytes: build.artifactSizeBytes,
          versionName: build.versionName,
        },
      });

      navigate(`/apk-builder/build/${build.id}?projectId=${encodeURIComponent(project.id)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed starting Android APK build.');
    } finally {
      setBuilding(false);
    }
  };

  return (
    <>
      <SeoHead
        title={`${project ? project.appName : 'Android Project'} – SwiftKnot AI APK Builder`}
        description="Inspect Gemini-generated Android source files, review the architecture plan, export Gradle source ZIP, and compile a debug APK."
        path={`/apk-builder/project/${id || ''}`}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'AI APK Builder', path: '/apk-builder' },
          { name: 'My Projects', path: '/apk-builder/projects' },
          { name: project?.appName || 'Workspace', path: `/apk-builder/project/${id || ''}` },
        ]}
      />

      <div className="min-h-screen bg-slate-50/50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <ApkBuilderSubnav />

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/apk-builder/projects"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to My Projects</span>
            </Link>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {!authReady ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              Loading session...
            </div>
          ) : !user ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Sign in to Open This Project
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
                Android source code and APK build pipelines are private to your signed-in Google account.
              </p>
              <button
                type="button"
                disabled={signingIn}
                onClick={signInWithGoogle}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
            </div>
          ) : loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              Loading Android workspace...
            </div>
          ) : !project ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Project Not Found
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                This project does not exist or belongs to a different account.
              </p>
              <Link
                to="/apk-builder/projects"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Return to My Projects
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Project Header Card */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                  <div className="flex items-start gap-4 min-w-0">
                    <img
                      src={project.iconDataUrl}
                      alt={`${project.appName} icon`}
                      className="h-14 w-14 shrink-0 rounded-2xl border border-slate-200 object-cover dark:border-slate-700"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                          {project.appName}
                        </h1>
                        <span className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
                          {project.language === 'kotlin' ? 'Kotlin' : 'Java'}
                        </span>
                        <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {PROJECT_TYPE_LABELS[project.projectType] || project.projectType}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {project.packageName} · Min SDK API {project.minSdk}+ · {files.length} files (
                        {formatBytes(
                          files.reduce(
                            (sum, f) => sum + (f.sizeBytes ?? new TextEncoder().encode(f.content).length),
                            0,
                          ),
                        )}
                        )
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      disabled={exportingZip || files.length === 0}
                      onClick={handleDownloadZip}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      {exportingZip ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <FileArchive className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>Download Source ZIP</span>
                    </button>

                    <button
                      type="button"
                      disabled={building || files.length === 0}
                      onClick={handleStartBuild}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:from-blue-700 hover:to-violet-700 disabled:opacity-50"
                    >
                      {building ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Submitting Build...</span>
                        </>
                      ) : (
                        <>
                          <Hammer className="h-4 w-4" aria-hidden="true" />
                          <span>Build Debug APK</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Plan & Prompt Summary */}
                <div className="mt-6 grid gap-4 border-t border-slate-200 pt-5 dark:border-slate-800 lg:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Original Prompt
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {project.prompt}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Gemini Implementation Plan
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Validated Structure</span>
                      </span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {project.planSummary}
                    </p>
                  </div>
                </div>
              </section>

              {/* Source Code Explorer */}
              <section>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Source Code Explorer
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Inspect generated Kotlin/Java files, AndroidManifest.xml, Gradle scripts, and XML resources. Edit and save any file safely before compiling.
                    </p>
                  </div>
                </div>
                <SourceCodeExplorer files={files} onSaveFile={handleSaveFile} />
              </section>

              {/* Project Build History */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Build History
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Previous debug APK compilation runs for this project.
                    </p>
                  </div>
                </div>

                {builds.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                    No builds started yet. Click <strong>Build Debug APK</strong> above to queue a real Gradle build.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                    {builds.map((b) => (
                      <div
                        key={b.id}
                        className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                              {b.id}
                            </span>
                            <span
                              className={`rounded-lg border px-2 py-0.5 text-xs font-semibold ${
                                BUILD_STATUS_BADGE[b.status] || BUILD_STATUS_BADGE.cancelled
                              }`}
                            >
                              {b.status}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                              Attempt {b.attempt}/{b.maxAttempts}
                            </span>
                          </div>
                          <p className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              Provider: {b.provider} · Stage: {b.stage}
                              {b.artifactSizeBytes > 0 ? ` · ${formatBytes(b.artifactSizeBytes)}` : ''}
                            </span>
                          </p>
                        </div>

                        <Link
                          to={`/apk-builder/build/${b.id}?projectId=${encodeURIComponent(project.id)}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {b.status === 'success' ? (
                            <>
                              <Download className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                              <span>View Build / APK</span>
                            </>
                          ) : (
                            <>
                              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Inspect Logs</span>
                            </>
                          )}
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
