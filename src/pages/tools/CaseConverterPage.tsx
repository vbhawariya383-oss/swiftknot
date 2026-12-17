import { Check, Copy, Download, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolBySlug } from '../../data/toolsCatalog';
import { copyToClipboard, downloadBlob } from '../../utils/toolHelpers';

const MINOR_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'but',
  'by',
  'for',
  'in',
  'nor',
  'of',
  'on',
  'or',
  'so',
  'the',
  'to',
  'up',
  'yet',
]);

function toTitleCase(input: string): string {
  const words = input.toLowerCase().split(/(\s+)/);
  const wordIndices = words
    .map((part, i) => (!/^\s+$/.test(part) && part.length > 0 ? i : -1))
    .filter((i) => i !== -1);
  const firstIdx = wordIndices[0];
  const lastIdx = wordIndices[wordIndices.length - 1];

  return words
    .map((part, i) => {
      if (/^\s+$/.test(part) || !part) return part;
      if (i !== firstIdx && i !== lastIdx && MINOR_WORDS.has(part)) {
        return part;
      }
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join('');
}

function toSentenceCase(input: string): string {
  const lower = input.toLowerCase();
  return lower.replace(/(^\s*[a-z])|([.!?]\s+[a-z])|(\n\s*[a-z])/g, (match) =>
    match.toUpperCase(),
  );
}

function toCapitalizedWords(input: string): string {
  return input
    .toLowerCase()
    .replace(/\b[a-z]/g, (char) => char.toUpperCase());
}

export function CaseConverterPage() {
  const tool = getToolBySlug('case-converter')!;
  const [text, setText] = useState(
    'welcome to swiftknot. paste ANY paragraph here to convert uppercase, lowercase, title case, or sentence case in one click.',
  );
  const [originalSnapshot, setOriginalSnapshot] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const applyTransform = (fn: (val: string) => string) => {
    if (originalSnapshot === null) {
      setOriginalSnapshot(text);
    }
    setText((prev) => fn(prev));
  };

  const handleCopy = async () => {
    if (!text) return;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!text) return;
    downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), 'converted-text.txt');
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <ToolPageShell tool={tool}>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => applyTransform((v) => v.toUpperCase())}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
        >
          UPPERCASE
        </button>
        <button
          type="button"
          onClick={() => applyTransform((v) => v.toLowerCase())}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
        >
          lowercase
        </button>
        <button
          type="button"
          onClick={() => applyTransform(toTitleCase)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
        >
          Title Case
        </button>
        <button
          type="button"
          onClick={() => applyTransform(toSentenceCase)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
        >
          Sentence case
        </button>
        <button
          type="button"
          onClick={() => applyTransform(toCapitalizedWords)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
        >
          Capitalize Words
        </button>
        <button
          type="button"
          onClick={() =>
            applyTransform((v) =>
              v
                .replace(/[ \t]+/g, ' ')
                .replace(/\n{3,}/g, '\n\n')
                .trim(),
            )
          }
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Clean Spaces
        </button>
      </div>

      <div className="mt-4">
        <label htmlFor="case-converter-input" className="sr-only">
          Text to convert case
        </label>
        <textarea
          id="case-converter-input"
          rows={10}
          value={text}
          onChange={(e) => {
            setOriginalSnapshot(null);
            setText(e.target.value);
          }}
          placeholder="Type or paste text to change casing..."
          className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-slate-500 tabular-nums">
          {wordCount.toLocaleString()} words · {text.length.toLocaleString()} characters
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {originalSnapshot !== null && (
            <button
              type="button"
              onClick={() => {
                setText(originalSnapshot);
                setOriginalSnapshot(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Restore Original</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDownload}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download .txt</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setText('');
              setOriginalSnapshot(null);
            }}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Clear</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700 disabled:opacity-40"
          >
            {copied ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied!' : 'Copy Result'}</span>
          </button>
        </div>
      </div>
    </ToolPageShell>
  );
}
