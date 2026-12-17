import { Printer, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { SeoHead } from '../components/SeoHead';
import { ToolCard } from '../components/ToolCard';
import { TOOLS_CATALOG } from '../data/toolsCatalog';

export function PdfToolsPage() {
  const [docTitle, setDocTitle] = useState('Project Summary');
  const [docBody, setDocBody] = useState(
    'Paste formatted notes, meeting minutes, or clean text here and export a clean PDF using your browser print dialog.',
  );

  const documentPrepTools = TOOLS_CATALOG.filter((t) =>
    [
      'image-format-converter',
      'image-compressor',
      'word-counter',
      'case-converter',
      'qr-code-generator',
    ].includes(t.slug),
  );

  const handlePrintToPdf = () => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      const safeTitle = docTitle
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      const safeBody = docBody
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br />');

      doc.open();
      doc.write(`<!doctype html><html><head><title>${safeTitle}</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; margin: 48px; line-height: 1.6; }
          h1 { font-size: 22px; margin-bottom: 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; }
          .body { font-size: 14px; white-space: normal; }
        </style>
      </head><body><h1>${safeTitle || 'Document'}</h1><div class="body">${safeBody}</div></body></html>`);
      doc.close();
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    }

    setTimeout(() => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    }, 1000);
  };

  return (
    <>
      <SeoHead
        title="PDF & Document Prep Tools – Text-to-PDF & Asset Optimization | SwiftKnot"
        description="Prepare images, text drafts, QR links, and clean printable PDFs directly inside your browser using SwiftKnot’s free document utilities."
        path="/pdf-tools"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'PDF Tools', path: '/pdf-tools' },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
            <Link to="/" className="hover:text-blue-600">
              Home
            </Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-slate-800">PDF Tools</span>
          </nav>

          <p className="text-xs font-medium text-blue-600">
            PDF &amp; Document Prep · Browser-Native
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            PDF &amp; Document Preparation Tools
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Export clean plain-text notes straight to PDF via your browser&apos;s
            built-in Save as PDF printer, or prepare lightweight images and copy
            before assembling documents.
          </p>
        </div>

        <AdSlot slotId="directory-top" />

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Quick Clean Text to PDF
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Formats your title and notes onto a clean A4/Letter page—choose
                &ldquo;Save as PDF&rdquo; in the print dialog.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setDocTitle('');
                  setDocBody('');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Clear</span>
              </button>
              <button
                type="button"
                onClick={handlePrintToPdf}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print / Save as PDF</span>
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="pdf-doc-title"
                className="block text-sm font-medium text-slate-700"
              >
                Document Heading
              </label>
              <input
                id="pdf-doc-title"
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="Enter document title..."
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="pdf-doc-body"
                className="block text-sm font-medium text-slate-700"
              >
                Document Content
              </label>
              <textarea
                id="pdf-doc-body"
                rows={7}
                value={docBody}
                onChange={(e) => setDocBody(e.target.value)}
                placeholder="Write or paste document text..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Recommended Document &amp; Asset Prep Tools
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Optimize images, verify word counts, normalize casing, and create
            scannable QR links before exporting final PDFs.
          </p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {documentPrepTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
