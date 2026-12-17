import {
  ArrowRight,
  ChevronDown,
  Globe,
  Lock,
  Search,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { SeoHead, type FaqEntry } from '../components/SeoHead';
import { ToolCard } from '../components/ToolCard';
import { CategoryIcon, ToolIcon } from '../components/ToolIcon';
import { CATEGORIES, TOOLS_CATALOG } from '../data/toolsCatalog';

const HOMEPAGE_FAQS: FaqEntry[] = [
  {
    question: 'Are all tools on SwiftKnot completely free to use?',
    answer:
      'Yes. All 15 tools across images, text, calculators, and utilities are 100% free with no daily usage caps, watermarks, or registration walls.',
  },
  {
    question: 'Do you upload my images or personal text to external servers?',
    answer:
      'No. Image compression, resizing, format conversion, JSON formatting, password generation, and calculators run strictly inside your browser using local JavaScript and HTML5 Canvas.',
  },
  {
    question: 'Does SwiftKnot work on mobile phones and tablets?',
    answer:
      'Yes. Every page and tool workspace is responsive and tested across desktop monitors, tablets, and mobile browsers on iOS and Android.',
  },
  {
    question: 'Do I need to install browser extensions or create an account?',
    answer:
      'Never. Open any SwiftKnot page, complete your task in seconds, and download or copy your result immediately.',
  },
];

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const navigate = useNavigate();

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return TOOLS_CATALOG.filter(
      (tool) =>
        tool.name.toLowerCase().includes(q) ||
        tool.shortDescription.toLowerCase().includes(q) ||
        tool.categoryLabel.toLowerCase().includes(q) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(q)),
    ).slice(0, 6);
  }, [searchQuery]);

  const popularTools = useMemo(
    () => TOOLS_CATALOG.filter((tool) => tool.popular).slice(0, 6),
    [],
  );

  const recentTools = useMemo(
    () => TOOLS_CATALOG.filter((tool) => tool.recent),
    [],
  );

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      navigate('/all-tools');
      return;
    }
    if (searchMatches.length === 1) {
      navigate(`/${searchMatches[0].slug}`);
      return;
    }
    navigate(`/all-tools?q=${encodeURIComponent(q)}`);
  };

  return (
    <>
      <SeoHead
        title="SwiftKnot – Free Online Tools for Everyone"
        description="Smart Free Tools. One Simple Place. Compress images, resize photos, count words, format JSON, calculate BMI or age, and generate QR codes in your browser."
        path="/"
        faqs={HOMEPAGE_FAQS}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-slate-50 via-white to-white pb-20 pt-14 sm:pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl"
        >
          <div className="mx-auto h-72 w-[48rem] bg-gradient-to-tr from-blue-100/70 via-indigo-100/50 to-violet-100/70 opacity-70" />
        </div>

        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-medium tracking-wide text-blue-700 sm:text-sm">
            Smart Free Tools. One Simple Place.
          </p>

          <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl text-balance">
            Free Online Tools for Everyone
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Powerful, simple and free online tools to make your everyday tasks
            easier. Process images, clean text, run accurate calculations, and
            generate QR codes right in your browser.
          </p>

          {/* Hero Search Bar + Explore CTA */}
          <div className="mx-auto mt-9 max-w-2xl">
            <form
              onSubmit={handleHeroSearch}
              className="relative flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search free online tools"
                  placeholder="Search 15 tools (e.g., Image Compressor, JSON, BMI, QR Code)..."
                  className="h-13 w-full rounded-xl border border-slate-300 bg-white pl-12 pr-4 text-sm text-slate-900 shadow-xs transition-colors placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-base"
                />

                {searchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-xl">
                    {searchMatches.length === 0 ? (
                      <div className="px-4 py-4 text-sm text-slate-500">
                        No exact matches. Press Enter to browse all tools.
                      </div>
                    ) : (
                      <ul className="divide-y divide-slate-100">
                        {searchMatches.map((tool) => (
                          <li key={tool.slug}>
                            <Link
                              to={`/${tool.slug}`}
                              className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-slate-50"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                  <ToolIcon slug={tool.slug} className="h-4 w-4" />
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-slate-900">
                                    {tool.name}
                                  </p>
                                  <p className="truncate text-xs text-slate-500">
                                    {tool.categoryLabel}
                                  </p>
                                </div>
                              </div>
                              <ArrowRight
                                className="h-4 w-4 shrink-0 text-slate-400"
                                aria-hidden="true"
                              />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex h-13 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:from-blue-700 hover:to-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap"
              >
                <span>Explore Tools</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-500">
              <span>Quick jump:</span>
              <Link to="/image-compressor" className="font-medium text-slate-700 hover:text-blue-600">
                Image Compressor
              </Link>
              <span aria-hidden="true">·</span>
              <Link to="/word-counter" className="font-medium text-slate-700 hover:text-blue-600">
                Word Counter
              </Link>
              <span aria-hidden="true">·</span>
              <Link to="/json-formatter" className="font-medium text-slate-700 hover:text-blue-600">
                JSON Formatter
              </Link>
              <span aria-hidden="true">·</span>
              <Link to="/qr-code-generator" className="font-medium text-slate-700 hover:text-blue-600">
                QR Code Generator
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Tools */}
      <section aria-labelledby="popular-tools-heading" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="popular-tools-heading"
              className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              Popular Tools
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Fast, reliable utilities visitors rely on every day for work, study, and web publishing.
            </p>
          </div>
          <Link
            to="/all-tools"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
          >
            <span>Browse all 15 tools</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popularTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AdSlot slotId="homepage-mid" />
      </div>

      {/* Browse by Category */}
      <section aria-labelledby="categories-heading" className="border-y border-slate-200/80 bg-slate-50/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2
              id="categories-heading"
              className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              Browse by Category
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Every category opens clean, focused workspaces with zero clutter or account walls.
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((category) => {
              const count = TOOLS_CATALOG.filter((t) => t.category === category.id).length;
              return (
                <Link
                  key={category.id}
                  to={category.path}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md hover:shadow-blue-950/5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                        <CategoryIcon category={category.id} className="h-5 w-5" />
                      </span>
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        {count} tools
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-semibold text-slate-900 group-hover:text-blue-700">
                      {category.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {category.description}
                    </p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600">
                    <span>Explore category</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recently Added */}
      <section aria-labelledby="recent-tools-heading" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2
            id="recent-tools-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Recently Added
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            New browser-native converters and utilities built to save time on everyday tasks.
          </p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recentTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      {/* Why Choose SwiftKnot */}
      <section aria-labelledby="why-swiftknot-heading" className="border-t border-slate-200 bg-slate-50/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2
              id="why-swiftknot-heading"
              className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              Why Choose SwiftKnot
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Most utility websites bury simple tasks behind forced accounts, slow
              server queues, or misleading download buttons. SwiftKnot executes
              every image edit, text transform, and calculation directly on your
              device so results appear instantaneously.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
                Private Browser Processing
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Images, JSON payloads, and generated passwords stay in your
                browser memory. Nothing is uploaded or stored on remote servers.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Zap className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
                Instant Results, Zero Signups
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Skip email confirmations and paywalls. Open a tool, drop your file
                or text, and copy or download the output right away.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Globe className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
                Built for Desktop &amp; Mobile
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Lightweight code and clean responsive layouts mean every tool works
                smoothly whether you are on a laptop, tablet, or smartphone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Homepage FAQ */}
      <section aria-labelledby="home-faq-heading" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <h2
          id="home-faq-heading"
          className="text-center font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          Frequently Asked Questions
        </h2>
        <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {HOMEPAGE_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-slate-50"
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
    </>
  );
}
