import { Check, Copy, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolBySlug } from '../../data/toolsCatalog';
import { copyToClipboard } from '../../utils/toolHelpers';

const SAMPLE_TEXT = `SwiftKnot helps writers, students, and developers analyze text cleanly right inside the browser.

Good writing balances clarity with concise structure. Whether you are trimming an essay down to 500 words or checking a meta description under 160 characters, instant feedback keeps your workflow smooth.`;

function formatDuration(words: number, wpm: number): string {
  if (words === 0) return '0 sec';
  const totalSeconds = Math.max(1, Math.round((words / wpm) * 60));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs} sec`;
  if (secs === 0) return `${mins} min`;
  return `${mins} min ${secs} sec`;
}

export function WordCounterPage() {
  const tool = getToolBySlug('word-counter')!;
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const wordsArray = trimmed ? trimmed.split(/\s+/) : [];
    const wordCount = wordsArray.length;
    const charCount = text.length;
    const charNoSpaces = text.replace(/\s/g, '').length;
    const sentenceCount = trimmed
      ? trimmed
          .split(/[.!?]+/)
          .map((s) => s.trim())
          .filter(Boolean).length
      : 0;
    const paragraphCount = trimmed
      ? trimmed
          .split(/\n+/)
          .map((p) => p.trim())
          .filter(Boolean).length
      : 0;

    const freq = new Map<string, number>();
    for (const raw of wordsArray) {
      const clean = raw.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '');
      if (clean.length >= 3) {
        freq.set(clean, (freq.get(clean) || 0) + 1);
      }
    }
    const topWords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      wordCount,
      charCount,
      charNoSpaces,
      sentenceCount,
      paragraphCount,
      readingTime: formatDuration(wordCount, 200),
      speakingTime: formatDuration(wordCount, 130),
      topWords,
    };
  }, [text]);

  const handleCopy = async () => {
    if (!text) return;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <ToolPageShell tool={tool}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-medium text-slate-500">Words</p>
          <p className="mt-1 font-mono text-2xl font-bold text-blue-700 tabular-nums">
            {stats.wordCount.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-medium text-slate-500">Characters</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {stats.charCount.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-medium text-slate-500">No Spaces</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {stats.charNoSpaces.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-medium text-slate-500">Sentences</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {stats.sentenceCount.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-medium text-slate-500">Paragraphs</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {stats.paragraphCount.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            Reading time:{' '}
            <strong className="font-mono text-slate-900 tabular-nums">
              {stats.readingTime}
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            |
          </span>
          <span>
            Speaking time:{' '}
            <strong className="font-mono text-slate-900 tabular-nums">
              {stats.speakingTime}
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setText(SAMPLE_TEXT)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Load Sample
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>
          <button
            type="button"
            onClick={() => setText('')}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="word-counter-textarea" className="sr-only">
          Enter or paste text to analyze
        </label>
        <textarea
          id="word-counter-textarea"
          rows={11}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing or paste your article, essay, or notes here..."
          className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
        />
      </div>

      {stats.topWords.length > 0 && (
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Top Repeated Words (3+ letters)
          </h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-3 md:grid-cols-6">
            {stats.topWords.map(([word, count]) => (
              <div
                key={word}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <span className="truncate font-medium text-slate-800">{word}</span>
                <span className="ml-2 font-mono font-semibold text-blue-700 tabular-nums">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolPageShell>
  );
}
