import { Check, Code2, Copy, FileCode, FileText, FolderTree, Save } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ProjectFileKind } from '../../../server/types';
import { copyToClipboard, formatBytes } from '../../utils/toolHelpers';

export interface ExplorerFileItem {
  id?: string;
  path: string;
  content: string;
  fileKind: ProjectFileKind;
  sizeBytes?: number;
}

interface SourceCodeExplorerProps {
  files: ExplorerFileItem[];
  onSaveFile?: (file: ExplorerFileItem, nextContent: string) => Promise<void>;
}

const GROUP_ORDER: { kind: ProjectFileKind; label: string }[] = [
  { kind: 'source', label: 'Java / Kotlin Source' },
  { kind: 'manifest', label: 'Android Manifest' },
  { kind: 'gradle', label: 'Gradle Configuration' },
  { kind: 'layout', label: 'Layout XML' },
  { kind: 'drawable', label: 'Drawable Resources' },
  { kind: 'values', label: 'Values Resources' },
  { kind: 'other', label: 'Other Files' },
];

export function SourceCodeExplorer({ files, onSaveFile }: SourceCodeExplorerProps) {
  const [selectedPath, setSelectedPath] = useState<string>(() => {
    const main = files.find(
      (f) => f.path.endsWith('MainActivity.kt') || f.path.endsWith('MainActivity.java'),
    );
    return main?.path || files[0]?.path || '';
  });
  const [editing, setEditing] = useState(false);
  const [draftContent, setDraftContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const activeFile = useMemo(
    () => files.find((f) => f.path === selectedPath) || files[0],
    [files, selectedPath],
  );

  useEffect(() => {
    if (activeFile) {
      setDraftContent(activeFile.content);
      setEditing(false);
      setSaveMessage('');
    }
  }, [activeFile?.path, activeFile?.content]);

  const groupedFiles = useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      ...group,
      items: files
        .filter((f) => f.fileKind === group.kind)
        .sort((a, b) => a.path.localeCompare(b.path)),
    })).filter((g) => g.items.length > 0);
  }, [files]);

  const handleCopy = async () => {
    if (!activeFile) return;
    const ok = await copyToClipboard(activeFile.content);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleSave = async () => {
    if (!activeFile || !onSaveFile) return;
    setSaving(true);
    setSaveMessage('');
    try {
      await onSaveFile(activeFile, draftContent);
      setEditing(false);
      setSaveMessage('Saved changes to project.');
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : 'Failed saving file.');
    } finally {
      setSaving(false);
    }
  };

  if (files.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        No source files available in this project yet.
      </div>
    );
  }

  const lines = (activeFile?.content || '').split('\n');

  return (
    <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-950">
      {/* Left: File Tree */}
      <aside
        aria-label="Project file explorer"
        className="max-h-[540px] overflow-y-auto border-b border-slate-200 bg-slate-50/70 p-3 lg:col-span-4 lg:border-b-0 lg:border-r dark:border-slate-800 dark:bg-slate-900/70"
      >
        <div className="mb-3 flex items-center gap-2 px-2 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <FolderTree className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>Project Files ({files.length})</span>
        </div>

        <div className="space-y-4">
          {groupedFiles.map((group) => (
            <div key={group.kind}>
              <p className="px-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                {group.label}
              </p>
              <ul className="mt-1 space-y-0.5">
                {group.items.map((item) => {
                  const active = item.path === activeFile?.path;
                  const shortName = item.path.split('/').pop() || item.path;
                  return (
                    <li key={item.path}>
                      <button
                        type="button"
                        onClick={() => setSelectedPath(item.path)}
                        title={item.path}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {item.fileKind === 'source' ? (
                            <FileCode className="h-3.5 w-3.5 shrink-0 text-violet-500" aria-hidden="true" />
                          ) : (
                            <FileText className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          )}
                          <span className="truncate font-mono">{shortName}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                          {formatBytes(item.sizeBytes ?? new TextEncoder().encode(item.content).length)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      {/* Right: Code Viewer / Safe Editor */}
      <div className="flex min-w-0 flex-col lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-900 px-4 py-2.5 text-slate-100 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2">
            <Code2 className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
            <span className="truncate font-mono text-xs text-slate-200">
              {activeFile?.path}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onSaveFile && !editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                Edit
              </button>
            )}
            {editing && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setDraftContent(activeFile?.content || '');
                  }}
                  className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <Save className="h-3 w-3" aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save'}</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              {copied ? (
                <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {saveMessage && (
          <div className="border-b border-slate-800 bg-slate-800/80 px-4 py-1.5 text-xs text-emerald-300">
            {saveMessage}
          </div>
        )}

        {editing ? (
          <textarea
            value={draftContent}
            onChange={(e) => setDraftContent(e.target.value)}
            spellCheck={false}
            rows={20}
            className="h-[480px] w-full resize-none bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100 focus:outline-none"
          />
        ) : (
          <div className="max-h-[480px] overflow-auto bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100">
            <table className="w-full border-collapse">
              <tbody>
                {lines.map((line, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/70">
                    <td className="w-10 select-none pr-4 text-right text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="whitespace-pre text-slate-100">{line || ' '}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
