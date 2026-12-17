import {
  AlertTriangle,
  CheckCircle2,
  Container,
  GitBranch,
  KeyRound,
  Lock,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { BuildServiceStatus } from '../../../server/types';
import { ApkBuilderSubnav } from '../../components/apk/ApkBuilderSubnav';
import { SeoHead } from '../../components/SeoHead';
import { fetchBuildServiceStatus } from '../../services/apkApiClient';
import { formatBytes } from '../../utils/toolHelpers';

export function ApkDocsPage() {
  const [status, setStatus] = useState<BuildServiceStatus | null>(null);

  useEffect(() => {
    fetchBuildServiceStatus().then(setStatus).catch(() => {});
  }, []);

  return (
    <>
      <SeoHead
        title="Android APK Build Runner Setup & Architecture Docs | SwiftKnot"
        description="Configure isolated GitHub Actions or Docker Cloud Run build workers, security guardrails, usage quotas, and debug APK compilation for SwiftKnot AI APK Builder."
        path="/apk-builder/docs"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'AI APK Builder', path: '/apk-builder' },
          { name: 'Build Docs', path: '/apk-builder/docs' },
        ]}
      />

      <div className="min-h-screen bg-slate-50/50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <ApkBuilderSubnav />

        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Android Build Runner &amp; Security Documentation
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                How SwiftKnot compiles genuine Android APKs safely outside the browser using isolated
                Gradle workers and server-side Gemini AI.
              </p>
            </div>
            <Link
              to="/apk-builder/new"
              className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white hover:from-blue-700 hover:to-violet-700"
            >
              Open App Builder
            </Link>
          </div>

          {/* Live Status Card */}
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Current Server Environment Status
            </h2>

            {!status ? (
              <p className="mt-3 text-sm text-slate-500">Checking live backend configuration...</p>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>Gemini API</span>
                      {status.geminiConfigured ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                      {status.geminiConfigured ? 'Configured on Server' : 'GEMINI_API_KEY Missing'}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>External APK Runner</span>
                      {status.buildProviderConfigured ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                      {status.buildProviderConfigured
                        ? `Active: ${status.activeProvider}`
                        : 'Build service setup required.'}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>Active Quotas</span>
                      <ShieldCheck className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    </div>
                    <p className="mt-1.5 font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                      {status.quotas.maxDailyBuildsPerUser}/day · {formatBytes(status.quotas.maxProjectBytes)} max
                    </p>
                  </div>
                </div>

                {status.missingConfigItems.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                    <p className="font-semibold">Action Items to Enable Live APK Compilation:</p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-5 font-mono">
                      {status.missingConfigItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Option A: GitHub Actions */}
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2.5">
              <GitBranch className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Option 1: GitHub Actions Android Build Worker
              </h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              SwiftKnot ships with a ready-to-use workflow at{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                .github/workflows/android-build.yml
              </code>
              . Each build pushes validated project files to an isolated temporary branch, dispatches
              Gradle 8.7 + JDK 17 compilation, captures full build logs, and retrieves the resulting{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                app-debug.apk
              </code>{' '}
              artifact before deleting the temporary branch.
            </p>
            <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200">
{`# Required server environment secrets for GitHub Actions runner:
GITHUB_TOKEN="github_pat_..."
GITHUB_BUILD_REPO="your-org/swiftknot-android-runner"
GITHUB_WORKFLOW_FILE="android-build.yml"`}
            </pre>
          </section>

          {/* Option B: Isolated Docker Worker */}
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2.5">
              <Container className="h-5 w-5 text-violet-600 dark:text-violet-400" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Option 2: Isolated Cloud Run / Docker Android SDK Worker
              </h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Prefer low-latency builds in your own VPC or Cloud Run container? Point SwiftKnot at an
              authenticated HTTP worker running JDK 17, Android SDK 34/35, and Gradle with CPU/memory
              limits and non-root execution.
            </p>
            <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200">
{`# Required server environment secrets for Remote Worker:
ANDROID_BUILD_WORKER_URL="https://android-worker.example.internal"
ANDROID_BUILD_WORKER_TOKEN="your-shared-bearer-secret"

# Worker POST /build JSON payload sent by SwiftKnot:
{ "buildId", "packageName", "appName", "versionName", "timeoutMs", "files": [{ "path", "content" }] }

# Expected JSON response from Worker:
{ "success": true|false, "logs": ["..."], "apkBase64": "...", "error": "..." }`}
            </pre>
          </section>

          {/* Security & Quotas */}
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2.5">
                <Lock className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Safety, Permissions &amp; Secret Protection
                </h2>
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <li>• <strong>No embedded keys:</strong> GEMINI_API_KEY and worker credentials remain strictly server-side.</li>
                <li>• <strong>Malware &amp; Spyware blocklist:</strong> Rejects prompts or manifests requesting stealth surveillance, SMS interception, or accessibility abuse.</li>
                <li>• <strong>Path &amp; Gradle confinement:</strong> Rejects path traversal and unsafe shell/process execution inside Gradle scripts.</li>
                <li>• <strong>Signed download tokens:</strong> APK downloads use 15-minute HMAC-SHA256 expiring links bound to the project owner.</li>
              </ul>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2.5">
                <Server className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Quotas &amp; Future Release Signing
                </h2>
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <li>• <strong>Resource caps:</strong> Max 35 files, 500 KB project size, 10-minute build timeout, and automatic 2-hour artifact cleanup.</li>
                <li>• <strong>Auto-repair cap:</strong> Up to 3 Gemini compilation repair retries per build job.</li>
                <li>• <strong>Release Signing Roadmap:</strong> Currently outputs <strong>debug APKs</strong> for instant testing on Android devices. Play Store release signing (encrypted Cloud KMS keystores + AAB output) can be layered cleanly via the BuildProvider interface.</li>
              </ul>
              <div className="mt-4 flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Recommended: set APK_DOWNLOAD_TOKEN_SECRET in server environment secrets.</span>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
