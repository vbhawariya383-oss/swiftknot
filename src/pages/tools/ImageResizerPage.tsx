import { AlertCircle, Download, Lock, RotateCcw, Unlock, Upload } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ToolPageShell } from '../../components/ToolPageShell';
import { getToolBySlug } from '../../data/toolsCatalog';
import {
  downloadBlob,
  formatBytes,
  getBaseFileName,
  loadImageFromUrl,
  readFileAsDataUrl,
} from '../../utils/toolHelpers';

const PRESETS = [
  { label: 'Full HD (1920×1080)', w: 1920, h: 1080 },
  { label: 'HD (1280×720)', w: 1280, h: 720 },
  { label: 'Square (1080×1080)', w: 1080, h: 1080 },
  { label: 'Web Card (800×600)', w: 800, h: 600 },
];

export function ImageResizerPage() {
  const tool = getToolBySlug('image-resizer')!;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);
  const [width, setWidth] = useState<number>(800);
  const [height, setHeight] = useState<number>(600);
  const [lockRatio, setLockRatio] = useState<boolean>(true);
  const [outputMime, setOutputMime] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [resizedBlob, setResizedBlob] = useState<Blob | null>(null);
  const [error, setError] = useState('');

  const renderResized = useCallback(
    async (src: string, targetW: number, targetH: number, mime: 'image/png' | 'image/jpeg' | 'image/webp') => {
      if (targetW < 1 || targetH < 1 || targetW > 8000 || targetH > 8000) return;
      try {
        const img = await loadImageFromUrl(src);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(targetW);
        canvas.height = Math.round(targetH);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, mime, mime === 'image/png' ? undefined : 0.92),
        );
        if (!blob) return;

        const nextUrl = URL.createObjectURL(blob);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return nextUrl;
        });
        setResizedBlob(blob);
      } catch {
        setError('Could not resize image with those dimensions.');
      }
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = async (file: File) => {
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Please select a supported image file (JPG, PNG, WebP, GIF, SVG).');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const img = await loadImageFromUrl(dataUrl);
      setSourceFile(file);
      setSourceUrl(dataUrl);
      setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      const defaultMime =
        file.type === 'image/jpeg'
          ? 'image/jpeg'
          : file.type === 'image/webp'
            ? 'image/webp'
            : 'image/png';
      setOutputMime(defaultMime);
      await renderResized(dataUrl, img.naturalWidth, img.naturalHeight, defaultMime);
    } catch {
      setError('Unable to read the selected image.');
    }
  };

  useEffect(() => {
    if (sourceUrl && width >= 1 && height >= 1) {
      renderResized(sourceUrl, width, height, outputMime);
    }
  }, [sourceUrl, width, height, outputMime, renderResized]);

  const handleWidthChange = (nextW: number) => {
    const clamped = Math.max(1, Math.min(8000, Math.round(nextW) || 1));
    setWidth(clamped);
    if (lockRatio && origDims && origDims.w > 0) {
      setHeight(Math.max(1, Math.round((clamped / origDims.w) * origDims.h)));
    }
  };

  const handleHeightChange = (nextH: number) => {
    const clamped = Math.max(1, Math.min(8000, Math.round(nextH) || 1));
    setHeight(clamped);
    if (lockRatio && origDims && origDims.h > 0) {
      setWidth(Math.max(1, Math.round((clamped / origDims.h) * origDims.w)));
    }
  };

  const applyPreset = (presetW: number, presetH: number) => {
    if (lockRatio && origDims && origDims.w > 0) {
      setWidth(presetW);
      setHeight(Math.max(1, Math.round((presetW / origDims.w) * origDims.h)));
    } else {
      setWidth(presetW);
      setHeight(presetH);
    }
  };

  const handleReset = () => {
    setSourceFile(null);
    setSourceUrl('');
    setOrigDims(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setResizedBlob(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    if (!resizedBlob || !sourceFile) return;
    const ext =
      outputMime === 'image/jpeg'
        ? 'jpg'
        : outputMime === 'image/webp'
          ? 'webp'
          : 'png';
    downloadBlob(
      resizedBlob,
      `${getBaseFileName(sourceFile.name)}-${width}x${height}.${ext}`,
    );
  };

  return (
    <ToolPageShell tool={tool}>
      {!sourceFile ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 px-6 py-14 text-center hover:border-blue-400 transition-colors">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Upload className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
            Upload an image to resize
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Supports JPG, PNG, WebP, GIF, and SVG files locally in your browser.
          </p>
          <input
            ref={fileInputRef}
            id="resizer-upload"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
            className="sr-only"
          />
          <label
            htmlFor="resizer-upload"
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700"
          >
            Select Image
          </label>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-500">Original Dimensions</p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {origDims ? `${origDims.w} × ${origDims.h} px` : '—'} ·{' '}
                {formatBytes(sourceFile.size)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="resize-width"
                  className="block text-sm font-medium text-slate-700"
                >
                  Width (px)
                </label>
                <input
                  id="resize-width"
                  type="number"
                  min={1}
                  max={8000}
                  value={width}
                  onChange={(e) => handleWidthChange(Number(e.target.value))}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
              <div>
                <label
                  htmlFor="resize-height"
                  className="block text-sm font-medium text-slate-700"
                >
                  Height (px)
                </label>
                <input
                  id="resize-height"
                  type="number"
                  min={1}
                  max={8000}
                  value={height}
                  onChange={(e) => handleHeightChange(Number(e.target.value))}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLockRatio((prev) => !prev)}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                lockRatio
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {lockRatio ? (
                <Lock className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Unlock className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {lockRatio ? 'Aspect Ratio Locked' : 'Aspect Ratio Unlocked'}
              </span>
            </button>

            <div>
              <span className="block text-xs font-medium text-slate-500">
                Quick Presets
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyPreset(preset.w, preset.h)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700">
                Output Format
              </span>
              <div className="mt-1.5 flex gap-1.5 rounded-lg bg-slate-100 p-1">
                {(
                  [
                    { mime: 'image/png', label: 'PNG' },
                    { mime: 'image/jpeg', label: 'JPG' },
                    { mime: 'image/webp', label: 'WebP' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.mime}
                    type="button"
                    onClick={() => setOutputMime(item.mime)}
                    className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
                      outputMime === item.mime
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={handleDownload}
                disabled={!resizedBlob}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700 disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Resized</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>
                Resized Output ({width} × {height} px)
              </span>
              <span className="font-mono tabular-nums">
                {resizedBlob ? formatBytes(resizedBlob.size) : 'Rendering...'}
              </span>
            </div>
            <div className="mt-2 flex min-h-80 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Resized image preview"
                  className="max-h-96 w-auto rounded-lg object-contain shadow-xs"
                />
              ) : (
                <p className="text-sm text-slate-500">Generating preview...</p>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </ToolPageShell>
  );
}
