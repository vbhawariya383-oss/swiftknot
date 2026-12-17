import { ArrowLeftRight, Check, Copy, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolBySlug } from '../../data/toolsCatalog';
import { copyToClipboard } from '../../utils/toolHelpers';

type ReverseMode = 'text' | 'words' | 'each-word' | 'lines';

const MODES: { id: ReverseMode; label: string }[] = [
  { id: 'text', label: 'Reverse Text' },
  { id: 'words', label: 'Reverse Words' },
  { id: 'each-word', label: 'Reverse Each Word' },
  { id: 'lines', label: 'Reverse Lines' },
];

export function TextReverserPage() {
  const tool = getToolBySlug('text-reverser')!;
  const [input, setInput] = useState('Smart Free Tools\nOne Simple Place\nSwiftKnot Online');
  const [mode, setMode] = useState<ReverseMode>('text');
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (!input) return '';
    switch (mode) {
      case 'text':
        return Array.from(input).reverse().join('');
      case 'words':
        return input
          .split('\n')
          .map((line) => line.trim().split(/\s+/).reverse().join(' '))
          .join('\n');
      case 'each-word':
        return input
          .split(/(\s+)/)
          .map((part) => (/^\s+$/.test(part) ? part : Array.from(part).reverse().join('')))
          .join('');
      case 'lines':
        return input.split('\n').reverse().join('\n');
    }
  }, [input, mode]);

  const handleCopy = async () => {
    if (!output) return;
    const ok = await copyToClipboard(output);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <ToolPageShell tool={tool}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                mode === m.id
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(output)}
            disabled={!output}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            <span>Use Output as Input</span>
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            disabled={!input}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="reverser-input"
            className="block text-sm font-medium text-slate-700"
          >
            Input Text
          </label>
          <textarea
            id="reverser-input"
            rows={9}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text or multi-line list..."
            className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="reverser-output"
              className="block text-sm font-medium text-slate-700"
            >
              Reversed Output
            </label>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!output}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-40"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied!' : 'Copy Output'}</span>
            </button>
          </div>
          <textarea
            id="reverser-output"
            rows={9}
            readOnly
            value={output}
            placeholder="Reversed result appears here..."
            className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-900 focus:outline-none"
          />
        </div>
      </div>
    </ToolPageShell>
  );
}
