import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

export function PrivacyPolicyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy – Local Processing & Data Practices | SwiftKnot"
        description="Read SwiftKnot's Privacy Policy explaining how tools process images and text locally in your browser without uploading personal files."
        path="/privacy-policy"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy-policy' },
        ]}
      />

      <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
          <Link to="/" className="hover:text-blue-600">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <span className="font-medium text-slate-800">Privacy Policy</span>
        </nav>

        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Last updated: December 2026 · Placeholder operator notice for deployment
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700 sm:text-base">
          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              1. Local Browser Processing
            </h2>
            <p className="mt-2">
              SwiftKnot is engineered so that images, text documents, JSON
              payloads, Base64 strings, calculator entries, and generated
              passwords are processed strictly inside your web browser. Your
              files and tool inputs are not uploaded to or stored on SwiftKnot
              servers.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              2. Information We Do Not Collect
            </h2>
            <p className="mt-2">
              SwiftKnot does not require user registration, login credentials, or
              payment information. Generated passwords and uploaded images remain
              exclusively in volatile browser memory until you close or refresh
              the tab.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              3. Server Logs &amp; Hosting Infrastructure
            </h2>
            <p className="mt-2">
              Standard web hosting providers (such as Cloudflare Pages) may
              process anonymized network request metadata (for example, IP
              address, browser type, and requested URL) strictly for security,
              DDoS protection, and reliable content delivery.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              4. Future Advertising (HilltopAds)
            </h2>
            <p className="mt-2">
              To keep SwiftKnot free worldwide, we may enable advertising
              placements in the future via third-party ad partners such as
              HilltopAds. When enabled, ad networks may use cookies or standard
              browser identifiers in accordance with their own privacy policies
              and applicable regional consent rules. Currently, advertising
              scripts are disabled by default.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              5. Contact Regarding Privacy
            </h2>
            <p className="mt-2">
              If you have privacy questions or requests, contact the site
              operator at{' '}
              <span className="font-mono text-slate-900">privacy@yourdomain.com</span>{' '}
              (update with your active domain email before publishing).
            </p>
          </section>
        </div>
      </article>
    </>
  );
}
