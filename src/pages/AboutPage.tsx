import { ArrowRight, Globe, Lock, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

export function AboutPage() {
  return (
    <>
      <SeoHead
        title="About Us – Privacy-First Browser Utilities | SwiftKnot"
        description="Learn how SwiftKnot delivers fast, free, browser-based online tools for image editing, text formatting, calculations, and everyday tasks."
        path="/about"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ]}
      />

      <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
          <Link to="/" className="hover:text-blue-600">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <span className="font-medium text-slate-800">About Us</span>
        </nav>

        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          About SwiftKnot
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">
          SwiftKnot was built around a straightforward promise: everyday digital
          tasks should be fast, accessible, and completely free—without account
          walls or unnecessary server uploads.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <Lock className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <h2 className="mt-3 font-display text-base font-semibold text-slate-900">
              Client-Side by Design
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              All 15 utilities process images, text, JSON, and passwords directly
              inside your browser tab.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <Zap className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 className="mt-3 font-display text-base font-semibold text-slate-900">
              Built for Speed
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Clean interfaces and lightweight code ensure instant results on
              both desktop monitors and mobile devices.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <Globe className="h-5 w-5 text-violet-600" aria-hidden="true" />
            <h2 className="mt-3 font-display text-base font-semibold text-slate-900">
              Open Worldwide
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Designed for students, writers, designers, and engineers across
              the globe with zero subscriptions.
            </p>
          </div>
        </div>

        <section className="mt-12 space-y-4 text-base leading-relaxed text-slate-600">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Our Mission
          </h2>
          <p>
            Whether you need to shrink a photo before sending an email, verify a
            JSON configuration file, calculate percentage growth, or generate a
            high-resolution QR code, switching between cluttered websites wastes
            time. SwiftKnot brings essential utilities into one unified,
            distraction-free platform.
          </p>
          <p>
            To keep SwiftKnot free for everyone worldwide, the platform is
            architected to run statically with minimal hosting overhead and
            respectful, non-intrusive future ad placements that never interfere
            with tool controls.
          </p>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            to="/all-tools"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700"
          >
            <span>Explore All Tools</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Contact Us
          </Link>
        </div>
      </article>
    </>
  );
}
