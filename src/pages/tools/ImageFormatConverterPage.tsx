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

type TargetFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export function ImageFormatConverterPage() {
  const tool = getToolBySlug('image-format-converter')!;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [targetFormat, setTargetFormat] = useState<TargetFormat>('image/webp');
  const [quality, setQuality] = useState<number>(90);
  const [matteColor, setMatteColor] = useState<string>('#ffffff');
  const [convertedUrl, setConvertedUrl] = useState<string>('');
  const [convertedBlob, setConvertedBlob] = useState<Blob | null>(null);
  const [error, setError] = useState('');

  const convert = useCallback(
    async (src: string, format: TargetFormat, qual: number, bg: string) => {
      try {
        const img = await loadImageFromUrl(src);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        if (format === 'image/jpeg') {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);

        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(
            resolve,
            format,
            format === 'image/png' ? undefined : qual / 100,
          ),
        );
        if (!blob) {
          setError('Conversion failed for this image.');
          return;
        }

        const nextUrl = URL.createObjectURL(blob);
        setConvertedUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return nextUrl;
        });
        setConvertedBlob(blob);
      } catch {
        setError('Could not convert the uploaded image.');
      }
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (convertedUrl) URL.revokeObjectURL(convertedUrl);
    };
  }, [convertedUrl]);

  const handleFile = async (file: File) => {
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file.');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setSourceFile(file);
      setSourceUrl(dataUrl);
      const nextTarget: TargetFormat =
        file.type === 'image/png' ? 'image/webp' : 'image/png';
      setTargetFormat(nextTarget);
      await convert(dataUrl, nextTarget, quality, matteColor);
    } catch {
      setError('Unable to read the selected file.');
    }
  };

  useEffect(() => {
    if (sourceUrl) {
      convert(sourceUrl, targetFormat, quality, matteColor);
    }
  }, [sourceUrl, targetFormat, quality, matteColor, convert]);

  const handleReset = () => {
    setSourceFile(null);
    setSourceUrl('');
    if (convertedUrl) URL.revokeObjectURL(convertedUrl);
    setConvertedUrl('');
    setConvertedBlob(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    if (!convertedBlob || !sourceFile) return;
    const ext =
      targetFormat === 'image/jpeg'
        ? 'jpg'
        : targetFormat === 'image/webp'
          ? 'webp'
          : 'png';
    downloadBlob(convertedBlob, `${getBaseFileName(sourceFile.name)}.${ext}`);
  };

  return (
    <ToolPageShell tool={tool}>
      {!sourceFile ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 px-6 py-14 text-center hover:border-blue-400 transition-colors">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Upload className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
            Upload an image to convert format
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Convert between JPG, PNG, WebP, GIF, BMP, or SVG directly in your browser.
          </p>
          <input
            ref={fileInputRef}
            id="converter-upload"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
            className="sr-only"
          />
          <label
            htmlFor="converter-upload"
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700"
          >
            Choose Image
          </label>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-500">Source File</p>
              <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                {sourceFile.name}
              </p>
              <p className="mt-0.5 font-mono text-xs text-slate-600 tabular-nums">
                {sourceFile.type || 'image'} · {formatBytes(sourceFile.size)}
              </p>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700">
                Convert To Format
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    { mime: 'image/jpeg', label: 'JPG' },
                    { mime: 'image/png', label: 'PNG' },
                    { mime: 'image/webp', label: 'WebP' },
                  ] as const
                ).map((fmt) => (
                  <button
                    key={fmt.mime}
                    type="button"
                    onClick={() => setTargetFormat(fmt.mime)}
                    className={`rounded-xl border py-2.5 text-sm font-semibold transition-colors ${
                      targetFormat === fmt.mime
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            </div>

            {targetFormat !== 'image/png' && (
              <div>
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="convert-quality" className="font-medium text-slate-700">
                    Output Quality
                  </label>
                  <span className="font-mono font-semibold text-blue-700 tabular-nums">
                    {quality}%
                  </span>
                </div>
                <input
                  id="convert-quality"
                  type="range"
                  min={20}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer accent-blue-600"
                />
              </div>
            )}

            {targetFormat === 'image/jpeg' && (
              <div>
                <label
                  htmlFor="jpg-matte-color"
                  className="block text-sm font-medium text-slate-700"
                >
                  Transparent Background Fill (for JPG)
                </label>
                <div className="mt-1.5 flex items-center gap-3">
                  <input
                    id="jpg-matte-color"
                    type="color"
                    value={matteColor}
                    onChange={(e) => setMatteColor(e.target.value)}
                    className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200 p-1"
                  />
                  <span className="font-mono text-xs text-slate-600 uppercase">
                    {matteColor}
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={handleDownload}
                disabled={!convertedBlob}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700 disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Converted</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>New File</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>Converted Preview</span>
              <span className="font-mono text-blue-700 tabular-nums">
                {convertedBlob ? formatBytes(convertedBlob.size) : 'Converting...'}
              </span>
            </div>
            <div className="mt-2 flex min-h-80 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4">
              {convertedUrl ? (
                <img
                  src={convertedUrl}
                  alt="Converted image preview"
                  className="max-h-96 w-auto rounded-lg object-contain shadow-xs"
                />
              ) : (
                <p className="text-sm text-slate-500">Converting image...</p>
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
