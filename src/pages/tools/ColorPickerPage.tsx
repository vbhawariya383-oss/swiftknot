import { Check, Copy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolBySlug } from '../../data/toolsCatalog';
import { copyToClipboard } from '../../utils/toolHelpers';

function normalizeHex(raw: string): string | null {
  const clean = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return (
      '#' +
      clean
        .split('')
        .map((c) => c + c)
        .join('')
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return '#' + clean.toUpperCase();
  }
  return null;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.slice(1);
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case rn:
        h = ((gn - bn) / d) % 6;
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
    if (h < 0) h += 360;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslToHex(h: number, s: number, l: number): string {
  const sn = s / 100;
  const ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  let rp = 0,
    gp = 0,
    bp = 0;
  if (h < 60) [rp, gp, bp] = [c, x, 0];
  else if (h < 120) [rp, gp, bp] = [x, c, 0];
  else if (h < 180) [rp, gp, bp] = [0, c, x];
  else if (h < 240) [rp, gp, bp] = [0, x, c];
  else if (h < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];

  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(rp)}${toHex(gp)}${toHex(bp)}`;
}

function luminance(r: number, g: number, b: number): number {
  const [rn, gn, bn] = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rn + 0.7152 * gn + 0.0722 * bn;
}

function contrastAgainst(lumA: number, lumB: number): number {
  return (Math.max(lumA, lumB) + 0.05) / (Math.min(lumA, lumB) + 0.05);
}

const PRESET_SWATCHES = [
  '#2563EB',
  '#4F46E5',
  '#7C3AED',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#0F172A',
];

export function ColorPickerPage() {
  const tool = getToolBySlug('color-picker')!;
  const [hex, setHex] = useState('#2563EB');
  const [hexInput, setHexInput] = useState('#2563EB');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const rgb = useMemo(() => hexToRgb(hex), [hex]);
  const hsl = useMemo(() => rgbToHsl(rgb.r, rgb.g, rgb.b), [rgb]);

  const hexStr = hex;
  const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

  const lum = useMemo(() => luminance(rgb.r, rgb.g, rgb.b), [rgb]);
  const contrastWhite = contrastAgainst(lum, 1);
  const contrastDark = contrastAgainst(lum, luminance(15, 23, 42));

  const tonalRamp = useMemo(() => {
    const levels = [92, 80, 65, 50, 38, 25, 14];
    return levels.map((l) => hslToHex(hsl.h, hsl.s, l));
  }, [hsl.h, hsl.s]);

  const applyHex = (next: string) => {
    setHex(next);
    setHexInput(next);
  };

  const handleHexInput = (val: string) => {
    setHexInput(val);
    const parsed = normalizeHex(val);
    if (parsed) setHex(parsed);
  };

  const handleCopy = async (id: string, val: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    }
  };

  return (
    <ToolPageShell tool={tool}>
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Visual Color Preview + Pickers */}
        <div className="space-y-5 lg:col-span-6">
          <div
            style={{ backgroundColor: hex }}
            className="flex h-48 flex-col justify-between rounded-2xl border border-slate-200 p-5 shadow-xs transition-colors"
          >
            <div className="flex items-center justify-between">
              <span
                className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold ${
                  contrastWhite >= contrastDark
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-950/15 text-slate-900'
                }`}
              >
                Preview Swatch
              </span>
              <span
                className={`font-mono text-sm font-bold ${
                  contrastWhite >= contrastDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                {hexStr}
              </span>
            </div>

            <div className="flex flex-wrap gap-3 text-xs font-semibold">
              <span className="rounded-lg bg-white/95 px-2.5 py-1 text-slate-900 tabular-nums">
                White text: {contrastWhite.toFixed(2)}:1{' '}
                {contrastWhite >= 4.5 ? '(AA Pass)' : '(Low)'}
              </span>
              <span className="rounded-lg bg-slate-900/90 px-2.5 py-1 text-white tabular-nums">
                Dark text: {contrastDark.toFixed(2)}:1{' '}
                {contrastDark >= 4.5 ? '(AA Pass)' : '(Low)'}
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="native-color-input"
                className="block text-sm font-medium text-slate-700"
              >
                Pick Color
              </label>
              <div className="mt-1.5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2">
                <input
                  id="native-color-input"
                  type="color"
                  value={hex}
                  onChange={(e) => applyHex(e.target.value.toUpperCase())}
                  className="h-9 w-14 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="text-xs text-slate-500">Open color spectrum</span>
              </div>
            </div>

            <div>
              <label
                htmlFor="manual-hex-input"
                className="block text-sm font-medium text-slate-700"
              >
                Enter HEX
              </label>
              <input
                id="manual-hex-input"
                type="text"
                value={hexInput}
                onChange={(e) => handleHexInput(e.target.value)}
                placeholder="#2563EB"
                className="mt-1.5 h-[54px] w-full rounded-xl border border-slate-200 px-3.5 font-mono text-sm text-slate-900 uppercase focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          {/* HSL Fine-Tuning Sliders */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <label htmlFor="hsl-h">Hue</label>
                <span className="font-mono tabular-nums">{hsl.h}°</span>
              </div>
              <input
                id="hsl-h"
                type="range"
                min={0}
                max={359}
                value={hsl.h}
                onChange={(e) => applyHex(hslToHex(Number(e.target.value), hsl.s, hsl.l))}
                className="mt-1 h-2 w-full cursor-pointer accent-blue-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <label htmlFor="hsl-s">Saturation</label>
                <span className="font-mono tabular-nums">{hsl.s}%</span>
              </div>
              <input
                id="hsl-s"
                type="range"
                min={0}
                max={100}
                value={hsl.s}
                onChange={(e) => applyHex(hslToHex(hsl.h, Number(e.target.value), hsl.l))}
                className="mt-1 h-2 w-full cursor-pointer accent-blue-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <label htmlFor="hsl-l">Lightness</label>
                <span className="font-mono tabular-nums">{hsl.l}%</span>
              </div>
              <input
                id="hsl-l"
                type="range"
                min={0}
                max={100}
                value={hsl.l}
                onChange={(e) => applyHex(hslToHex(hsl.h, hsl.s, Number(e.target.value)))}
                className="mt-1 h-2 w-full cursor-pointer accent-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Right: Values + Swatches */}
        <div className="space-y-5 lg:col-span-6">
          <div className="space-y-3">
            {[
              { id: 'hex', label: 'HEX', value: hexStr },
              { id: 'rgb', label: 'RGB', value: rgbStr },
              { id: 'hsl', label: 'HSL', value: hslStr },
            ].map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5"
              >
                <div>
                  <span className="block text-xs font-medium text-slate-500">
                    {row.label}
                  </span>
                  <span className="font-mono text-sm font-semibold text-slate-900 sm:text-base">
                    {row.value}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(row.id, row.value)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                >
                  {copiedId === row.id ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedId === row.id ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Tints &amp; Shades
            </h2>
            <div className="mt-3 grid grid-cols-7 gap-2">
              {tonalRamp.map((shade) => (
                <button
                  key={shade}
                  type="button"
                  onClick={() => applyHex(shade)}
                  title={`Select ${shade}`}
                  aria-label={`Select shade ${shade}`}
                  style={{ backgroundColor: shade }}
                  className="h-11 rounded-lg border border-slate-200/80 transition-transform hover:scale-105"
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Quick Presets
            </h2>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {PRESET_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => applyHex(swatch)}
                  aria-label={`Pick preset ${swatch}`}
                  style={{ backgroundColor: swatch }}
                  className="h-9 w-9 rounded-lg border border-slate-200 transition-transform hover:scale-105"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </ToolPageShell>
  );
}
