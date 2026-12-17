import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  FolderGit2,
  Hammer,
  Plus,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { BuildServiceStatus } from '../../../server/types';
import { ApkBuilderSubnav } from '../../components/apk/ApkBuilderSubnav';
import { SeoHead } from '../../components/SeoHead';
import { useAuth } from '../../contexts/AuthContext';
import { fetchBuildServiceStatus } from '../../services/apkApiClient';
import { listUserProjects, type StoredApkProject } from '../../services/apkProjectStore';

export function ApkBuilderHomePage() {
  const { user, authReady } = useAuth();
  const [status, setStatus] = useState<BuildServiceStatus | null>(null);
  const [statusError, setStatusError] = useState('');
  const [recentProjects, setRecentProjects] = useState<StoredApkProject[]>([]);

  useEffect(() => {
    fetchBuildServiceStatus()
      .then(setStatus)
      .catch((err) =>
        setStatusError(
          err instanceof Error ? err.message : 'Unable to reach APK builder backend.',
        ),
      );
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setRecentProjects([]);
      return;
    }
    listUserProjects(user.uid)
      .then((list) => setRecentProjects(list.slice(0, 3)))
      .catch((err) => console.error('Failed loading recent projects:', err));
  }, [authReady, user]);

  return (
    <>
      <SeoHead
        title="AI Android APK Builder – Describe Your App & Build APK | SwiftKnot"
        description="Describe Your App. Let AI Build It. Download Your APK. Generate Java or Kotlin Android apps and games with Gemini AI, inspect source code, and compile debug APKs."
        path="/apk-builder"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'AI APK Builder', path: '/apk-builder' },
        ]}
      />

      <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <ApkBuilderSubnav />

        {/* Hero */}
        <section className="border-b border-slate-200/80 bg-gradient-to-b from-slate-50 via-white to-white py-14 dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400 sm:text-sm">
                SwiftKnot AI App Builder · Java &amp; Kotlin Android Studio Projects
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl text-balance">
                Describe Your App. Let AI Build It. Download Your APK.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                Turn natural-language app and game ideas into structured Android
                Gradle projects powered by Gemini AI, inspect every Kotlin, Java,
                and XML file, compile debug APKs in an isolated build runner, and
                automatically repair Gradle errors.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/apk-builder/new"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:from-blue-700 hover:to-violet-700"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Create New Android App</span>
                </Link>
                <Link
                  to="/apk-builder/projects"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <FolderGit2 className="h-4 w-4" aria-hidden="true" />
                  <span>My Projects</span>
                </Link>
                <Link
                  to="/apk-builder/docs"
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Build Setup Docs</span>
                </Link>
              </div>
            </div>

            {/* Live Environment Readiness Strip */}
            <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Build Infrastructure Status
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Real-time check of server-side Gemini AI generation and external Android SDK build workers.
                  </p>
                </div>

                {status && !status.buildProviderConfigured && (
                  <Link
                    to="/apk-builder/docs"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400 whitespace-nowrap"
                  >
                    <span>Configure build provider</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>

              {statusError ? (
                <p className="mt-4 text-sm text-red-600 dark:text-red-400">{statusError}</p>
              ) : !status ? (
                <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                  Checking server capabilities...
                </p>
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Gemini Code Generator
                      </span>
                      {status.geminiConfigured ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                      {status.geminiConfigured ? 'Ready (Server-Side)' : 'GEMINI_API_KEY Missing'}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Android APK Compiler
                      </span>
                      {status.buildProviderConfigured ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                      {status.buildProviderConfigured
                        ? status.activeProvider === 'github_actions'
                          ? 'GitHub Actions Connected'
                          : 'Isolated Cloud Worker Connected'
                        : 'Build service setup required.'}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Usage &amp; Safety Caps
                      </span>
                      <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    </div>
                    <p className="mt-1.5 font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                      {status.quotas.maxDailyBuildsPerUser} builds/day · {status.quotas.maxAutoRepairAttempts} auto-fixes
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            End-to-End AI Android Pipeline
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                01. Gemini Architecture
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Plans and writes complete Java or Kotlin Android Studio Gradle projects
                with layouts, manifest, and resources.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <Hammer className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                02. Isolated Gradle Build
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Dispatches validated projects to GitHub Actions or an isolated cloud
                Android SDK worker with strict timeouts.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <Wrench className="h-5 w-5 text-violet-600 dark:text-violet-400" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                03. Automatic Error Fixer
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Captures real Gradle errors, generates targeted fixes with Gemini up to
                3 times, and rebuilds to verify.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <Cpu className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                04. Source ZIP &amp; APK
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Inspect every file in the Source Code Explorer, download the Gradle ZIP
                anytime, and download signed debug APKs.
              </p>
            </div>
          </div>

          {recentProjects.length > 0 && (
            <div className="mt-14">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Recent Projects
                </h2>
                <Link
                  to="/apk-builder/projects"
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                >
                  View all projects
                </Link>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-3">
                {recentProjects.map((proj) => (
                  <Link
                    key={proj.id}
                    to={`/apk-builder/project/${proj.id}`}
                    className="rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-blue-400 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={proj.iconDataUrl}
                        alt={`${proj.appName} icon`}
                        className="h-10 w-10 rounded-xl border border-slate-200 object-cover dark:border-slate-700"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-base font-semibold text-slate-900 dark:text-white">
                          {proj.appName}
                        </p>
                        <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                          {proj.packageName}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                      {proj.prompt}
                    </p>
                    <p className="mt-3 text-xs font-medium text-blue-600 dark:text-blue-400">
                      {proj.language === 'kotlin' ? 'Kotlin' : 'Java'} · API {proj.minSdk}+ ·{' '}
                      {proj.latestBuildStatus}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
