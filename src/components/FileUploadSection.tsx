import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileCode2,
  FileImage,
  FileText,
  MessageSquareText,
  Search,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { StoredFileRecord } from '../types/learning';
import { FileQuestionDialog } from './FileQuestionDialog';
import { SharePdfDialog } from './SharePdfDialog';

const QA_READABLE_EXTS = new Set([
  '.pdf',
  '.txt',
  '.md',
  '.java',
  '.json',
  '.csv',
  '.html',
  '.css',
  '.js',
  '.ts',
  '.sql',
  '.xml',
]);

const CATEGORIES = [
  'Study Notes',
  'Lecture Slides',
  'PDF Book',
  'Java / Code',
  'Assignment',
  'Image / Diagram',
  'Other',
];

const SOURCE_OPTIONS = [
  'This Device',
  'Phone',
  'Laptop',
  'Google Drive',
  'WhatsApp',
  'OneDrive',
  'Dropbox',
  'Other App',
];

const ACCEPTED_EXTENSIONS =
  '.pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.java,.json,.csv,.html,.css,.js,.ts,.sql,.xml,.doc,.docx,.ppt,.pptx';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function pickFileIcon(ext: string) {
  if (['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) return FileImage;
  if (['.java', '.json', '.js', '.ts', '.html', '.css', '.sql', '.xml', '.csv', '.md'].includes(ext)) {
    return FileCode2;
  }
  return FileText;
}

interface FileUploadSectionProps {
  compact?: boolean;
}

export function FileUploadSection({ compact = false }: FileUploadSectionProps) {
  const [files, setFiles] = useState<StoredFileRecord[]>([]);
  const [category, setCategory] = useState<string>('Study Notes');
  const [sourceApp, setSourceApp] = useState<string>('This Device');
  const [search, setSearch] = useState<string>('');
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [shareState, setShareState] = useState<{
    record: StoredFileRecord;
    shareUrl: string;
    viewUrl: string;
    downloadUrl: string;
  } | null>(null);
  const [qaFile, setQaFile] = useState<StoredFileRecord | null>(null);
  const [qaSearchAll, setQaSearchAll] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const loadFiles = useCallback(async () => {
    try {
      const res = await fetch('/api/files');
      if (res.ok) {
        const data = (await res.json()) as { files?: StoredFileRecord[] };
        setFiles(Array.isArray(data.files) ? data.files : []);
      }
    } catch {
      // Ignore transient network error
    }
  }, []);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = !q
      ? files
      : files.filter(
          (f) =>
            f.originalName.toLowerCase().includes(q) ||
            f.category.toLowerCase().includes(q) ||
            f.sourceApp.toLowerCase().includes(q)
        );
    return compact ? list.slice(0, 6) : list;
  }, [files, search, compact]);

  const handleUploadFiles = async (selected: FileList | File[]) => {
    const list = Array.from(selected);
    if (list.length === 0 || uploading) return;

    setUploading(true);
    setNotice(null);

    let successCount = 0;
    const errors: string[] = [];

    for (const file of list) {
      if (file.size > 15 * 1024 * 1024) {
        errors.push(`${file.name} exceeds 15 MB limit.`);
        continue;
      }
      try {
        const dataBase64 = await fileToBase64(file);
        const res = await fetch('/api/files', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            category,
            sourceApp,
            dataBase64,
          }),
        });
        const data = (await res.json()) as { files?: StoredFileRecord[]; error?: string };
        if (!res.ok) {
          errors.push(data.error || `Failed to upload ${file.name}.`);
        } else {
          successCount += 1;
          if (data.files) setFiles(data.files);
        }
      } catch {
        errors.push(`Network error uploading ${file.name}.`);
      }
    }

    setUploading(false);

    if (successCount > 0 && errors.length === 0) {
      setNotice({
        type: 'ok',
        text: `Uploaded ${successCount} file${successCount > 1 ? 's' : ''}. Click Ask next to any PDF, TXT, Markdown, or code file to get instant cited answers (0 tokens, free).`,
      });
    } else if (successCount > 0) {
      setNotice({
        type: 'err',
        text: `Uploaded ${successCount} file(s), but failed: ${errors.join(' ')}`,
      });
    } else {
      setNotice({ type: 'err', text: errors.join(' ') });
    }
  };

  const handleShare = async (record: StoredFileRecord) => {
    try {
      const res = await fetch(`/api/files/${record.id}/share-info`);
      if (!res.ok) {
        setNotice({ type: 'err', text: 'Unable to create share link for this file.' });
        return;
      }
      const data = (await res.json()) as {
        file: StoredFileRecord;
        shareUrl: string;
        viewUrl: string;
        downloadUrl: string;
      };
      setShareState({
        record: data.file,
        shareUrl: data.shareUrl,
        viewUrl: data.viewUrl,
        downloadUrl: data.downloadUrl,
      });
    } catch {
      setNotice({ type: 'err', text: 'Network error while generating share link.' });
    }
  };

  const handleDelete = async (record: StoredFileRecord) => {
    try {
      const res = await fetch(`/api/files/${record.id}`, { method: 'DELETE' });
      if (res.ok) {
        const data = (await res.json()) as { files?: StoredFileRecord[] };
        setFiles(data.files ?? []);
        setNotice({ type: 'ok', text: `Removed ${record.originalName}.` });
      }
    } catch {
      setNotice({ type: 'err', text: 'Could not delete file right now.' });
    }
  };

  return (
    <section
      id="file-upload-section"
      className="rounded-2xl bg-white border border-[#ece7e1] p-6 space-y-5"
      aria-label="Study file upload and library"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#292929]">Upload &amp; Share Study Files</h2>
          <p className="text-sm text-[#5c5c5c] mt-0.5">
            Upload PDFs, images, Java/code files, Markdown, TXT, Word, or PowerPoint files (up to 15 MB each). Share across phones and laptops for free.
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-[#737373] shrink-0">
          {files.length} uploaded file{files.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Category & Source selectors */}
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <label className="flex items-center gap-2 text-[#5c5c5c]">
          <span>Category:</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-[#dfd8cf] bg-[#fcfbfa] text-[#292929]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-[#5c5c5c]">
          <span>From:</span>
          <select
            value={sourceApp}
            onChange={(e) => setSourceApp(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-[#dfd8cf] bg-[#fcfbfa] text-[#292929]"
          >
            {SOURCE_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Drag & drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files?.length) {
            handleUploadFiles(e.dataTransfer.files);
          }
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`rounded-xl border-2 border-dashed p-6 md:p-8 text-center transition-colors cursor-pointer ${
          dragging
            ? 'border-[#ff8c00] bg-[#fff4e6]'
            : 'border-[#e8d5bf] bg-[#fff9f2] hover:border-[#ff8c00] hover:bg-[#fff4e6]/70'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_EXTENSIONS}
          onChange={(e) => {
            if (e.target.files?.length) {
              handleUploadFiles(e.target.files);
              e.target.value = '';
            }
          }}
          className="sr-only"
        />
        <Upload className="w-7 h-7 text-[#e87500] mx-auto mb-2" />
        <div className="text-sm font-semibold text-[#292929]">
          {uploading ? 'Uploading files…' : 'Drag & drop files here, or click to browse'}
        </div>
        <div className="text-xs text-[#737373] mt-1">
          PDF · PNG / JPG / WEBP · TXT · MD · Java · SQL · JSON · CSV · DOC/DOCX · PPT/PPTX
        </div>
      </div>

      {notice ? (
        <div
          className={`rounded-xl px-4 py-2.5 text-xs border ${
            notice.type === 'ok'
              ? 'bg-[#fff4e6] border-[#f2c48c] text-[#8a4200]'
              : 'bg-[#fdf0ee] border-[#e8beb7] text-[#9b2c1d]'
          }`}
        >
          {notice.text}
        </div>
      ) : null}

      {/* Uploaded files list */}
      {files.length > 0 ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter uploaded files..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#e6dfd6] bg-[#fcfbfa] text-[#292929] focus:outline-none focus:ring-2 focus:ring-[#ff8c00]/30 focus:border-[#ff8c00]"
              />
            </div>

            {files.some((f) => QA_READABLE_EXTS.has(f.extension)) ? (
              <button
                type="button"
                onClick={() => {
                  setQaFile(null);
                  setQaSearchAll(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#c45f00] bg-[#fff4e6] hover:bg-[#ffe8cc] border border-[#f2c48c] rounded-lg cursor-pointer whitespace-nowrap"
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                <span>Ask All Files</span>
              </button>
            ) : null}
          </div>

          <div className="divide-y divide-[#f1ece6] border border-[#ece7e1] rounded-xl bg-white overflow-hidden">
            {filteredFiles.map((file) => {
              const Icon = pickFileIcon(file.extension);
              const canAsk = QA_READABLE_EXTS.has(file.extension);
              const canPreview =
                file.extension === '.pdf' ||
                ['.png', '.jpg', '.jpeg', '.webp'].includes(file.extension) ||
                file.mimeType.startsWith('text/plain');
              return (
                <div
                  key={file.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Icon className="w-5 h-5 text-[#e87500] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#292929] truncate">
                        {file.originalName}
                      </div>
                      <div className="text-xs text-[#737373] font-mono tabular-nums mt-0.5">
                        {file.category} · {file.sourceApp} · {formatBytes(file.sizeBytes)} ·{' '}
                        {new Date(file.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {canAsk ? (
                      <button
                        type="button"
                        onClick={() => {
                          setQaSearchAll(false);
                          setQaFile(file);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white orange-gradient-btn rounded-md cursor-pointer"
                      >
                        <MessageSquareText className="w-3.5 h-3.5" />
                        <span>Ask</span>
                      </button>
                    ) : null}
                    {canPreview ? (
                      <a
                        href={`/api/files/${file.id}/view`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#292929] bg-[#fcfbfa] hover:border-[#ff8c00] border border-[#e0d8ce] rounded-md"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>View</span>
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => handleShare(file)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#c45f00] bg-[#fff4e6] hover:bg-[#ffe8cc] rounded-md cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>
                    <a
                      href={`/api/files/${file.id}/download`}
                      download={file.originalName}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white orange-gradient-btn rounded-md"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(file)}
                      className="p-1.5 text-[#737373] hover:text-[#b42318] rounded-md cursor-pointer"
                      aria-label={`Delete ${file.originalName}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <SharePdfDialog
        open={Boolean(shareState)}
        onClose={() => setShareState(null)}
        record={
          shareState
            ? {
                id: shareState.record.id,
                originalName: shareState.record.originalName,
                sourceApp: shareState.record.sourceApp,
                sizeBytes: shareState.record.sizeBytes,
                createdAt: shareState.record.createdAt,
              }
            : null
        }
        shareUrl={shareState?.shareUrl ?? ''}
        viewUrl={shareState?.viewUrl ?? ''}
        downloadUrl={shareState?.downloadUrl ?? ''}
      />

      <FileQuestionDialog
        open={Boolean(qaFile) || qaSearchAll}
        onClose={() => {
          setQaFile(null);
          setQaSearchAll(false);
        }}
        file={qaFile}
        searchAll={qaSearchAll}
      />
    </section>
  );
}
