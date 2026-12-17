import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { getRelatedTools, type ToolMeta } from '../data/toolsCatalog';
import { AdSlot } from './AdSlot';
import { SeoHead, type BreadcrumbItem } from './SeoHead';
import { ToolCard } from './ToolCard';

interface ToolPageShellProps {
  tool: ToolMeta;
  children: ReactNode;
}

export function ToolPageShell({ tool, children }: ToolPageShellProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const relatedTools = getRelatedTools(tool.relatedSlugs);

  const breadcrumbs: BreadcrumbItem[] = [
    { name: 'Home', path: '/' },
    { name: tool.categoryLabel, path: tool.categoryPath },
    { name: tool.name, path: `/${tool.slug}` },
  ];

  return (
    <>
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        path={`/${tool.slug}`}
        type="tool"
        toolCategory={tool.categoryLabel}
        breadcrumbs={breadcrumbs}
        faqs={tool.faqs}
      />

      <div className="bg-gradient-to-b from-slate-50/80 to-white pb-16 pt-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <Link to="/" className="hover:text-blue-600 transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <Link to={tool.categoryPath} className="hover:text-blue-600 transition-colors">
              {tool.categoryLabel}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span className="font-medium text-slate-800">{tool.name}</span>
          </nav>

          <header className="max-w-3xl">
            <p className="text-xs font-medium text-blue-600">
              {tool.categoryLabel} · Browser-Based · Free
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl text-balance">
              {tool.name}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
              {tool.shortDescription}
            </p>
          </header>

          <AdSlot slotId="tool-top" />

          <section
            aria-label={`${tool.name} workspace`}
            className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8"
          >
            {children}
          </section>

          <AdSlot slotId="tool-bottom" />

          <div className="mt-14 grid gap-10 lg:grid-cols-12">
            <section aria-labelledby="how-to-use-heading" className="lg:col-span-6">
              <h2
                id="how-to-use-heading"
                className="font-display text-xl font-bold tracking-tight text-slate-900"
              >
                How to Use {tool.name}
              </h2>
              <ol className="mt-5 space-y-4">
                {tool.steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 font-mono text-xs font-semibold text-blue-700 tabular-nums">
                      0{index + 1}
                    </span>
                    <p className="pt-0.5 text-sm leading-relaxed text-slate-600">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="use-cases-heading" className="lg:col-span-6">
              <h2
                id="use-cases-heading"
                className="font-display text-xl font-bold tracking-tight text-slate-900"
              >
                Practical Use Cases
              </h2>
              <ul className="mt-5 space-y-3">
                {tool.useCases.map((useCase) => (
                  <li
                    key={useCase}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm leading-relaxed text-slate-700"
                  >
                    {useCase}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section aria-labelledby="benefits-heading" className="mt-14 border-t border-slate-200 pt-12">
            <h2
              id="benefits-heading"
              className="font-display text-xl font-bold tracking-tight text-slate-900"
            >
              Why Use SwiftKnot&apos;s {tool.name}
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {tool.benefits.map((benefit) => (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {benefit.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="tool-faq-heading" className="mt-14 border-t border-slate-200 pt-12">
            <h2
              id="tool-faq-heading"
              className="font-display text-xl font-bold tracking-tight text-slate-900"
            >
              Frequently Asked Questions
            </h2>
            <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {tool.faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-slate-50/80"
                    >
                      <span className="font-display text-sm font-semibold text-slate-900 sm:text-base">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {relatedTools.length > 0 && (
            <section
              aria-labelledby="related-tools-heading"
              className="mt-14 border-t border-slate-200 pt-12"
            >
              <div className="flex items-center justify-between gap-4">
                <h2
                  id="related-tools-heading"
                  className="font-display text-xl font-bold tracking-tight text-slate-900"
                >
                  Related Tools
                </h2>
                <Link
                  to="/all-tools"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  View all tools
                </Link>
              </div>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {relatedTools.map((rel) => (
                  <ToolCard key={rel.slug} tool={rel} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
