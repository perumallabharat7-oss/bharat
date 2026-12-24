import { jsPDF } from 'jspdf';
import { LearningTopic } from '../types/learning';

const PAGE_MARGIN_X = 18;
const PAGE_TOP = 24;
const PAGE_BOTTOM_LIMIT = 278;

function sanitizeAscii(text: string): string {
  // jsPDF standard Helvetica handles WinAnsi; replace rare math/arrow glyphs cleanly
  return text
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/·/g, ' | ')
    .replace(/•/g, '-')
    .replace(/–|—/g, '-')
    .replace(/‘|’/g, "'")
    .replace(/“|”/g, '"')
    .replace(/√/g, 'sqrt')
    .replace(/∏/g, 'Prod')
    .replace(/Σ/g, 'Sum')
    .replace(/θ/g, 'theta')
    .replace(/−/g, '-')
    .replace(/‖/g, '||')
    .replace(/≈/g, '~=')
    .replace(/₀/g, '0')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/ₙ/g, 'n')
    .replace(/ₜ/g, 't')
    .replace(/₋/g, '-')
    .replace(/ₖ/g, 'k')
    .replace(/ᵢ/g, 'i')
    .replace(/ᵀ/g, '^T')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '');
}

export function buildNotesPdfDocument(topics: LearningTopic[], bundleTitle: string): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - PAGE_MARGIN_X * 2;
  let y = PAGE_TOP;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > PAGE_BOTTOM_LIMIT) {
      doc.addPage();
      y = PAGE_TOP;
    }
  };

  const writeWrapped = (
    rawText: string,
    opts: { size?: number; bold?: boolean; mono?: boolean; color?: [number, number, number]; lineHeight?: number; indent?: number } = {}
  ) => {
    const size = opts.size ?? 10;
    const lineHeight = opts.lineHeight ?? size * 0.48;
    const indent = opts.indent ?? 0;
    doc.setFont(opts.mono ? 'courier' : 'helvetica', opts.bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    const [r, g, b] = opts.color ?? [41, 41, 41];
    doc.setTextColor(r, g, b);

    const lines = doc.splitTextToSize(sanitizeAscii(rawText), contentWidth - indent) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight + 1);
      doc.text(line, PAGE_MARGIN_X + indent, y);
      y += lineHeight;
    }
  };

  // Cover page
  doc.setFillColor(255, 140, 0);
  doc.rect(0, 0, pageWidth, 62, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  const titleLines = doc.splitTextToSize(sanitizeAscii(bundleTitle), contentWidth) as string[];
  doc.text(titleLines, PAGE_MARGIN_X, 28);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text('LLM & RAG Complete Student Learning Notes', PAGE_MARGIN_X, 50);

  y = 82;
  writeWrapped(`Total Lessons Included: ${topics.length}`, { size: 12, bold: true });
  y += 2;
  writeWrapped(
    `Generated on ${new Date().toLocaleDateString()} | Portable PDF compatible with Google Drive, Adobe Acrobat, Apple Books, OneDrive, Notion, and mobile Files apps.`,
    { size: 10, color: [92, 92, 92] }
  );

  y += 10;
  doc.setDrawColor(245, 216, 184);
  doc.setFillColor(255, 244, 230);
  const tocStartY = y;
  doc.roundedRect(PAGE_MARGIN_X, tocStartY, contentWidth, 12, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(196, 95, 0);
  doc.text('Table of Contents', PAGE_MARGIN_X + 4, tocStartY + 7.5);
  y = tocStartY + 19;

  for (const t of topics) {
    const label = `${t.moduleId.toUpperCase()} ${String(t.order).padStart(2, '0')}. ${t.title} (${t.readTimeMinutes} min)`;
    writeWrapped(label, { size: 9.5, color: [41, 41, 41], lineHeight: 5.2, indent: 2 });
  }

  // Topic pages
  topics.forEach((topic, idx) => {
    doc.addPage();
    y = PAGE_TOP;

    // Kicker line
    doc.setFillColor(255, 244, 230);
    doc.rect(PAGE_MARGIN_X, y - 6, contentWidth, 10, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(196, 95, 0);
    doc.text(
      sanitizeAscii(
        `${topic.moduleId === 'llm' ? 'LLM MODULE' : 'RAG MODULE'}  |  LESSON ${String(topic.order).padStart(2, '0')}  |  ${topic.difficulty.toUpperCase()}  |  ${topic.readTimeMinutes} MIN READ`
      ),
      PAGE_MARGIN_X + 3,
      y
    );
    y += 12;

    writeWrapped(topic.title, { size: 17, bold: true, lineHeight: 7.5 });
    y += 1.5;
    writeWrapped(topic.subtitle, { size: 10.5, color: [92, 92, 92], lineHeight: 5.2 });
    y += 4;

    doc.setDrawColor(236, 231, 225);
    doc.line(PAGE_MARGIN_X, y, pageWidth - PAGE_MARGIN_X, y);
    y += 7;

    // Summary & Analogy
    writeWrapped('Core Definition', { size: 10, bold: true, color: [196, 95, 0], lineHeight: 5 });
    writeWrapped(topic.summary, { size: 10, lineHeight: 5 });
    y += 3;

    writeWrapped('Everyday Analogy', { size: 10, bold: true, color: [196, 95, 0], lineHeight: 5 });
    writeWrapped(topic.analogy, { size: 10, color: [61, 52, 42], lineHeight: 5 });
    y += 4;

    if (topic.keyFormula) {
      ensureSpace(22);
      doc.setFillColor(250, 248, 245);
      doc.setDrawColor(236, 231, 225);
      doc.roundedRect(PAGE_MARGIN_X, y, contentWidth, 18, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(115, 115, 115);
      doc.text(sanitizeAscii(topic.keyFormula.label), PAGE_MARGIN_X + 4, y + 5.5);
      doc.setFont('courier', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(41, 41, 41);
      doc.text(sanitizeAscii(topic.keyFormula.expression), PAGE_MARGIN_X + 4, y + 11.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(92, 92, 92);
      doc.text(sanitizeAscii(topic.keyFormula.note), PAGE_MARGIN_X + 4, y + 15.8);
      y += 23;
    }

    for (const sec of topic.sections) {
      ensureSpace(14);
      writeWrapped(sec.heading, { size: 12.5, bold: true, lineHeight: 6 });
      y += 1;
      writeWrapped(sec.body, { size: 9.8, lineHeight: 4.9 });
      y += 1.5;

      if (sec.bullets) {
        for (const bullet of sec.bullets) {
          writeWrapped(`- ${bullet}`, { size: 9.5, lineHeight: 4.7, indent: 3 });
        }
        y += 2;
      }

      if (sec.code) {
        ensureSpace(16);
        writeWrapped(`Code Example (${sec.code.label}):`, {
          size: 8.8,
          bold: true,
          color: [115, 115, 115],
          lineHeight: 4.5,
        });
        const codeLines = sanitizeAscii(sec.code.snippet).split('\n');
        for (const line of codeLines) {
          ensureSpace(4.4);
          doc.setFillColor(246, 243, 239);
          doc.rect(PAGE_MARGIN_X, y - 3.3, contentWidth, 4.4, 'F');
          doc.setFont('courier', 'normal');
          doc.setFontSize(7.6);
          doc.setTextColor(41, 41, 41);
          const wrappedCode = doc.splitTextToSize(line || ' ', contentWidth - 4) as string[];
          doc.text(wrappedCode[0] ?? '', PAGE_MARGIN_X + 2, y);
          y += 4.3;
        }
        y += 2.5;
      }

      if (sec.callout) {
        y += 1;
        writeWrapped(`${sec.callout.title}: ${sec.callout.text}`, {
          size: 9.3,
          color: [148, 72, 0],
          lineHeight: 4.7,
          indent: 3,
        });
        y += 2;
      }
    }

    ensureSpace(16);
    y += 2;
    writeWrapped('Key Exam Takeaways', { size: 11, bold: true, color: [196, 95, 0], lineHeight: 5.5 });
    for (const takeaway of topic.takeaways) {
      writeWrapped(`- ${takeaway}`, { size: 9.5, lineHeight: 4.7, indent: 3 });
    }

    y += 3;
    ensureSpace(16);
    writeWrapped('Practice Exam Question', { size: 11, bold: true, lineHeight: 5.5 });
    writeWrapped(`Q: ${topic.examQuestion.prompt}`, { size: 9.5, bold: true, lineHeight: 4.8 });
    writeWrapped(`A: ${topic.examQuestion.answer}`, { size: 9.5, color: [60, 60, 60], lineHeight: 4.8 });

    if (idx < topics.length - 1) {
      y += 2;
    }
  });

  // Add headers & footers with page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 2; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(130, 130, 130);
    doc.text(sanitizeAscii(bundleTitle), PAGE_MARGIN_X, 12);
    doc.setDrawColor(236, 231, 225);
    doc.line(PAGE_MARGIN_X, 14.5, pageWidth - PAGE_MARGIN_X, 14.5);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - PAGE_MARGIN_X, 289, { align: 'right' });
    doc.text('LLM & RAG Student Notes', PAGE_MARGIN_X, 289);
  }

  return doc;
}

export function downloadTopicsPdf(topics: LearningTopic[], title: string, filename: string): void {
  const doc = buildNotesPdfDocument(topics, title);
  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}

export function generatePdfBlob(topics: LearningTopic[], title: string): Blob {
  const doc = buildNotesPdfDocument(topics, title);
  return doc.output('blob');
}

export async function sharePdfToExternalApp(
  topics: LearningTopic[],
  title: string,
  filename: string
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const finalName = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  const doc = buildNotesPdfDocument(topics, title);
  const blob = doc.output('blob');
  const file = new File([blob], finalName, { type: 'application/pdf' });

  const nav = navigator as Navigator & {
    canShare?: (data: { files?: File[] }) => boolean;
    share?: (data: { files?: File[]; title?: string; text?: string }) => Promise<void>;
  };

  if (typeof nav.share === 'function' && (!nav.canShare || nav.canShare({ files: [file] }))) {
    try {
      await nav.share({
        title,
        text: `Study notes PDF: ${title}`,
        files: [file],
      });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  doc.save(finalName);
  return 'downloaded';
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to encode PDF.'));
    reader.readAsDataURL(blob);
  });
}

export interface SharedPdfInfo {
  file: {
    id: string;
    originalName: string;
    sourceApp: string;
    sizeBytes: number;
    createdAt: string;
  };
  shareUrl: string;
  viewUrl: string;
  downloadUrl: string;
}

export async function createSharedPdfLink(
  topics: LearningTopic[],
  title: string,
  filename: string,
  sourceApp = 'Shared Study Note'
): Promise<SharedPdfInfo> {
  const finalName = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  const blob = generatePdfBlob(topics, title);
  const dataBase64 = await blobToDataUrl(blob);

  const uploadRes = await fetch('/api/pdfs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filename: finalName,
      sourceApp,
      dataBase64,
    }),
  });
  const uploadData = (await uploadRes.json()) as { file?: SharedPdfInfo['file']; error?: string };
  if (!uploadRes.ok || !uploadData.file) {
    throw new Error(uploadData.error || 'Could not publish shareable PDF.');
  }

  const infoRes = await fetch(`/api/pdfs/${uploadData.file.id}/share-info`);
  if (!infoRes.ok) {
    const origin = window.location.origin;
    return {
      file: uploadData.file,
      shareUrl: `${origin}/shared-pdf/${uploadData.file.id}`,
      viewUrl: `${origin}/api/pdfs/${uploadData.file.id}/view`,
      downloadUrl: `${origin}/api/pdfs/${uploadData.file.id}/download`,
    };
  }
  return (await infoRes.json()) as SharedPdfInfo;
}

export async function getSharedPdfLinkById(id: string): Promise<SharedPdfInfo> {
  const res = await fetch(`/api/pdfs/${id}/share-info`);
  if (!res.ok) {
    throw new Error('Could not generate share link.');
  }
  return (await res.json()) as SharedPdfInfo;
}

