import { AlertCircle, Download } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useRef, useState } from 'react';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolBySlug } from '../../data/toolsCatalog';
import { downloadDataUrl } from '../../utils/toolHelpers';

type ErrorCorrection = 'L' | 'M' | 'Q' | 'H';

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgbTuple(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function QrCodeGeneratorPage() {
  const tool = getToolBySlug('qr-code-generator')!;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [text, setText] = useState('https://swiftknot.pages.dev');
  const [fgColor, setFgColor] = useState('#0F172A');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [size, setSize] = useState<256 | 512 | 1024>(512);
  const [ecLevel, setEcLevel] = useState<ErrorCorrection>('M');
  const [error, setError] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!text.trim()) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    setError('');
    QRCode.toCanvas(
      canvas,
      text,
      {
        width: size,
        margin: 2,
        errorCorrectionLevel: ecLevel,
        color: {
          dark: fgColor,
          light: bgColor,
        },
      },
      (err) => {
        if (err) {
          setError('Text is too long for the selected QR capacity.');
        }
      },
    );
  }, [text, fgColor, bgColor, size, ecLevel]);

  const handleDownloadPng = async () => {
    if (!text.trim()) return;
    try {
      const dataUrl = await QRCode.toDataURL(text, {
        width: size,
        margin: 2,
        errorCorrectionLevel: ecLevel,
        color: {
          dark: fgColor,
          light: bgColor,
        },
      });
      downloadDataUrl(dataUrl, `swiftknot-qr-${size}px.png`);
    } catch {
      setError('Could not export QR code PNG.');
    }
  };

  const ratio = contrastRatio(fgColor, bgColor);
  const lowContrast = ratio < 3;

  return (
    <ToolPageShell tool={tool}>
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div>
            <label
              htmlFor="qr-text-input"
              className="block text-sm font-medium text-slate-700"
            >
              URL or Text Content
            </label>
            <textarea
              id="qr-text-input"
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="https://example.com or any text message..."
              className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="qr-fg-color"
                className="block text-sm font-medium text-slate-700"
              >
                Foreground Color
              </label>
              <div className="mt-1.5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2">
                <input
                  id="qr-fg-color"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  aria-label="Foreground hex color"
                  value={fgColor.toUpperCase()}
                  onChange={(e) => {
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(e.target.value)) {
                      setFgColor(e.target.value);
                    }
                  }}
                  className="w-full font-mono text-xs text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="qr-bg-color"
                className="block text-sm font-medium text-slate-700"
              >
                Background Color
              </label>
              <div className="mt-1.5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2">
                <input
                  id="qr-bg-color"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  aria-label="Background hex color"
                  value={bgColor.toUpperCase()}
                  onChange={(e) => {
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(e.target.value)) {
                      setBgColor(e.target.value);
                    }
                  }}
                  className="w-full font-mono text-xs text-slate-800 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="qr-size-select"
                className="block text-sm font-medium text-slate-700"
              >
                Export PNG Size
              </label>
              <select
                id="qr-size-select"
                value={size}
                onChange={(e) => setSize(Number(e.target.value) as 256 | 512 | 1024)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value={256}>256 × 256 px (Web)</option>
                <option value={512}>512 × 512 px (Standard)</option>
                <option value={1024}>1024 × 1024 px (Print)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="qr-ec-select"
                className="block text-sm font-medium text-slate-700"
              >
                Error Correction
              </label>
              <select
                id="qr-ec-select"
                value={ecLevel}
                onChange={(e) => setEcLevel(e.target.value as ErrorCorrection)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="L">Low (7%)</option>
                <option value="M">Medium (15%)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="H">High (30%)</option>
              </select>
            </div>
          </div>

          {lowContrast && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Contrast between foreground and background is low ({ratio.toFixed(1)}:1).
                Choose a darker foreground and lighter background for reliable scanning.
              </span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/70 p-6 lg:col-span-5">
          <div className="flex h-64 w-64 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
            {text.trim() ? (
              <canvas
                ref={canvasRef}
                aria-label="Generated QR Code Preview"
                className="max-h-full max-w-full h-auto w-auto"
              />
            ) : (
              <p className="text-center text-xs text-slate-400">
                Enter a URL or text to generate a QR code.
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={!text.trim() || Boolean(error)}
            onClick={handleDownloadPng}
            className="mt-5 inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700 disabled:opacity-40"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download PNG ({size}px)</span>
          </button>
        </div>
      </div>
    </ToolPageShell>
  );
}
