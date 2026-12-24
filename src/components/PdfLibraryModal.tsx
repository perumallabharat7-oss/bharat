import { useCallback, useEffect, useState } from 'react';
import { Download, FileText, Share2, Trash2, Upload, X } from 'lucide-react';
import { ALL_TOPICS, getTopicsByModule } from '../data/curriculum';
import { LearningTopic, StoredPdfRecord } from '../types/learning';
import {
  SharedPdfInfo,
  createSharedPdfLink,
  downloadTopicsPdf,
  generatePdfBlob,
  getSharedPdfLinkById,
} from '../utils/pdfExport';
import { SharePdfDialog } from './SharePdfDialog';
import { FileUploadSection } from './FileUploadSection';

interface PdfLibraryModalProps {
  open: boolean;
  onClose: () => void;
  bookmarkedTopicIds: string[];
}

const SOURCE_APP_OPTIONS = [
  'Google Drive',
  'WhatsApp',
  'Files / Local',
  'OneDrive',
  'Dropbox',
  'Notion',
  'Other App',
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read PDF file.'));
    reader.readAsDataURL(blob);
  });
}

export function PdfLibraryModal({
  open,
  onClose,
  bookmarkedTopicIds,
}: PdfLibraryModalProps) {
  const [tab, setTab] = useState<'export' | 'library' | 'uploads'>('export');
  const [files, setFiles] = useState<StoredPdfRecord[]>([]);
  const [sourceApp, setSourceApp] = useState<string>('Google Drive');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [shareInfo, setShareInfo] = useState<SharedPdfInfo | null>(null);

  const loadFiles = useCallback(async () => {
    try {
      const res = await fetch('/api/pdfs');
      if (res.ok) {
        const data = (await res.json()) as { files?: StoredPdfRecord[] };
        setFiles(Array.isArray(data.files) ? data.files : []);
      }
    } catch {
      // Quietly handle initial load failure
    }
  }, []);

  useEffect(() => {
    if (open) {
      setFeedback(null);
      loadFiles();
    }
  }, [open, loadFiles]);

  if (!open) return null;

  const bookmarkedTopics = ALL_TOPICS.filter((t) => bookmarkedTopicIds.includes(t.id));

  const bundles: {
    id: string;
    title: string;
    subtitle: string;
    filename: string;
    topics: LearningTopic[];
  }[] = [
    {
      id: 'all',
      title: 'Complete Course Book (LLM + RAG)',
      subtitle: `${ALL_TOPICS.length} lessons · Full syllabus with table of contents`,
      filename: 'LLM-RAG-Complete-Student-Notes.pdf',
      topics: ALL_TOPICS,
    },
    {
      id: 'llm',
      title: 'LLM Module Handbook',
      subtitle: '14 lessons covering Transformers, attention, tokenization, and fine-tuning',
      filename: 'LLM-Module-Notes.pdf',
      topics: getTopicsByModule('llm'),
    },
    {
      id: 'rag',
      title: 'RAG Module Handbook',
      subtitle: '18 lessons covering chunking, vectors, hybrid search, reranking, and evals',
      filename: 'RAG-Module-Notes.pdf',
      topics: getTopicsByModule('rag'),
    },
    {
      id: 'saved',
      title: 'Bookmarked Revision Notes',
      subtitle:
        bookmarkedTopics.length > 0
          ? `${bookmarkedTopics.length} bookmarked lesson(s) bundled for quick review`
          : 'Bookmark lessons first to build a custom PDF bundle',
      filename: 'Bookmarked-LLM-RAG-Notes.pdf',
      topics: bookmarkedTopics,
    },
  ];

  const handleDownloadBundle = (title: string, filename: string, topics: LearningTopic[]) => {
    if (topics.length === 0) return;
    downloadTopicsPdf(topics, title, filename);
    setFeedback({
      type: 'ok',
      text: `Downloaded ${filename}. You can now save or open it in Google Drive, Files, Adobe Acrobat, OneDrive, or any PDF app.`,
    });
  };

  const handleShareBundle = async (title: string, filename: string, topics: LearningTopic[]) => {
    if (topics.length === 0 || busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const info = await createSharedPdfLink(topics, title, filename, 'Generated Notes');
      setShareInfo(info);
      await loadFiles();
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Unable to create share link.' });
    } finally {
      setBusy(false);
    }
  };

  const handleShareStoredPdf = async (id: string) => {
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const info = await getSharedPdfLinkById(id);
      setShareInfo(info);
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Unable to load share link.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveBundleToLibrary = async (title: string, filename: string, topics: LearningTopic[]) => {
    if (topics.length === 0 || busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const blob = generatePdfBlob(topics, title);
      const dataBase64 = await blobToBase64(blob);
      const res = await fetch('/api/pdfs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename,
          sourceApp: 'Generated Notes',
          dataBase64,
        }),
      });
      const data = (await res.json()) as { files?: StoredPdfRecord[]; error?: string };
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Failed to save PDF to library.' });
        return;
      }
      setFiles(data.files ?? []);
      setFeedback({ type: 'ok', text: `Saved ${filename} into your Stored PDFs tab.` });
    } catch {
      setFeedback({ type: 'err', text: 'Could not save generated PDF right now.' });
    } finally {
      setBusy(false);
    }
  };

  const handleUploadFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setFeedback({ type: 'err', text: 'Please select a valid .pdf file.' });
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setFeedback({ type: 'err', text: 'PDF file must be 15 MB or smaller.' });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const dataBase64 = await blobToBase64(file);
      const res = await fetch('/api/pdfs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          sourceApp,
          dataBase64,
        }),
      });
      const data = (await res.json()) as { files?: StoredPdfRecord[]; error?: string };
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Failed to import PDF.' });
        return;
      }
      setFiles(data.files ?? []);
      setFeedback({ type: 'ok', text: `Imported ${file.name} (tagged from ${sourceApp}).` });
    } catch {
      setFeedback({ type: 'err', text: 'Upload failed. Please try again.' });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/pdfs/${id}`, { method: 'DELETE' });
      const data = (await res.json()) as { files?: StoredPdfRecord[]; error?: string };
      if (res.ok) {
        setFiles(data.files ?? []);
        setFeedback({ type: 'ok', text: `Removed ${name}.` });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="PDF Export and Library"
    >
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative z-10 w-full max-w-[740px] max-h-[88vh] bg-white rounded-2xl shadow-2xl border border-[#ece7e1] flex flex-col overflow-hidden">
        <header className="px-6 py-4 bg-[#ff8c00] text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-lg font-bold leading-tight">PDF Export &amp; Library</h2>
            <p className="text-xs text-white/90 mt-0.5">
              Download portable PDFs for external apps or import PDFs stored across your devices.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-white hover:bg-white/15 cursor-pointer"
            aria-label="Close PDF Library"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="px-6 pt-4 pb-3 border-b border-[#ece7e1] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="inline-flex p-1 bg-[#f5f2ee] rounded-lg">
            <button
              type="button"
              onClick={() => setTab('export')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'export' ? 'bg-white text-[#c45f00] shadow-sm' : 'text-[#5c5c5c] hover:text-[#292929]'
              }`}
            >
              Export Portable PDFs
            </button>
            <button
              type="button"
              onClick={() => setTab('library')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'library' ? 'bg-white text-[#c45f00] shadow-sm' : 'text-[#5c5c5c] hover:text-[#292929]'
              }`}
            >
              Stored PDFs ({files.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('uploads')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'uploads' ? 'bg-white text-[#c45f00] shadow-sm' : 'text-[#5c5c5c] hover:text-[#292929]'
              }`}
            >
              Upload Files
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto slim-scroll space-y-4 flex-1">
          {feedback ? (
            <div
              className={`rounded-xl px-4 py-3 text-xs leading-relaxed border ${
                feedback.type === 'ok'
                  ? 'bg-[#fff4e6] border-[#f2c48c] text-[#8a4200]'
                  : 'bg-[#fdf0ee] border-[#e8beb7] text-[#9b2c1d]'
              }`}
            >
              {feedback.text}
            </div>
          ) : null}

          {tab === 'export' ? (
            <div className="space-y-3">
              {bundles.map((bundle) => {
                const disabled = bundle.topics.length === 0;
                return (
                  <div
                    key={bundle.id}
                    className="rounded-xl border border-[#ece7e1] bg-[#fcfbfa] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#292929]">{bundle.title}</div>
                      <div className="text-xs text-[#5c5c5c] mt-0.5">{bundle.subtitle}</div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={disabled || busy}
                        onClick={() => handleDownloadBundle(bundle.title, bundle.filename, bundle.topics)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white orange-gradient-btn rounded-lg disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                      <button
                        type="button"
                        disabled={disabled || busy}
                        onClick={() => handleShareBundle(bundle.title, bundle.filename, bundle.topics)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#292929] bg-white border border-[#e0d8ce] hover:border-[#ff8c00] rounded-lg disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </button>
                      <button
                        type="button"
                        disabled={disabled || busy}
                        onClick={() => handleSaveBundleToLibrary(bundle.title, bundle.filename, bundle.topics)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#c45f00] bg-[#fff4e6] hover:bg-[#ffe8cc] rounded-lg disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Save Copy</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : tab === 'uploads' ? (
            <FileUploadSection />
          ) : (
            <div className="space-y-5">
              {/* Upload box */}
              <div className="rounded-xl bg-[#fff4e6]/70 border border-[#f5d8b8] p-4 space-y-3">
                <div className="text-sm font-semibold text-[#292929]">
                  Import a PDF stored in another app
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-xs text-[#5c5c5c] flex items-center gap-2">
                    <span>Source app:</span>
                    <select
                      value={sourceApp}
                      onChange={(e) => setSourceApp(e.target.value)}
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#e4ccb0] bg-white text-[#292929]"
                    >
                      {SOURCE_APP_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white orange-gradient-btn rounded-lg cursor-pointer whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{busy ? 'Saving...' : 'Choose PDF File'}</span>
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      disabled={busy}
                      onChange={handleUploadFile}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {/* Stored PDF list */}
              {files.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#dfd8cf] p-8 text-center text-sm text-[#737373]">
                  No PDFs stored here yet. Import a PDF from Google Drive, WhatsApp, or Files—or click “Save Copy” on the Export tab.
                </div>
              ) : (
                <div className="divide-y divide-[#f1ece6] border border-[#ece7e1] rounded-xl bg-white">
                  {files.map((item) => (
                    <div key={item.id} className="p-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#292929] truncate">
                          {item.originalName}
                        </div>
                        <div className="text-xs text-[#737373] font-mono tabular-nums mt-0.5">
                          {item.sourceApp} · {formatBytes(item.sizeBytes)} ·{' '}
                          {new Date(item.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleShareStoredPdf(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#292929] bg-white border border-[#dfd8cf] hover:border-[#ff8c00] rounded-md cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Share</span>
                        </button>
                        <a
                          href={`/api/pdfs/${item.id}/download`}
                          download={item.originalName}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#c45f00] bg-[#fff4e6] hover:bg-[#ffe8cc] rounded-md"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Get</span>
                        </a>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDelete(item.id, item.originalName)}
                          className="p-1.5 text-[#737373] hover:text-[#b42318] rounded-md cursor-pointer"
                          aria-label={`Delete ${item.originalName}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <SharePdfDialog
        open={Boolean(shareInfo)}
        onClose={() => setShareInfo(null)}
        record={shareInfo?.file ?? null}
        shareUrl={shareInfo?.shareUrl ?? ''}
        viewUrl={shareInfo?.viewUrl ?? ''}
        downloadUrl={shareInfo?.downloadUrl ?? ''}
      />
    </div>
  );
}
