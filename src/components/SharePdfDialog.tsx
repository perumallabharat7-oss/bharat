import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, ExternalLink, Share2, Smartphone, Laptop, X } from 'lucide-react';
import { StoredPdfRecord } from '../types/learning';

interface SharePdfDialogProps {
  open: boolean;
  onClose: () => void;
  record: StoredPdfRecord | null;
  shareUrl: string;
  downloadUrl: string;
  viewUrl: string;
}

export function SharePdfDialog({
  open,
  onClose,
  record,
  shareUrl,
  downloadUrl,
  viewUrl,
}: SharePdfDialogProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !shareUrl) return;
    setCopied(false);
    setShareNote(null);
    QRCode.toDataURL(shareUrl, {
      width: 220,
      margin: 2,
      color: { dark: '#292929', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [open, shareUrl]);

  if (!open || !record) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setShareNote('Please select and copy the link manually.');
    }
  };

  const handleNativeShare = async () => {
    const nav = navigator as Navigator & {
      share?: (data: { title?: string; text?: string; url?: string; files?: File[] }) => Promise<void>;
      canShare?: (data: { files?: File[] }) => boolean;
    };

    if (typeof nav.share !== 'function') {
      await handleCopyLink();
      setShareNote('Share link copied! Send it via WhatsApp, Email, Telegram, or AirDrop to any phone or laptop.');
      return;
    }

    try {
      // Prefer sharing actual PDF file when supported on mobile browsers
      if (typeof nav.canShare === 'function') {
        const res = await fetch(downloadUrl);
        if (res.ok) {
          const blob = await res.blob();
          const file = new File([blob], record.originalName, { type: 'application/pdf' });
          if (nav.canShare({ files: [file] })) {
            await nav.share({
              title: record.originalName,
              text: `LLM & RAG study notes PDF: ${record.originalName}`,
              files: [file],
            });
            setShareNote('Shared PDF successfully.');
            return;
          }
        }
      }

      await nav.share({
        title: record.originalName,
        text: `Open or download ${record.originalName} on any phone or laptop:`,
        url: shareUrl,
      });
      setShareNote('Share link sent.');
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        await handleCopyLink();
        setShareNote('Share link copied to clipboard.');
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Share PDF across phones and laptops"
    >
      <div className="absolute inset-0 bg-black/45" onClick={onClose} />

      <div className="relative z-10 w-full max-w-[520px] bg-white rounded-2xl border border-[#ece7e1] shadow-2xl overflow-hidden">
        <header className="px-5 py-4 bg-[#ff8c00] text-white flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-bold leading-tight">Share Across Phones &amp; Laptops</h3>
            <p className="text-xs text-white/90 truncate mt-0.5">{record.originalName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white hover:bg-white/15 cursor-pointer shrink-0"
            aria-label="Close share dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="p-6 space-y-5">
          {/* QR code section */}
          <div className="rounded-xl bg-[#fff4e6]/70 border border-[#f5d8b8] p-4 flex flex-col sm:flex-row items-center gap-4">
            <div className="w-[152px] h-[152px] rounded-xl bg-white border border-[#ece7e1] flex items-center justify-center p-2 shrink-0">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR code to open ${record.originalName} on a phone`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-xs text-[#737373]">Generating QR…</span>
              )}
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c45f00]">
                <Smartphone className="w-4 h-4" />
                <span>Scan with any phone camera</span>
              </div>
              <p className="text-xs text-[#524c45] leading-relaxed">
                Point your Android or iPhone camera at this QR code to open and save{' '}
                <strong className="text-[#292929]">{record.originalName}</strong> immediately—no app install or tokens required.
              </p>
            </div>
          </div>

          {/* Copy link for laptops */}
          <div className="space-y-1.5">
            <label htmlFor="share-pdf-url" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#292929]">
              <Laptop className="w-3.5 h-3.5 text-[#e87500]" />
              <span>Share link for laptops &amp; chat apps</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="share-pdf-url"
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 min-w-0 px-3 py-2 text-xs font-mono rounded-lg border border-[#dfd8cf] bg-[#fcfbfa] text-[#292929]"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white orange-gradient-btn rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Direct actions */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#c45f00] bg-[#fff4e6] hover:bg-[#ffe8cc] border border-[#f2c48c] rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
            <a
              href={viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-[#292929] bg-white hover:border-[#ff8c00] border border-[#dfd8cf] rounded-lg whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview</span>
            </a>
            <a
              href={downloadUrl}
              download={record.originalName}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-[#292929] bg-white hover:border-[#ff8c00] border border-[#dfd8cf] rounded-lg whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </a>
          </div>

          {shareNote ? (
            <div className="rounded-lg bg-[#faf7f4] border border-[#ece7e1] px-3 py-2 text-xs text-[#524c45]">
              {shareNote}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
