import { Check, Copy, RefreshCw, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolBySlug } from '../../data/toolsCatalog';
import { copyToClipboard } from '../../utils/toolHelpers';

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.<>?';
const AMBIGUOUS = new Set(['0', 'O', 'o', '1', 'l', 'I']);

function secureRandomIndex(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  let val = 0;
  do {
    window.crypto.getRandomValues(buf);
    val = buf[0];
  } while (val >= limit);
  return val % max;
}

function generateSecurePassword(options: {
  length: number;
  upper: boolean;
  lower: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}): { password: string; poolSize: number } {
  const filterAmbiguous = (chars: string) =>
    options.excludeAmbiguous
      ? Array.from(chars)
          .filter((c) => !AMBIGUOUS.has(c))
          .join('')
      : chars;

  const activeSets: string[] = [];
  if (options.upper) activeSets.push(filterAmbiguous(UPPER));
  if (options.lower) activeSets.push(filterAmbiguous(LOWER));
  if (options.numbers) activeSets.push(filterAmbiguous(NUMBERS));
  if (options.symbols) activeSets.push(filterAmbiguous(SYMBOLS));

  const validSets = activeSets.filter((s) => s.length > 0);
  if (validSets.length === 0) {
    return { password: '', poolSize: 0 };
  }

  const combinedPool = validSets.join('');
  const chars: string[] = [];

  // Guarantee at least one character from each selected set
  for (const set of validSets) {
    if (chars.length < options.length) {
      chars.push(set[secureRandomIndex(set.length)]);
    }
  }

  while (chars.length < options.length) {
    chars.push(combinedPool[secureRandomIndex(combinedPool.length)]);
  }

  // Fisher-Yates shuffle using crypto random
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomIndex(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  return { password: chars.join(''), poolSize: combinedPool.length };
}

function evaluateStrength(length: number, poolSize: number) {
  if (poolSize === 0) {
    return { label: 'Select at least one character set', bits: 0, color: 'bg-slate-300', pct: 0 };
  }
  const bits = Math.round(length * Math.log2(poolSize));
  if (bits < 45) {
    return { label: 'Weak', bits, color: 'bg-rose-500', pct: 25 };
  }
  if (bits < 65) {
    return { label: 'Moderate', bits, color: 'bg-amber-500', pct: 55 };
  }
  if (bits < 90) {
    return { label: 'Strong', bits, color: 'bg-blue-600', pct: 80 };
  }
  return { label: 'Very Strong', bits, color: 'bg-emerald-600', pct: 100 };
}

export function PasswordGeneratorPage() {
  const tool = getToolBySlug('password-generator')!;

  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);

  const [password, setPassword] = useState('');
  const [poolSize, setPoolSize] = useState(0);
  const [copied, setCopied] = useState(false);

  const regenerate = useCallback(() => {
    const res = generateSecurePassword({
      length,
      upper,
      lower,
      numbers,
      symbols,
      excludeAmbiguous,
    });
    setPassword(res.password);
    setPoolSize(res.poolSize);
    setCopied(false);
  }, [length, upper, lower, numbers, symbols, excludeAmbiguous]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const handleCopy = async () => {
    if (!password) return;
    const ok = await copyToClipboard(password);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const strength = evaluateStrength(length, poolSize);
  const noneSelected = !upper && !lower && !numbers && !symbols;

  return (
    <ToolPageShell tool={tool}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3.5">
              <p
                aria-live="polite"
                className="break-all font-mono text-lg font-semibold tracking-wide text-slate-900 sm:text-xl"
              >
                {password || 'Enable at least one option below'}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={regenerate}
                disabled={noneSelected}
                aria-label="Generate new password"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Regenerate</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!password}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700 disabled:opacity-40"
              >
                {copied ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-600">
                Strength: <strong className="text-slate-900">{strength.label}</strong>
              </span>
              <span className="font-mono text-slate-500 tabular-nums">
                ~{strength.bits} bits entropy
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                style={{ width: `${strength.pct}%` }}
                className={`h-full transition-all duration-150 ${strength.color}`}
              />
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="pw-length-slider"
                className="text-sm font-semibold text-slate-900"
              >
                Password Length
              </label>
              <span className="font-mono text-lg font-bold text-blue-700 tabular-nums">
                {length}
              </span>
            </div>
            <input
              id="pw-length-slider"
              type="range"
              min={6}
              max={64}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="mt-4 h-2 w-full cursor-pointer accent-blue-600"
            />
            <div className="mt-2 flex justify-between font-mono text-xs text-slate-400">
              <span>6</span>
              <span>16</span>
              <span>32</span>
              <span>64</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-800">
              <input
                type="checkbox"
                checked={upper}
                onChange={(e) => setUpper(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Uppercase (A–Z)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-800">
              <input
                type="checkbox"
                checked={lower}
                onChange={(e) => setLower(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Lowercase (a–z)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-800">
              <input
                type="checkbox"
                checked={numbers}
                onChange={(e) => setNumbers(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Numbers (0–9)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-800">
              <input
                type="checkbox"
                checked={symbols}
                onChange={(e) => setSymbols(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Symbols (!@#$...)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-800 sm:col-span-2 pt-1 border-t border-slate-100">
              <input
                type="checkbox"
                checked={excludeAmbiguous}
                onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Exclude ambiguous characters (0, O, o, 1, l, I)</span>
            </label>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900 sm:text-sm">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>
            Generated locally using <code className="font-mono">window.crypto.getRandomValues()</code>.
            Passwords are never sent to or stored on any server.
          </span>
        </div>
      </div>
    </ToolPageShell>
  );
}
