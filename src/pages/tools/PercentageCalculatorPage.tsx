import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolBySlug } from '../../data/toolsCatalog';
import { copyToClipboard } from '../../utils/toolHelpers';

function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return '—';
  return Number(n.toFixed(6)).toString();
}

export function PercentageCalculatorPage() {
  const tool = getToolBySlug('percentage-calculator')!;

  // Mode 1: What is X% of Y?
  const [pct1, setPct1] = useState('20');
  const [val1, setVal1] = useState('250');

  // Mode 2: X is what % of Y?
  const [part2, setPart2] = useState('45');
  const [whole2, setWhole2] = useState('180');

  // Mode 3: Percentage increase / decrease from X to Y
  const [from3, setFrom3] = useState('120');
  const [to3, setTo3] = useState('156');

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    }
  };

  // Calculations
  const p1 = Number(pct1);
  const v1 = Number(val1);
  const valid1 = pct1.trim() !== '' && val1.trim() !== '' && Number.isFinite(p1) && Number.isFinite(v1);
  const res1 = valid1 ? (p1 / 100) * v1 : null;

  const a2 = Number(part2);
  const b2 = Number(whole2);
  const valid2 =
    part2.trim() !== '' &&
    whole2.trim() !== '' &&
    Number.isFinite(a2) &&
    Number.isFinite(b2) &&
    b2 !== 0;
  const res2 = valid2 ? (a2 / b2) * 100 : null;

  const f3 = Number(from3);
  const t3 = Number(to3);
  const valid3 =
    from3.trim() !== '' &&
    to3.trim() !== '' &&
    Number.isFinite(f3) &&
    Number.isFinite(t3) &&
    f3 !== 0;
  const res3 = valid3 ? ((t3 - f3) / Math.abs(f3)) * 100 : null;
  const diff3 = valid3 ? t3 - f3 : null;

  return (
    <ToolPageShell tool={tool}>
      <div className="space-y-6">
        {/* Card 1: Find Percentage of a Number */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 sm:p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            1. Find Percentage of a Number
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-700">
            <span>What is</span>
            <input
              type="number"
              step="any"
              aria-label="Percentage value"
              value={pct1}
              onChange={(e) => setPct1(e.target.value)}
              className="h-10 w-28 rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
            />
            <span>% of</span>
            <input
              type="number"
              step="any"
              aria-label="Base number"
              value={val1}
              onChange={(e) => setVal1(e.target.value)}
              className="h-10 w-32 rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
            />
            <span>=</span>
            <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2">
              <span className="font-mono text-lg font-bold text-blue-700 tabular-nums">
                {res1 !== null ? formatNumber(res1) : '—'}
              </span>
              {res1 !== null && (
                <button
                  type="button"
                  onClick={() => handleCopy('m1', formatNumber(res1))}
                  aria-label="Copy percentage result"
                  className="text-slate-400 hover:text-blue-600"
                >
                  {copiedId === 'm1' ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              )}
            </div>
          </div>
          {res1 !== null && (
            <p className="mt-3 font-mono text-xs text-slate-500 tabular-nums">
              Formula: ({pct1} ÷ 100) × {val1} = {formatNumber(res1)}
            </p>
          )}
        </div>

        {/* Card 2: X is what % of Y */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 sm:p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            2. Calculate Ratio as a Percentage
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-700">
            <input
              type="number"
              step="any"
              aria-label="Part value"
              value={part2}
              onChange={(e) => setPart2(e.target.value)}
              className="h-10 w-28 rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
            />
            <span>is what % of</span>
            <input
              type="number"
              step="any"
              aria-label="Total value"
              value={whole2}
              onChange={(e) => setWhole2(e.target.value)}
              className="h-10 w-32 rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
            />
            <span>=</span>
            <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2">
              <span className="font-mono text-lg font-bold text-blue-700 tabular-nums">
                {res2 !== null ? `${formatNumber(res2)}%` : '—'}
              </span>
              {res2 !== null && (
                <button
                  type="button"
                  onClick={() => handleCopy('m2', `${formatNumber(res2)}%`)}
                  aria-label="Copy ratio percentage"
                  className="text-slate-400 hover:text-blue-600"
                >
                  {copiedId === 'm2' ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              )}
            </div>
          </div>
          {whole2.trim() !== '' && b2 === 0 ? (
            <p className="mt-3 text-xs text-red-600">
              Total value cannot be zero (division by zero is undefined).
            </p>
          ) : (
            res2 !== null && (
              <p className="mt-3 font-mono text-xs text-slate-500 tabular-nums">
                Formula: ({part2} ÷ {whole2}) × 100 = {formatNumber(res2)}%
              </p>
            )
          )}
        </div>

        {/* Card 3: Percentage Increase / Decrease */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 sm:p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            3. Percentage Increase or Decrease
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-700">
            <span>From</span>
            <input
              type="number"
              step="any"
              aria-label="Original value"
              value={from3}
              onChange={(e) => setFrom3(e.target.value)}
              className="h-10 w-32 rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
            />
            <span>to</span>
            <input
              type="number"
              step="any"
              aria-label="New value"
              value={to3}
              onChange={(e) => setTo3(e.target.value)}
              className="h-10 w-32 rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
            />
            <span>=</span>
            <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2">
              <span
                className={`font-mono text-lg font-bold tabular-nums ${
                  res3 === null
                    ? 'text-slate-500'
                    : res3 > 0
                      ? 'text-emerald-700'
                      : res3 < 0
                        ? 'text-rose-700'
                        : 'text-slate-800'
                }`}
              >
                {res3 !== null
                  ? `${res3 > 0 ? '+' : ''}${formatNumber(res3)}% ${
                      res3 > 0 ? 'increase' : res3 < 0 ? 'decrease' : 'no change'
                    }`
                  : '—'}
              </span>
              {res3 !== null && (
                <button
                  type="button"
                  onClick={() => handleCopy('m3', `${formatNumber(res3)}%`)}
                  aria-label="Copy percentage change"
                  className="text-slate-400 hover:text-blue-600"
                >
                  {copiedId === 'm3' ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              )}
            </div>
          </div>
          {from3.trim() !== '' && f3 === 0 ? (
            <p className="mt-3 text-xs text-red-600">
              Starting value cannot be zero when calculating percentage change.
            </p>
          ) : (
            res3 !== null &&
            diff3 !== null && (
              <p className="mt-3 font-mono text-xs text-slate-500 tabular-nums">
                Difference: {diff3 > 0 ? '+' : ''}
                {formatNumber(diff3)} · Formula: (({to3} − {from3}) ÷ |{from3}|) × 100 ={' '}
                {formatNumber(res3)}%
              </p>
            )
          )}
        </div>
      </div>
    </ToolPageShell>
  );
}
