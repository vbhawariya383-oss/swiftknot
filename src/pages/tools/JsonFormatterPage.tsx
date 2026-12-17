import { AlertCircle, Check, CheckCircle2, Copy, Download, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolBySlug } from '../../data/toolsCatalog';
import { copyToClipboard, downloadBlob, formatBytes } from '../../utils/toolHelpers';

const SAMPLE_JSON = `{"platform":"SwiftKnot","free":true,"categories":["Image Tools","Text Tools","Calculators","Utility Tools"],"features":{"offlineProcessing":true,"accountRequired":false,"maxFileLimitMB":null}}`;

function parseJsonWithDetails(raw: string): {
  valid: boolean;
  data?: unknown;
  error?: string;
} {
  if (!raw.trim()) {
    return { valid: false, error: 'Please paste or enter JSON data to format or validate.' };
  }
  try {
    const parsed = JSON.parse(raw);
    return { valid: true, data: parsed };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON syntax.';
    return { valid: false, error: msg };
  }
}

export function JsonFormatterPage() {
  const tool = getToolBySlug('json-formatter')!;
  const [input, setInput] = useState(SAMPLE_JSON);
  const [output, setOutput] = useState(() =>
    JSON.stringify(JSON.parse(SAMPLE_JSON), null, 2),
  );
  const [indent, setIndent] = useState<'2' | '4' | 'tab'>('2');
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  }>({
    type: 'success',
    message: 'Valid JSON (formatted with 2-space indentation).',
  });
  const [copied, setCopied] = useState(false);

  const getIndentValue = (ind: '2' | '4' | 'tab') =>
    ind === 'tab' ? '\t' : Number(ind);

  const handleFormat = (customIndent = indent) => {
    const res = parseJsonWithDetails(input);
    if (!res.valid) {
      setStatus({ type: 'error', message: res.error || 'Invalid JSON.' });
      return;
    }
    const formatted = JSON.stringify(res.data, null, getIndentValue(customIndent));
    setOutput(formatted);
    setStatus({
      type: 'success',
      message: `Valid JSON formatted (${customIndent === 'tab' ? 'tabs' : `${customIndent} spaces`}).`,
    });
  };

  const handleMinify = () => {
    const res = parseJsonWithDetails(input);
    if (!res.valid) {
      setStatus({ type: 'error', message: res.error || 'Invalid JSON.' });
      return;
    }
    const minified = JSON.stringify(res.data);
    setOutput(minified);
    setStatus({
      type: 'success',
      message: `Valid JSON minified (${formatBytes(new Blob([minified]).size)}).`,
    });
  };

  const handleValidateOnly = () => {
    const res = parseJsonWithDetails(input);
    if (!res.valid) {
      setStatus({ type: 'error', message: res.error || 'Invalid JSON.' });
      return;
    }
    const kind = Array.isArray(res.data)
      ? `Array with ${res.data.length} items`
      : typeof res.data === 'object' && res.data !== null
        ? `Object with ${Object.keys(res.data).length} keys`
        : typeof res.data;
    setStatus({
      type: 'success',
      message: `Valid JSON (${kind}).`,
    });
  };

  const handleCopy = async () => {
    if (!output) return;
    const ok = await copyToClipboard(output);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!output) return;
    downloadBlob(
      new Blob([output], { type: 'application/json;charset=utf-8' }),
      'formatted.json',
    );
  };

  return (
    <ToolPageShell tool={tool}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleFormat()}
            className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700"
          >
            Format JSON
          </button>
          <button
            type="button"
            onClick={handleMinify}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Minify
          </button>
          <button
            type="button"
            onClick={handleValidateOnly}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Validate
          </button>

          <label htmlFor="json-indent" className="sr-only">
            Indentation
          </label>
          <select
            id="json-indent"
            value={indent}
            onChange={(e) => {
              const next = e.target.value as '2' | '4' | 'tab';
              setIndent(next);
              handleFormat(next);
            }}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="2">2 Spaces</option>
            <option value="4">4 Spaces</option>
            <option value="tab">Tab</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setInput(SAMPLE_JSON);
              const formatted = JSON.stringify(JSON.parse(SAMPLE_JSON), null, 2);
              setOutput(formatted);
              setStatus({ type: 'success', message: 'Sample JSON loaded.' });
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Sample JSON
          </button>
          <button
            type="button"
            onClick={() => {
              setInput('');
              setOutput('');
              setStatus({ type: 'error', message: 'Editor cleared. Paste JSON to validate.' });
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <div
        role="status"
        className={`mt-4 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
          status.type === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border-red-200 bg-red-50 text-red-800'
        }`}
      >
        {status.type === 'success' ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
        ) : (
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
        )}
        <span className="font-medium">{status.message}</span>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div>
          <label
            htmlFor="json-input"
            className="block text-sm font-medium text-slate-700"
          >
            Raw JSON Input
          </label>
          <textarea
            id="json-input"
            rows={14}
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='{"hello": "world"}'
            className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-white p-4 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-sm"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="json-output"
              className="block text-sm font-medium text-slate-700"
            >
              Formatted / Minified Output
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleDownload}
                disabled={!output}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!output}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-40"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>
          <textarea
            id="json-output"
            rows={14}
            readOnly
            spellCheck={false}
            value={output}
            placeholder="Formatted JSON output will appear here..."
            className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-900 focus:outline-none sm:text-sm"
          />
        </div>
      </div>
    </ToolPageShell>
  );
}
