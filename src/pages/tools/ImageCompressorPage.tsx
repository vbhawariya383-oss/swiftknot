import { AlertCircle, Download, RotateCcw, Upload } from 'lucide-react';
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

type OutputEncoding = 'image/webp' | 'image/jpeg' | 'image/png';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function ImageCompressorPage() {
  const tool = getToolBySlug('image-compressor')!;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string>('');
  const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(null);
  const [quality, setQuality] = useState<number>(80);
  const [outputMime, setOutputMime] = useState<OutputEncoding>('image/webp');
  const [compressedUrl, setCompressedUrl] = useState<string>('');
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [viewMode, setViewMode] = useState<'side-by-side' | 'after' | 'before'>('side-by-side');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string>('');

  const compressImage = useCallback(
    async (dataUrl: string, mime: OutputEncoding, qual: number) => {
      setIsProcessing(true);
      setError('');
      try {
        const img = await loadImageFromUrl(dataUrl);
        setDimensions({ w: img.naturalWidth, h: img.naturalHeight });

        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context is unavailable.');

        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);

        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, mime, mime === 'image/png' ? undefined : qual / 100),
        );

        if (!blob) {
          throw new Error('Could not encode compressed image.');
        }

        const nextUrl = URL.createObjectURL(blob);
        setCompressedUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return nextUrl;
        });
        setCompressedBlob(blob);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to compress image.');
      } finally {
        setIsProcessing(false);
      }
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    };
  }, [compressedUrl]);

  const handleFile = async (file: File) => {
    setError('');
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please upload a valid JPG, PNG, or WebP image.');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setSourceFile(file);
      setSourceUrl(dataUrl);

      const defaultMime: OutputEncoding =
        file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
      setOutputMime(defaultMime);
      await compressImage(dataUrl, defaultMime, quality);
    } catch {
      setError('Could not load the selected image file.');
    }
  };

  useEffect(() => {
    if (sourceUrl) {
      compressImage(sourceUrl, outputMime, quality);
    }
  }, [quality, outputMime, sourceUrl, compressImage]);

  const handleReset = () => {
    setSourceFile(null);
    setSourceUrl('');
    setDimensions(null);
    if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    setCompressedUrl('');
    setCompressedBlob(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    if (!compressedBlob || !sourceFile) return;
    const ext =
      outputMime === 'image/jpeg'
        ? 'jpg'
        : outputMime === 'image/png'
          ? 'png'
          : 'webp';
    downloadBlob(compressedBlob, `${getBaseFileName(sourceFile.name)}-compressed.${ext}`);
  };

  const savingsPct =
    sourceFile && compressedBlob
      ? Math.round(((sourceFile.size - compressedBlob.size) / sourceFile.size) * 100)
      : 0;

  return (
    <ToolPageShell tool={tool}>
      {!sourceFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
            isDragging
              ? 'border-blue-500 bg-blue-50/70'
              : 'border-slate-300 bg-slate-50/60 hover:border-blue-400'
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Upload className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
            Drop your JPG, PNG, or WebP image here
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Runs 100% locally in your browser. Files never leave your device.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
            className="sr-only"
            id="compressor-upload"
          />
          <label
            htmlFor="compressor-upload"
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:from-blue-700 hover:to-violet-700"
          >
            Choose Image
          </label>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Controls bar */}
          <div className="grid gap-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="quality-range" className="font-medium text-slate-700">
                  Compression Quality
                </label>
                <span className="font-mono font-semibold text-blue-700 tabular-nums">
                  {outputMime === 'image/png' ? 'Lossless' : `${quality}%`}
                </span>
              </div>
              <input
                id="quality-range"
                type="range"
                min={10}
                max={100}
                step={1}
                disabled={outputMime === 'image/png'}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer accent-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
              />
              {outputMime === 'image/png' && (
                <p className="mt-1 text-xs text-slate-500">
                  Switch to WebP or JPG for adjustable lossy size reduction.
                </p>
              )}
            </div>

            <div className="lg:col-span-4">
              <span className="block text-sm font-medium text-slate-700">
                Output Encoding
              </span>
              <div className="mt-1.5 flex gap-1.5 rounded-lg bg-slate-200/70 p-1">
                {(
                  [
                    { mime: 'image/webp', label: 'WebP' },
                    { mime: 'image/jpeg', label: 'JPG' },
                    { mime: 'image/png', label: 'PNG' },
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

            <div className="flex flex-wrap items-center gap-2 lg:col-span-3 lg:justify-end">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>New Image</span>
              </button>
              <button
                type="button"
                disabled={!compressedBlob || isProcessing}
                onClick={handleDownload}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700 disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download</span>
              </button>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Original Size</p>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                {formatBytes(sourceFile.size)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Compressed Size</p>
              <p className="mt-1 font-mono text-lg font-bold text-blue-700 tabular-nums">
                {compressedBlob ? formatBytes(compressedBlob.size) : '...'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Size Change</p>
              <p
                className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                  savingsPct >= 0 ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {compressedBlob
                  ? savingsPct >= 0
                    ? `${savingsPct}% smaller`
                    : `${Math.abs(savingsPct)}% larger`
                  : '...'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Dimensions</p>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                {dimensions ? `${dimensions.w} × ${dimensions.h}` : '...'}
              </p>
            </div>
          </div>

          {/* Preview Switcher */}
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Before &amp; After Preview
            </h2>
            <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'side-by-side', label: 'Side by Side' },
                  { id: 'before', label: 'Original' },
                  { id: 'after', label: 'Compressed' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    viewMode === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`grid gap-6 ${
              viewMode === 'side-by-side' ? 'md:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {viewMode !== 'after' && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600">
                  <span>Original ({sourceFile.name})</span>
                  <span className="font-mono tabular-nums">{formatBytes(sourceFile.size)}</span>
                </div>
                <div className="flex max-h-96 items-center justify-center overflow-hidden rounded-lg bg-white p-2">
                  <img
                    src={sourceUrl}
                    alt="Original uploaded preview"
                    className="max-h-88 w-auto object-contain"
                  />
                </div>
              </div>
            )}

            {viewMode !== 'before' && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600">
                  <span>Compressed Preview</span>
                  <span className="font-mono text-blue-700 tabular-nums">
                    {compressedBlob ? formatBytes(compressedBlob.size) : 'Encoding...'}
                  </span>
                </div>
                <div className="flex max-h-96 items-center justify-center overflow-hidden rounded-lg bg-white p-2">
                  {compressedUrl ? (
                    <img
                      src={compressedUrl}
                      alt="Compressed output preview"
                      className="max-h-88 w-auto object-contain"
                    />
                  ) : (
                    <p className="py-12 text-sm text-slate-500">Encoding image...</p>
                  )}
                </div>
              </div>
            )}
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
