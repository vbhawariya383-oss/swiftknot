import { Link } from 'react-router-dom';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-white">
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M16.5 7.5C15 5.8 11.2 5.5 9.2 7.2c-1.8 1.6-1.2 4.1 1.3 4.8l3 .8c2.5.7 3.1 3.2 1.3 4.8-2 1.7-5.8 1.4-7.3-.3" />
                </svg>
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                SwiftKnot
              </span>
            </Link>
            <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
              Smart Free Tools. One Simple Place.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Fast, browser-based image, text, calculator, and utility tools plus AI-assisted
              Android APK Studio built for everyday productivity.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Categories &amp; Studio
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/all-tools" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  All Online Tools
                </Link>
              </li>
              <li>
                <Link to="/image-tools" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Image Tools
                </Link>
              </li>
              <li>
                <Link to="/text-tools" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Text Tools
                </Link>
              </li>
              <li>
                <Link to="/calculators" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Calculators
                </Link>
              </li>
              <li>
                <Link to="/pdf-tools" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  PDF &amp; Document Prep
                </Link>
              </li>
              <li>
                <Link to="/apk-builder" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium">
                  AI APK Builder
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Popular Tools
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/image-compressor" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Image Compressor
                </Link>
              </li>
              <li>
                <Link to="/word-counter" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Word Counter
                </Link>
              </li>
              <li>
                <Link to="/json-formatter" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  JSON Formatter
                </Link>
              </li>
              <li>
                <Link to="/qr-code-generator" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  QR Code Generator
                </Link>
              </li>
              <li>
                <Link to="/apk-builder/new" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Create Android App
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Company &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/about" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/apk-builder/docs" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  APK Build Runner Docs
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center">
          <p>&copy; {year} SwiftKnot. All rights reserved.</p>
          <p>Runs locally in your browser · Isolated cloud builds for AI APK Builder</p>
        </div>
      </div>
    </footer>
  );
}
