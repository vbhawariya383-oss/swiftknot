import { Link } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { SeoHead } from '../components/SeoHead';
import { ToolCard } from '../components/ToolCard';
import {
  CATEGORIES,
  getToolsByCategory,
  type ToolCategoryId,
} from '../data/toolsCatalog';

interface CategoryPageProps {
  categoryId: ToolCategoryId;
}

export function CategoryPage({ categoryId }: CategoryPageProps) {
  const category = CATEGORIES.find((c) => c.id === categoryId)!;
  const tools = getToolsByCategory(categoryId);

  return (
    <>
      <SeoHead
        title={category.seoTitle}
        description={category.seoDescription}
        path={category.path}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: category.name, path: category.path },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
            <Link to="/" className="hover:text-blue-600">
              Home
            </Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-slate-800">{category.name}</span>
          </nav>

          <p className="text-xs font-medium text-blue-600">
            {category.name} · {tools.length} free tools
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {category.headline}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {category.description}
          </p>
        </div>

        <AdSlot slotId="directory-top" />

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>

        <section className="mt-14 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Explore Other Tool Categories
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {CATEGORIES.filter((c) => c.id !== categoryId).map((other) => (
              <Link
                key={other.id}
                to={other.path}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700"
              >
                {other.name}
              </Link>
            ))}
            <Link
              to="/pdf-tools"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700"
            >
              PDF &amp; Document Prep
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
