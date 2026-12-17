import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

export function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms and Conditions | SwiftKnot"
        description="Read the Terms and Conditions governing use of SwiftKnot's free browser-based online utilities."
        path="/terms"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Terms and Conditions', path: '/terms' },
        ]}
      />

      <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
          <Link to="/" className="hover:text-blue-600">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <span className="font-medium text-slate-800">Terms and Conditions</span>
        </nav>

        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Terms and Conditions
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Last updated: December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700 sm:text-base">
          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              1. Acceptance of Terms
            </h2>
            <p className="mt-2">
              By accessing or using SwiftKnot, you agree to comply with these
              Terms and Conditions and all applicable laws. If you do not agree
              with any part of these terms, please discontinue use of the site.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              2. Permitted Use
            </h2>
            <p className="mt-2">
              SwiftKnot provides free browser-based tools for personal,
              educational, and commercial productivity tasks. You agree not to
              attempt automated scraping, denial-of-service interference, or
              unlawful use of generated outputs.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              3. User Content Responsibility
            </h2>
            <p className="mt-2">
              Because all tools run locally in your browser, you retain full
              ownership and responsibility for any images, text, or data you
              process using SwiftKnot.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              4. Service Availability &amp; Warranty Disclaimer
            </h2>
            <p className="mt-2">
              SwiftKnot is provided on an &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; basis without warranties of uninterrupted
              availability or fitness for a particular critical purpose. Always
              verify important calculations or backups before relying on them in
              production workflows.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              5. Contact
            </h2>
            <p className="mt-2">
              Questions about these terms may be directed to{' '}
              <span className="font-mono text-slate-900">support@yourdomain.com</span>.
            </p>
          </section>
        </div>
      </article>
    </>
  );
}
