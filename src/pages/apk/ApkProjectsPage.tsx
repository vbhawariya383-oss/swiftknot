import {
  AlertCircle,
  Download,
  ExternalLink,
  FileArchive,
  LogIn,
  Plus,
  Terminal,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApkBuilderSubnav } from '../../components/apk/ApkBuilderSubnav';
import { SeoHead } from '../../components/SeoHead';
import { useAuth } from '../../contexts/AuthContext';
import { downloadProjectSourceZip } from '../../services/apkApiClient';
import {
  deleteProjectFromFirestore,
  getProjectWithFiles,
  listUserProjects,
  type StoredApkProject,
} from '../../services/apkProjectStore';
import { formatBytes } from '../../utils/toolHelpers';

const STATUS_STYLES: Record<string, string> = {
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
  generated:
    'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  cancelled:
    'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400',
};

export function ApkProjectsPage() {
  const { user, authReady, signingIn, signInWithGoogle, getIdToken } = useAuth();
  const [projects, setProjects] = useState<StoredApkProject[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const list = await listUserProjects(user.uid);
      setProjects(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed loading projects.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user) {
      void loadProjects();
    } else if (authReady && !user) {
      setProjects([]);
    }
  }, [authReady, user, loadProjects]);

  const handleDownloadZip = async (proj: StoredApkProject) => {
    if (!user) return;
    setBusyId(proj.id);
    setError('');
    try {
      const { files } = await getProjectWithFiles(proj.id, user.uid);
      const token = await getIdToken();
      await downloadProjectSourceZip(token, {
        appName: proj.appName,
        packageName: proj.packageName,
        files: files.map((f) => ({
          path: f.path,
          content: f.content,
          fileKind: f.fileKind,
        })),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not download source ZIP.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (projectId: string) => {
    if (!user) return;
    setBusyId(projectId);
    setError('');
    try {
      await deleteProjectFromFirestore(projectId, user.uid);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete project.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <SeoHead
        title="My Projects – AI Android APK Builder | SwiftKnot"
        description="Manage your saved Gemini-generated Android projects, inspect source code, check build status, view logs, and download APKs or source ZIPs."
        path="/apk-builder/projects"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'AI APK Builder', path: '/apk-builder' },
          { name: 'My Projects', path: '/apk-builder/projects' },
        ]}
      />

      <div className="min-h-screen bg-slate-50/50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <ApkBuilderSubnav />

        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                My Projects
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Private Android projects, source exports, and build history tied to your
                signed-in account.
              </p>
            </div>
            <Link
              to="/apk-builder/new"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New App</span>
            </Link>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {!authReady ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              Loading session...
            </div>
          ) : !user ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Sign in to View Your Projects
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
                Projects and build logs are private to your account. Sign in with Google
                to view, build, download, or delete your Android projects.
              </p>
              <button
                type="button"
                disabled={signingIn}
                onClick={signInWithGoogle}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-blue-700 hover:to-violet-700"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
            </div>
          ) : loading ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              Loading your Android projects...
            </div>
          ) : projects.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                No Android Projects Yet
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Describe an app or 2D/3D game to generate your first Gradle project.
              </p>
              <Link
                to="/apk-builder/new"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create First Project</span>
              </Link>
            </div>
          ) : (
            <div className="mt-8 space-y-4">
              {projects.map((proj) => (
                <article
                  key={proj.id}
                  className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <img
                      src={proj.iconDataUrl}
                      alt={`${proj.appName} icon`}
                      className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover dark:border-slate-700"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                          to={`/apk-builder/project/${proj.id}`}
                          className="font-display text-lg font-bold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                        >
                          {proj.appName}
                        </Link>
                        <span
                          className={`rounded-lg border px-2 py-0.5 text-xs font-semibold ${
                            STATUS_STYLES[proj.latestBuildStatus] || STATUS_STYLES.generated
                          }`}
                        >
                          {proj.latestBuildStatus}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {proj.packageName} · {proj.language === 'kotlin' ? 'Kotlin' : 'Java'} · API{' '}
                        {proj.minSdk}+ · {proj.fileCount} files ({formatBytes(proj.totalSizeBytes)})
                      </p>
                      <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                        {proj.prompt}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/apk-builder/project/${proj.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open Project</span>
                    </Link>

                    <button
                      type="button"
                      disabled={busyId === proj.id}
                      onClick={() => handleDownloadZip(proj)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <FileArchive className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Source ZIP</span>
                    </button>

                    {proj.latestBuildId && (
                      <Link
                        to={`/apk-builder/build/${proj.latestBuildId}?projectId=${encodeURIComponent(
                          proj.id,
                        )}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {proj.latestBuildStatus === 'success' ? (
                          <>
                            <Download className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                            <span>Build / APK</span>
                          </>
                        ) : (
                          <>
                            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Build Logs</span>
                          </>
                        )}
                      </Link>
                    )}

                    {confirmDeleteId === proj.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === proj.id}
                          onClick={() => handleDelete(proj.id)}
                          className="rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(proj.id)}
                        aria-label={`Delete ${proj.appName}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-800 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
