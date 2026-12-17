import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileArchive,
  FileCode2,
  Loader2,
  LogIn,
  Plus,
  StopCircle,
  Terminal,
  Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import type { BuildServiceStatus, RepairAttemptRecord } from '../../../server/types';
import { ApkBuilderSubnav } from '../../components/apk/ApkBuilderSubnav';
import { BuildStageTimeline } from '../../components/apk/BuildStageTimeline';
import { SeoHead } from '../../components/SeoHead';
import { useAuth } from '../../contexts/AuthContext';
import {
  type BuildPollResponse,
  cancelAndroidBuildApi,
  downloadProjectSourceZip,
  fetchBuildServiceStatus,
  pollAndroidBuildApi,
} from '../../services/apkApiClient';
import {
  getProjectWithFiles,
  saveBuildRecordToFirestore,
  type StoredApkProject,
  type StoredBuildRecord,
  type StoredProjectFile,
  updateProjectFileContent,
} from '../../services/apkProjectStore';
import { copyToClipboard, formatBytes } from '../../utils/toolHelpers';

const TERMINAL_STATUSES = new Set(['success', 'failed', 'cancelled', 'unconfigured']);

function formatRepairsSummary(repairs: RepairAttemptRecord[]): string {
  return repairs
    .map(
      (r) =>
        `Attempt #${r.attempt} (${r.status}): ${r.explanation} | Fix: ${r.suggestedFix} | Files: ${r.filesChanged.join(', ')}`,
    )
    .join('\n');
}

