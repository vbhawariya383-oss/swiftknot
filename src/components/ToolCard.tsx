import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ToolMeta } from '../data/toolsCatalog';
import { ToolIcon } from './ToolIcon';

interface ToolCardProps {
  tool: ToolMeta;
}

export function ToolCard({ tool }: ToolCardProps) {
  return (
    <Link
      to={`/${tool.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md hover:shadow-blue-950/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-violet-50 text-blue-600 ring-1 ring-blue-100 transition-colors group-hover:from-blue-600 group-hover:to-violet-600 group-hover:text-white group-hover:ring-transparent">
            <ToolIcon slug={tool.slug} className="h-5 w-5" />
          </div>
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
            {tool.categoryLabel}
          </span>
        </div>

        <h3 className="font-display text-lg font-semibold tracking-tight text-slate-900 group-hover:text-blue-700">
          {tool.name}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {tool.shortDescription}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-1.5 text-sm font-medium text-blue-600">
        <span>Open tool</span>
        <ArrowRight
          className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
