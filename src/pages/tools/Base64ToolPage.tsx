import { AlertCircle, ArrowLeftRight, Check, Copy, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolBySlug } from '../../data/toolsCatalog';
import { copyToClipboard } from '../../utils/toolHelpers';

function encodeUtf8ToBase64(text: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);
  if (!urlSafe) return base64;
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64ToUtf8(raw: string): { ok: true; value: string } | { ok: false; error: string } {
  const trimmed = raw.replace(/\s+/g, '');
  if (!trimmed) return { ok: true, value: '' };

  let normalized = trimmed.replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) {
    return {
      ok: false,
      error: 'Invalid Base64 input: contains unsupported characters outside A–Z, a–z, 0–9, +, /, -, _, or =.',
    };
  }
  if (normalized.length % 4 === 1) {
    return {
      ok: false,
      error: 'Invalid Base64 length: string cannot have a remainder of 1 character when divided by 4.',
    };
  }
  while (normalized.length % 4 !== 0) {
    normalized += '=';
  }

  try {
    const binary = atob(normalized);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { ok: true, value: decoded };
  } catch {
    return {
      ok: false,
      error: 'Invalid Base64 or malformed UTF-8 byte sequence.',
    };
  }
}

export function Base64ToolPage() {
  const tool = getToolBySlug('base64-encoder-decoder')!;
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [urlSafe, setUrlSafe] = useState(false);
  const [input, setInput] = useState('Hello from SwiftKnot! 100% browser-based.');
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (!input) return { ok: true as const, value: '' };
    if (mode === 'encode') {
      return { ok: true as const, value: encodeUtf8ToBase64(input, urlSafe) };
    }
    return decodeBase64ToUtf8(input);
  }, [input, mode, urlSafe]);

  const handleCopy = async () => {
    if (!result.ok || !result.value) return;
    const ok = await copyToClipboard(result.value);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSwap = () => {
    if (!result.ok) return;
    const nextInput = result.value;
    setMode((prev) => (prev === 'encode' ? 'decode' : 'encode'));
    setInput(nextInput);
  };

  return (
    <ToolPageShell tool={tool}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('encode')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                mode === 'encode'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Encode to Base64
            </button>
            <button
              type="button"
              onClick={() => setMode('decode')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                mode === 'decode'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Decode Base64
            </button>
          </div>

          {mode === 'encode' && (
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={urlSafe}
                onChange={(e) => setUrlSafe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>URL-Safe Base64</span>
            </label>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSwap}
            disabled={!result.ok || !result.value}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            <span>Swap</span>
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
            htmlFor="base64-input"
            className="block text-sm font-medium text-slate-700"
          >
            {mode === 'encode' ? 'Plain Text Input' : 'Base64 String Input'}
          </label>
          <textarea
            id="base64-input"
            rows={9}
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'encode'
                ? 'Enter plain text to encode...'
                : 'Paste a Base64 string to decode...'
            }
            className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-white p-4 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-sm"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="base64-output"
              className="block text-sm font-medium text-slate-700"
            >
              {mode === 'encode' ? 'Base64 Output' : 'Decoded Plain Text'}
            </label>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!result.ok || !result.value}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-40"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied!' : 'Copy Result'}</span>
            </button>
          </div>
          <textarea
            id="base64-output"
            rows={9}
            readOnly
            spellCheck={false}
            value={result.ok ? result.value : ''}
            placeholder="Result appears here..."
            className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-900 focus:outline-none sm:text-sm"
          />
        </div>
      </div>

      {!result.ok && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{result.error}</span>
        </div>
      )}
    </ToolPageShell>
  );
}