export function ApkBuildDetailPage() {
  const { id: buildId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const projectIdParam = searchParams.get('projectId') || '';

  const { user, authReady, signingIn, signInWithGoogle, getIdToken } = useAuth();

  const [build, setBuild] = useState<BuildPollResponse | null>(null);
  const [fallbackRecord, setFallbackRecord] = useState<StoredBuildRecord | null>(null);
  const [project, setProject] = useState<StoredApkProject | null>(null);
  const [projectFiles, setProjectFiles] = useState<StoredProjectFile[]>([]);
  const [serviceStatus, setServiceStatus] = useState<BuildServiceStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [zipBusy, setZipBusy] = useState(false);
  const [logsCopied, setLogsCopied] = useState(false);
  const [error, setError] = useState('');

  const logsEndRef = useRef<HTMLDivElement>(null);
  const syncedTerminalRef = useRef<string>('');
  const syncedFilesCountRef = useRef<number>(0);

  useEffect(() => {
    fetchBuildServiceStatus().then(setServiceStatus).catch(() => {});
  }, []);

  const loadFallbackProjectData = useCallback(
    async (projId: string) => {
      if (!user || !projId) return;
      try {
        const data = await getProjectWithFiles(projId, user.uid);
        setProject(data.project);
        setProjectFiles(data.files);
        if (buildId) {
          const found = data.builds.find((b) => b.id === buildId) || null;
          setFallbackRecord(found);
        }
      } catch {
        // Non-fatal fallback load
      }
    },
    [user, buildId],
  );

  useEffect(() => {
    if (authReady && user && projectIdParam) {
      void loadFallbackProjectData(projectIdParam);
    }
  }, [authReady, user, projectIdParam, loadFallbackProjectData]);

  useEffect(() => {
    if (!authReady || !user || !buildId) {
      if (authReady && !user) setLoading(false);
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const pollOnce = async () => {
      try {
        const token = await getIdToken();
        const res = await pollAndroidBuildApi(token, buildId);
        if (cancelled) return;

        const nextBuild = res.build;
        setBuild(nextBuild);
        setError('');
        setLoading(false);

        const resolvedProjectId = nextBuild.projectId || projectIdParam;
        const syncKey = `${nextBuild.status}:${nextBuild.stage}:${nextBuild.attempt}`;

        // Persist updated build state to Firestore
        if (resolvedProjectId && syncedTerminalRef.current !== syncKey) {
          syncedTerminalRef.current = syncKey;
          void saveBuildRecordToFirestore({
            projectId: resolvedProjectId,
            ownerId: user.uid,
            build: {
              id: nextBuild.id,
              provider: nextBuild.provider,
              status: nextBuild.status,
              stage: nextBuild.stage,
              attempt: nextBuild.attempt,
              maxAttempts: nextBuild.maxAttempts,
              logs: nextBuild.logs,
              errorMessage: nextBuild.errorMessage,
              repairSummary: formatRepairsSummary(nextBuild.repairs),
              artifactAvailable: nextBuild.artifactAvailable,
              artifactSizeBytes: nextBuild.artifactSizeBytes,
              versionName: nextBuild.versionName,
            },
          }).catch(() => {});
        }

        // Sync any Gemini-repaired files back to Firestore
        if (
          resolvedProjectId &&
          nextBuild.updatedFiles &&
          nextBuild.repairs.length > syncedFilesCountRef.current &&
          projectFiles.length > 0
        ) {
          syncedFilesCountRef.current = nextBuild.repairs.length;
          for (const updated of nextBuild.updatedFiles) {
            const match = projectFiles.find((f) => f.path === updated.path);
            if (match && match.content !== updated.content) {
              void updateProjectFileContent({
                projectId: resolvedProjectId,
                fileId: match.id,
                content: updated.content,
                allFiles: projectFiles,
              }).catch(() => {});
            }
          }
        }

        if (!TERMINAL_STATUSES.has(nextBuild.status)) {
          timer = setTimeout(pollOnce, 2500);
        }
      } catch (err) {
        if (cancelled) return;
        setLoading(false);
        const msg = err instanceof Error ? err.message : 'Unable to fetch build status.';
        if (!fallbackRecord) {
          setError(msg);
        }
      }
    };

    void pollOnce();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [authReady, user, buildId, getIdToken, projectIdParam, projectFiles, fallbackRecord]);

  useEffect(() => {
    if (build && !TERMINAL_STATUSES.has(build.status)) {
      logsEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [build?.logs.length, build?.status]);

  const handleCancelBuild = async () => {
    if (!buildId || !user) return;
    setCancelling(true);
    setError('');
    try {
      const token = await getIdToken();
      await cancelAndroidBuildApi(token, buildId);
      const refreshed = await pollAndroidBuildApi(token, buildId);
      setBuild(refreshed.build);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel build.');
    } finally {
      setCancelling(false);
    }
  };

  const handleDownloadSourceZip = async () => {
    if (!user) return;
    const filesToZip =
      build?.updatedFiles && build.updatedFiles.length > 0
        ? build.updatedFiles
        : projectFiles.map((f) => ({ path: f.path, content: f.content, fileKind: f.fileKind }));

    const targetAppName = build?.appName || project?.appName || 'android-app';
    const targetPkg = build?.packageName || project?.packageName;

    if (!targetPkg || filesToZip.length === 0) {
      setError('Open the project workspace to export its source ZIP.');
      return;
    }

    setZipBusy(true);
    setError('');
    try {
      const token = await getIdToken();
      await downloadProjectSourceZip(token, {
        appName: targetAppName,
        packageName: targetPkg,
        files: filesToZip,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not export Source ZIP.');
    } finally {
      setZipBusy(false);
    }
  };

  const activeStatus = build?.status || fallbackRecord?.status || 'queued';
  const activeStage = build?.stage || (fallbackRecord?.stage as BuildPollResponse['stage']) || 'queued';
  const activeLogs =
    build?.logs || (fallbackRecord?.logsSummary ? fallbackRecord.logsSummary.split('\n') : []);
  const resolvedProjId = build?.projectId || fallbackRecord?.projectId || projectIdParam;
  const repairsList = build?.repairs || [];

  const handleCopyLogs = async () => {
    const ok = await copyToClipboard(activeLogs.join('\n'));
    if (ok) {
      setLogsCopied(true);
      setTimeout(() => setLogsCopied(false), 1600);
    }
  };

  return (
    <>
      <SeoHead
        title={`APK Build ${buildId || ''} – SwiftKnot AI APK Builder`}
        description="Watch live Android Gradle compilation stages, inspect Gemini automatic build error repairs, view build logs, and download your debug APK."
        path={`/apk-builder/build/${buildId || ''}`}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'AI APK Builder', path: '/apk-builder' },
          { name: 'Build Progress', path: `/apk-builder/build/${buildId || ''}` },
        ]}
      />

      <div className="min-h-screen bg-slate-50/50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <ApkBuilderSubnav />

        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            {resolvedProjId ? (
              <Link
                to={`/apk-builder/project/${resolvedProjId}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Project Workspace</span>
              </Link>
            ) : (
              <Link
                to="/apk-builder/projects"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to My Projects</span>
              </Link>
            )}
          </div>

          {!authReady ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              Loading session...
            </div>
          ) : !user ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Sign in to View Build Progress
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
                Build logs and authenticated APK downloads are accessible only to the project owner.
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
              Connecting to build worker...
            </div>
          ) : !build && !fallbackRecord ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Build Record Unavailable
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {error || 'This build ID was not found or expired from temporary worker memory.'}
              </p>
              <Link
                to="/apk-builder/projects"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
              >
                View My Projects
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error} (Showing persisted Firestore snapshot.)</span>
                </div>
              )}

              {/* Build Header */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {build?.appName || project?.appName || 'Android APK Build'}
                      </h1>
                      <span className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {activeStatus}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                      Build {buildId} · {build?.packageName || project?.packageName || ''} · Provider:{' '}
                      {build?.provider || fallbackRecord?.provider} · Attempt{' '}
                      {build?.attempt || fallbackRecord?.attempt}/
                      {build?.maxAttempts || fallbackRecord?.maxAttempts}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {!TERMINAL_STATUSES.has(activeStatus) && build && (
                      <button
                        type="button"
                        disabled={cancelling}
                        onClick={handleCancelBuild}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                      >
                        <StopCircle className="h-4 w-4" aria-hidden="true" />
                        <span>{cancelling ? 'Cancelling...' : 'Cancel Build'}</span>
                      </button>
                    )}

                    {(projectFiles.length > 0 || (build?.updatedFiles && build.updatedFiles.length > 0)) && (
                      <button
                        type="button"
                        disabled={zipBusy}
                        onClick={handleDownloadSourceZip}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <FileArchive className="h-4 w-4" aria-hidden="true" />
                        <span>{zipBusy ? 'Packing ZIP...' : 'Download Source ZIP'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 9-Stage Progress Timeline */}
                <div className="mt-6">
                  <BuildStageTimeline
                    currentStage={activeStage}
                    status={activeStatus}
                    hasRepairs={
                      repairsList.length > 0 || Boolean(fallbackRecord?.repairSummary)
                    }
                  />
                </div>
              </section>

              {/* Setup Required Honest Notice */}
              {activeStatus === 'unconfigured' && (
                <section className="rounded-2xl border border-amber-200 bg-amber-50/80 p-6 dark:border-amber-900/60 dark:bg-amber-950/30">
                  <div className="flex items-start gap-3">
                    <AlertTriangle
                      className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-lg font-bold text-amber-950 dark:text-amber-200">
                        Build service setup required.
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-amber-900 dark:text-amber-300">
                        A browser cannot compile a genuine Android APK locally, and no external
                        Android SDK runner is configured on this server yet. Your generated Gradle
                        project is complete and ready to export as a ZIP or compile once an external
                        build worker is connected.
                      </p>

                      {serviceStatus && serviceStatus.missingConfigItems.length > 0 && (
                        <div className="mt-3 rounded-xl border border-amber-200 bg-white/80 p-3 text-xs text-slate-700 dark:border-amber-900/60 dark:bg-slate-900/80 dark:text-slate-200">
                          <p className="font-semibold">Missing Server Configuration:</p>
                          <ul className="mt-1 list-disc space-y-0.5 pl-4 font-mono">
                            {serviceStatus.missingConfigItems.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="mt-4 flex flex-wrap gap-3">
                        <Link
                          to="/apk-builder/docs"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800"
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Read Build Runner Setup Docs</span>
                        </Link>
                        {projectFiles.length > 0 && (
                          <button
                            type="button"
                            disabled={zipBusy}
                            onClick={handleDownloadSourceZip}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-50 dark:border-amber-800 dark:bg-slate-900 dark:text-amber-200"
                          >
                            <FileArchive className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Download Complete Gradle ZIP</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Failure Card */}
              {activeStatus === 'failed' && (
                <section className="rounded-2xl border border-red-200 bg-red-50/80 p-6 dark:border-red-900/60 dark:bg-red-950/30">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
                    <div>
                      <h2 className="font-display text-lg font-bold text-red-900 dark:text-red-200">
                        Build Failed
                      </h2>
                      <p className="mt-1 text-sm text-red-800 dark:text-red-300">
                        {build?.errorMessage ||
                          fallbackRecord?.errorMessage ||
                          'Gradle compilation failed. Review the logs and automatic repair suggestions below.'}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Completed APK Download Card — ONLY rendered on verified real artifact success */}
              {build &&
                build.status === 'success' &&
                build.artifactAvailable &&
                build.downloadUrl && (
                  <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-6 shadow-xs dark:border-emerald-900/60 dark:from-emerald-950/30 dark:to-slate-900">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      <div className="flex-1">
                        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                          Debug APK Ready for Download
                        </h2>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                          Compiled cleanly by Gradle. Download links expire automatically after 15
                          minutes and artifacts purge after 2 hours.
                        </p>

                        <dl className="mt-5 grid gap-4 rounded-xl border border-emerald-200/80 bg-white/90 p-4 text-xs dark:border-emerald-900/50 dark:bg-slate-950/70 sm:grid-cols-3 lg:grid-cols-6">
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">App Name</dt>
                            <dd className="mt-1 font-semibold text-slate-900 dark:text-white">
                              {build.appName}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Package Name</dt>
                            <dd className="mt-1 truncate font-mono font-semibold text-slate-900 dark:text-white">
                              {build.packageName}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Version</dt>
                            <dd className="mt-1 font-mono font-semibold text-slate-900 dark:text-white">
                              {build.versionName}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">APK File Size</dt>
                            <dd className="mt-1 font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                              {formatBytes(build.artifactSizeBytes)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Build Type</dt>
                            <dd className="mt-1 font-semibold uppercase text-slate-900 dark:text-white">
                              {build.buildType}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Timestamp / Status</dt>
                            <dd className="mt-1 font-semibold text-emerald-700 dark:text-emerald-400">
                              {new Date(build.completedAt || build.updatedAt).toLocaleTimeString()} ·
                              Passed
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <a
                            href={build.downloadUrl}
                            download
                            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-emerald-700 hover:to-teal-700"
                          >
                            <Download className="h-4 w-4" aria-hidden="true" />
                            <span>Download APK</span>
                          </a>

                          {projectFiles.length > 0 && (
                            <button
                              type="button"
                              disabled={zipBusy}
                              onClick={handleDownloadSourceZip}
                              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              <FileArchive className="h-4 w-4" aria-hidden="true" />
                              <span>Download Source ZIP</span>
                            </button>
                          )}

                          <a
                            href="#build-logs-panel"
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            <Terminal className="h-4 w-4" aria-hidden="true" />
                            <span>View Build Logs</span>
                          </a>

                          <Link
                            to="/apk-builder/new"
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>Create Another App</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </section>
                )}

              {/* Automatic Gemini Error Fixer Panel */}
              {(repairsList.length > 0 ||
                activeStatus === 'repairing' ||
                Boolean(fallbackRecord?.repairSummary)) && (
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Wrench className="h-5 w-5 text-violet-600 dark:text-violet-400" aria-hidden="true" />
                      <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        Automatic Gemini Error Fixer
                      </h2>
                    </div>
                    {activeStatus === 'repairing' && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>Diagnosing &amp; patching code...</span>
                      </span>
                    )}
                  </div>

                  {repairsList.length > 0 ? (
                    <div className="mt-4 space-y-4">
                      {repairsList.map((rep) => (
                        <article
                          key={rep.attempt}
                          className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                              Repair Retry #{rep.attempt}
                            </span>
                            <span className="rounded-md bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-800 dark:bg-violet-950 dark:text-violet-300">
                              {rep.status.replace('_', ' ')}
                            </span>
                          </div>

                          <div className="mt-3 grid gap-3 lg:grid-cols-2">
                            <div>
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                Original Error
                              </p>
                              <pre className="mt-1 max-h-36 overflow-auto rounded-lg bg-slate-900 p-2.5 font-mono text-[11px] text-rose-300">
                                {rep.originalError}
                              </pre>
                            </div>
                            <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                              <div>
                                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                  AI Explanation
                                </p>
                                <p className="mt-0.5 leading-relaxed">{rep.explanation}</p>
                              </div>
                              <div>
                                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                  Suggested Fix Applied
                                </p>
                                <p className="mt-0.5 leading-relaxed">{rep.suggestedFix}</p>
                              </div>
                            </div>
                          </div>

                          {rep.filesChanged.length > 0 && (
                            <div className="mt-3 flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                                <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Files Changed:
                              </span>
                              {rep.filesChanged.map((fp) => (
                                <span
                                  key={fp}
                                  className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                >
                                  {fp}
                                </span>
                              ))}
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  ) : fallbackRecord?.repairSummary ? (
                    <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-slate-900 p-4 font-mono text-xs text-slate-200">
                      {fallbackRecord.repairSummary}
                    </pre>
                  ) : null}
                </section>
              )}

              {/* Live Build Logs Console */}
              <section
                id="build-logs-panel"
                className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-xs dark:border-slate-800"
              >
                <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3 text-slate-100">
                  <div className="flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-blue-400" aria-hidden="true" />
                    <h2 className="font-display text-sm font-semibold">Gradle Build Logs</h2>
                    {!TERMINAL_STATUSES.has(activeStatus) && (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin text-blue-400"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyLogs}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
                  >
                    {logsCopied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{logsCopied ? 'Copied' : 'Copy Logs'}</span>
                  </button>
                </div>

                <div className="max-h-[420px] overflow-y-auto p-4 font-mono text-xs leading-6 text-slate-200">
                  {activeLogs.length === 0 ? (
                    <p className="text-slate-500">Waiting for build log output...</p>
                  ) : (
                    activeLogs.map((line, i) => (
                      <div key={i} className="whitespace-pre-wrap break-words">
                        {line}
                      </div>
                    ))
                  )}
                  <div ref={logsEndRef} />
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
