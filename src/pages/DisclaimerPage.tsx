import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

export function DisclaimerPage() {
  return (
    <>
      <SeoHead
        title="Disclaimer – Educational & Utility Notice | SwiftKnot"
        description="Important disclaimer covering SwiftKnot calculators, BMI estimates, image tools, and general informational content."
        path="/disclaimer"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Disclaimer', path: '/disclaimer' },
        ]}
      />

      <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
          <Link to="/" className="hover:text-blue-600">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <span className="font-medium text-slate-800">Disclaimer</span>
        </nav>

        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Disclaimer
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Last updated: December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700 sm:text-base">
          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              1. General Information
            </h2>
            <p className="mt-2">
              All tools, calculators, converters, and explanatory guides on
              SwiftKnot are provided for general convenience and educational
              purposes. While we test formulas carefully for accuracy, SwiftKnot
              makes no guarantees regarding suitability for specialized legal,
              financial, engineering, or medical decisions.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              2. Health &amp; BMI Calculator Notice
            </h2>
            <p className="mt-2">
              The BMI Calculator provides an educational mathematical ratio based
              solely on height and weight. It does not constitute medical advice,
              diagnosis, or treatment. Always consult a qualified physician or
              healthcare professional for personal health guidance.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              3. Backups &amp; File Edits
            </h2>
            <p className="mt-2">
              Before compressing, resizing, or converting important images,
              retain a copy of your original source file on your device.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              4. External Links &amp; Future Sponsorships
            </h2>
            <p className="mt-2">
              Any future third-party advertisements or external references
              appearing on SwiftKnot belong to their respective operators and do
              not imply endorsement.
            </p>
          </section>
        </div>
      </article>
    </>
  );
}
