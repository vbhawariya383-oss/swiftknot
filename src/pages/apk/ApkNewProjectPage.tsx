import {
  AlertCircle,
  Loader2,
  LogIn,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type {
  AndroidLanguage,
  AndroidProjectType,
  BuildServiceStatus,
} from '../../../server/types';
import type { UserQuotaSnapshot } from '../../../server/services/quotaService';
import { ApkBuilderSubnav } from '../../components/apk/ApkBuilderSubnav';
import { SeoHead } from '../../components/SeoHead';
import { useAuth } from '../../contexts/AuthContext';
import {
  fetchBuildServiceStatus,
  fetchUserQuota,
  generateAndroidProjectApi,
} from '../../services/apkApiClient';
import { saveGeneratedProjectToFirestore } from '../../services/apkProjectStore';
import { loadImageFromUrl, readFileAsDataUrl } from '../../utils/toolHelpers';

const EXAMPLE_PROMPTS = [
  {
    label: '2D Car Racing Game',
    appName: 'Turbo Lane Racer',
    type: 'game_2d' as AndroidProjectType,
    prompt:
      'Create a 2D car racing game with different cars, multiple difficulty levels, a live score and high-score system, obstacle traffic, and synthesized sound effects.',
  },
  {
    label: 'Expense Tracker',
    appName: 'Pocket Ledger',
    type: 'business_app' as AndroidProjectType,
    prompt:
      'Build an offline daily expense tracker app where users log amounts, choose categories, view category totals, and clear or export summaries.',
  },
  {
    label: 'Flashcard Study App',
    appName: 'Recall Deck',
    type: 'educational_app' as AndroidProjectType,
    prompt:
      'Create an educational flashcard quiz app with built-in math and science decks, flip animations, score tracking, and a custom card creator.',
  },
  {
    label: 'Unit & Tip Utility',
    appName: 'QuickCalc Pro',
    type: 'utility_app' as AndroidProjectType,
    prompt:
      'Build a utility app with a restaurant bill splitter, tip percentage slider, and currency/unit quick converter.',
  },
];

function createGeneratedIconSvgDataUrl(appName: string): string {
  const initial = (appName.trim()[0] || 'A').toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2563EB"/><stop offset="100%" stop-color="#7C3AED"/></linearGradient></defs><rect width="128" height="128" rx="28" fill="url(#g)"/><text x="64" y="80" text-anchor="middle" font-family="system-ui, sans-serif" font-size="56" font-weight="700" fill="#ffffff">${initial}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function suggestPackageName(name: string): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 24);
  return `com.swiftknot.${clean || 'myapp'}`;
}

export function ApkNewProjectPage() {
  const navigate = useNavigate();
  const { user, authReady, signingIn, signInWithGoogle, getIdToken } = useAuth();

  const [prompt, setPrompt] = useState(
    'Create a 2D car racing game with different cars, levels, a score system and sound effects.',
  );
  const [language, setLanguage] = useState<AndroidLanguage>('kotlin');
  const [projectType, setProjectType] = useState<AndroidProjectType>('game_2d');
  const [minSdk, setMinSdk] = useState<number>(24);
  const [appName, setAppName] = useState('Turbo Lane Racer');
  const [packageName, setPackageName] = useState('com.swiftknot.turbolaneracer');
  const [packageEditedManually, setPackageEditedManually] = useState(false);
  const [iconDataUrl, setIconDataUrl] = useState(() =>
    createGeneratedIconSvgDataUrl('Turbo Lane Racer'),
  );
  const [iconCustomUploaded, setIconCustomUploaded] = useState(false);

  const [serviceStatus, setServiceStatus] = useState<BuildServiceStatus | null>(null);
  const [quota, setQuota] = useState<UserQuotaSnapshot | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBuildServiceStatus().then(setServiceStatus).catch(() => {});
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setQuota(null);
      return;
    }
    getIdToken()
      .then((token) => fetchUserQuota(token))
      .then(setQuota)
      .catch(() => {});
  }, [authReady, user, getIdToken]);

  const handleAppNameChange = (next: string) => {
    setAppName(next);
    if (!packageEditedManually) {
      setPackageName(suggestPackageName(next));
    }
    if (!iconCustomUploaded) {
      setIconDataUrl(createGeneratedIconSvgDataUrl(next));
    }
  };

  const handleIconUpload = async (file: File) => {
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Please upload a PNG, JPG, or WebP icon image.');
      return;
    }
    try {
      const rawUrl = await readFileAsDataUrl(file);
      const img = await loadImageFromUrl(rawUrl);
      const canvas = document.createElement('canvas');
      canvas.width = 96;
      canvas.height = 96;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 96, 96);
      setIconDataUrl(canvas.toDataURL('image/png'));
      setIconCustomUploaded(true);
    } catch {
      setError('Could not process uploaded app icon.');
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) {
      await signInWithGoogle();
      return;
    }

    if (prompt.trim().length < 10) {
      setError('Please describe your Android app or game in at least 10 characters.');
      return;
    }

    if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(packageName.trim())) {
      setError('Package Name must follow valid format (e.g. com.swiftknot.myapp).');
      return;
    }

    setGenerating(true);
    try {
      const idToken = await getIdToken();
      const res = await generateAndroidProjectApi(idToken, {
        prompt: prompt.trim(),
        language,
        projectType,
        minSdk,
        packageName: packageName.trim(),
        appName: appName.trim(),
      });

      setQuota(res.quota);

      const projectId = await saveGeneratedProjectToFirestore({
        ownerId: user.uid,
        appName: res.project.appName,
        packageName: res.project.packageName,
        language: res.project.language,
        projectType: res.project.projectType,
        minSdk: res.project.minSdk,
        prompt: prompt.trim(),
        planSummary: res.project.planSummary,
        iconDataUrl,
        files: res.project.files,
      });

      navigate(`/apk-builder/project/${projectId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed generating Android project.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Create Android App with AI – SwiftKnot AI APK Builder"
        description="Describe your Android app or game, choose Java or Kotlin, set SDK and package options, and generate a compilable Gradle project with Gemini AI."
        path="/apk-builder/new"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'AI APK Builder', path: '/apk-builder' },
          { name: 'Create App', path: '/apk-builder/new' },
        ]}
      />

      <div className="min-h-screen bg-slate-50/50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <ApkBuilderSubnav />

        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Create Android Project
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                Configure your target Android project and let Gemini generate a complete
                Gradle source tree.
              </p>
            </div>

            {quota && (
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 tabular-nums">
                AI Generations: <strong>{quota.hourlyAiUsed}/{quota.hourlyAiLimit}</strong> hr ·
                Builds: <strong>{quota.dailyBuildsUsed}/{quota.dailyBuildsLimit}</strong> day
              </div>
            )}
          </div>

          {!authReady ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              Checking account session...
            </div>
          ) : !user ? (
            <div className="mt-8 rounded-2xl border border-blue-200 bg-white p-8 text-center shadow-xs dark:border-blue-900/50 dark:bg-slate-900">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Sign in to Create &amp; Save Private Android Projects
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
                Authentication protects your generated source code, build logs,
                usage quotas, and expiring APK download links.
              </p>
              <button
                type="button"
                disabled={signingIn}
                onClick={signInWithGoogle}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
            </div>
          ) : null}

          <form
            onSubmit={handleGenerate}
            className="mt-8 space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8"
          >
            {/* A. App Description */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="apk-prompt-input"
                  className="font-display text-base font-semibold text-slate-900 dark:text-white"
                >
                  What Android app or game do you want to create?
                </label>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {prompt.length}/4000
                </span>
              </div>
              <textarea
                id="apk-prompt-input"
                rows={5}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Example: Create a 2D car racing game with different cars, levels, a score system and sound effects."
                className="mt-2.5 w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Examples:
                </span>
                {EXAMPLE_PROMPTS.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => {
                      setPrompt(ex.prompt);
                      setProjectType(ex.type);
                      handleAppNameChange(ex.appName);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-500"
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>

            {/* B. Project Settings */}
            <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Project Settings
              </h2>

              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label
                    htmlFor="apk-language"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Programming Language
                  </label>
                  <select
                    id="apk-language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as AndroidLanguage)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="kotlin">Kotlin (Recommended)</option>
                    <option value="java">Java</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="apk-project-type"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Project Type
                  </label>
                  <select
                    id="apk-project-type"
                    value={projectType}
                    onChange={(e) =>
                      setProjectType(e.target.value as AndroidProjectType)
                    }
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="android_app">Android Application</option>
                    <option value="game_2d">2D Game (Android Canvas)</option>
                    <option value="game_3d">3D Game (OpenGL ES GLSurfaceView)</option>
                    <option value="utility_app">Utility App</option>
                    <option value="educational_app">Educational App</option>
                    <option value="business_app">Business App</option>
                  </select>
                  {projectType === 'game_3d' && (
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Uses pure Android OpenGL ES 2.0/3.0 GLSurfaceView (no external native SDK required).
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="apk-min-sdk"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Minimum Android SDK
                  </label>
                  <select
                    id="apk-min-sdk"
                    value={minSdk}
                    onChange={(e) => setMinSdk(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value={21}>API 21 (Android 5.0 Lollipop)</option>
                    <option value={24}>API 24 (Android 7.0 Nougat)</option>
                    <option value={26}>API 26 (Android 8.0 Oreo)</option>
                    <option value={29}>API 29 (Android 10)</option>
                    <option value={31}>API 31 (Android 12)</option>
                    <option value={34}>API 34 (Android 14)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="apk-app-name"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    App Name
                  </label>
                  <input
                    id="apk-app-name"
                    type="text"
                    maxLength={60}
                    value={appName}
                    onChange={(e) => handleAppNameChange(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="apk-package-name"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Package Name
                  </label>
                  <input
                    id="apk-package-name"
                    type="text"
                    maxLength={120}
                    value={packageName}
                    onChange={(e) => {
                      setPackageEditedManually(true);
                      setPackageName(e.target.value);
                    }}
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* App Icon */}
              <div className="mt-6 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <img
                  src={iconDataUrl}
                  alt="App icon preview"
                  className="h-14 w-14 rounded-2xl border border-slate-200 bg-white object-cover dark:border-slate-700"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    App Launcher Icon
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Upload a custom PNG/JPG/WebP icon or auto-generate a clean vector badge.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="apk-icon-upload"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upload Icon</span>
                  </label>
                  <input
                    id="apk-icon-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleIconUpload(f);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setIconCustomUploaded(false);
                      setIconDataUrl(createGeneratedIconSvgDataUrl(appName));
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Generate Placeholder</span>
                  </button>
                </div>
              </div>
            </div>

            {serviceStatus && !serviceStatus.buildProviderConfigured && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                <strong>Note:</strong> Build service setup required for automated cloud APK compilation.
                You can generate full source projects with Gemini AI and download the complete Gradle
                Source ZIP immediately, or review{' '}
                <Link to="/apk-builder/docs" className="underline font-semibold">
                  Build Setup Docs
                </Link>{' '}
                to connect GitHub Actions / Docker build runners.
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {/* C. Generate Button */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Safety filter active: dangerous permissions and embedded secrets are blocked automatically.
              </p>

              <button
                type="submit"
                disabled={generating}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:from-blue-700 hover:to-violet-700 disabled:opacity-50"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Generating Project with Gemini...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>Generate Android Project</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
