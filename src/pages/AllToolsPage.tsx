import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { SeoHead } from '../components/SeoHead';
import { ToolCard } from '../components/ToolCard';
import { TOOLS_CATALOG, type ToolCategoryId } from '../data/toolsCatalog';

type FilterCategory = 'all' | ToolCategoryId;

const FILTER_TABS: { id: FilterCategory; label: string }[] = [
  { id: 'all', label: 'All Tools' },
  { id: 'image', label: 'Image Tools' },
  { id: 'text', label: 'Text Tools' },
  { id: 'calculator', label: 'Calculators' },
  { id: 'utility', label: 'Utility Tools' },
];

export function AllToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialCategory = (searchParams.get('category') as FilterCategory) || 'all';

  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState<FilterCategory>(
    FILTER_TABS.some((t) => t.id === initialCategory) ? initialCategory : 'all',
  );

  useEffect(() => {
    const q = searchParams.get('q') || '';
    const cat = (searchParams.get('category') as FilterCategory) || 'all';
    setQuery(q);
    if (FILTER_TABS.some((t) => t.id === cat)) {
      setActiveCategory(cat);
    }
  }, [searchParams]);

  const updateParams = (nextQ: string, nextCat: FilterCategory) => {
    const params = new URLSearchParams();
    if (nextQ.trim()) params.set('q', nextQ.trim());
    if (nextCat !== 'all') params.set('category', nextCat);
    setSearchParams(params, { replace: true });
  };

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS_CATALOG.filter((tool) => {
      const matchesCat =
        activeCategory === 'all' || tool.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortDescription.toLowerCase().includes(q) ||
        tool.categoryLabel.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [query, activeCategory]);

  return (
    <>
      <SeoHead
        title="All Online Tools – 15 Free Browser Utilities | SwiftKnot"
        description="Browse all 15 free browser-based tools on SwiftKnot: Image Compressor, Resizer, Word Counter, JSON Formatter, Calculators, QR Generator, and more."
        path="/all-tools"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'All Tools', path: '/all-tools' },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
            <Link to="/" className="hover:text-blue-600">
              Home
            </Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-slate-800">All Tools</span>
          </nav>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            All Free Online Tools
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Explore all 15 fast, privacy-friendly browser tools. Filter by
            category or search by task.
          </p>
        </div>

        <AdSlot slotId="directory-top" />

        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter tools by category"
            className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5"
          >
            {FILTER_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveCategory(tab.id);
                    updateParams(query, tab.id);
                  }}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                    active
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                updateParams(e.target.value, activeCategory);
              }}
              aria-label="Filter tools by keyword"
              placeholder="Filter tools..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  updateParams('', activeCategory);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <p className="mt-5 text-xs font-medium text-slate-500 tabular-nums">
          Showing {filteredTools.length} of {TOOLS_CATALOG.length} tools
        </p>

        {filteredTools.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-10 text-center">
            <p className="font-display text-base font-semibold text-slate-900">
              No tools matched &ldquo;{query}&rdquo;
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Try clearing your filter or searching for another term like
              &ldquo;image&rdquo;, &ldquo;json&rdquo;, or &ldquo;calculator&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('all');
                updateParams('', 'all');
              }}
              className="mt-4 inline-flex items-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
