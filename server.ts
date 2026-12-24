import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';
import { createServer as createViteServer } from 'vite';
import { SPRING_BOOT_BLUEPRINT_FILES } from './src/data/springBootBlueprint.ts';
import { answerWithLocalRag } from './src/utils/localRagAssistant.ts';
import {
  answerFromChunks,
  chunkTextWithOverlap,
  extractTextFromUploadedFile,
  isReadableForQa,
  type TextChunk,
} from './src/utils/uploadedFileRag.ts';
import type { AssistantMode, QuizAttempt, StoredFileRecord, StoredPdfRecord, StudentState } from './src/types/learning.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'student-state.json');
const PDF_DIR = path.join(DATA_DIR, 'pdfs');
const PDF_INDEX_FILE = path.join(PDF_DIR, 'index.json');
const FILES_DIR = path.join(DATA_DIR, 'files');
const FILES_INDEX_FILE = path.join(FILES_DIR, 'index.json');
const MAX_PDF_BYTES = 15 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

const ALLOWED_FILE_TYPES: Record<string, { safeViewMime: string; downloadMime: string }> = {
  '.pdf': { safeViewMime: 'application/pdf', downloadMime: 'application/pdf' },
  '.png': { safeViewMime: 'image/png', downloadMime: 'image/png' },
  '.jpg': { safeViewMime: 'image/jpeg', downloadMime: 'image/jpeg' },
  '.jpeg': { safeViewMime: 'image/jpeg', downloadMime: 'image/jpeg' },
  '.webp': { safeViewMime: 'image/webp', downloadMime: 'image/webp' },
  '.txt': { safeViewMime: 'text/plain; charset=utf-8', downloadMime: 'text/plain; charset=utf-8' },
  '.md': { safeViewMime: 'text/plain; charset=utf-8', downloadMime: 'text/markdown; charset=utf-8' },
  '.java': { safeViewMime: 'text/plain; charset=utf-8', downloadMime: 'text/plain; charset=utf-8' },
  '.json': { safeViewMime: 'text/plain; charset=utf-8', downloadMime: 'application/json; charset=utf-8' },
  '.csv': { safeViewMime: 'text/plain; charset=utf-8', downloadMime: 'text/csv; charset=utf-8' },
  '.html': { safeViewMime: 'text/plain; charset=utf-8', downloadMime: 'text/plain; charset=utf-8' },
  '.css': { safeViewMime: 'text/plain; charset=utf-8', downloadMime: 'text/plain; charset=utf-8' },
  '.js': { safeViewMime: 'text/plain; charset=utf-8', downloadMime: 'text/plain; charset=utf-8' },
  '.ts': { safeViewMime: 'text/plain; charset=utf-8', downloadMime: 'text/plain; charset=utf-8' },
  '.sql': { safeViewMime: 'text/plain; charset=utf-8', downloadMime: 'text/plain; charset=utf-8' },
  '.xml': { safeViewMime: 'text/plain; charset=utf-8', downloadMime: 'text/plain; charset=utf-8' },
  '.doc': { safeViewMime: 'application/octet-stream', downloadMime: 'application/msword' },
  '.docx': { safeViewMime: 'application/octet-stream', downloadMime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  '.ppt': { safeViewMime: 'application/octet-stream', downloadMime: 'application/vnd.ms-powerpoint' },
  '.pptx': { safeViewMime: 'application/octet-stream', downloadMime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' },
};

function readFilesIndex(): StoredFileRecord[] {
  try {
    if (!fs.existsSync(FILES_INDEX_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(FILES_INDEX_FILE, 'utf-8'));
    return Array.isArray(parsed) ? (parsed as StoredFileRecord[]) : [];
  } catch {
    return [];
  }
}

function writeFilesIndex(records: StoredFileRecord[]): void {
  if (!fs.existsSync(FILES_DIR)) {
    fs.mkdirSync(FILES_DIR, { recursive: true });
  }
  fs.writeFileSync(FILES_INDEX_FILE, JSON.stringify(records, null, 2), 'utf-8');
}

function sanitizeSafeFilename(raw: string): { safeName: string; ext: string } {
  const base = path.basename(raw || 'file.txt').replace(/[^a-zA-Z0-9._-]/g, '_');
  const trimmed = base.slice(0, 120) || 'file.txt';
  const ext = path.extname(trimmed).toLowerCase();
  return { safeName: trimmed, ext };
}

function matchesBinarySignature(ext: string, buffer: Buffer): boolean {
  if (ext === '.pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (ext === '.png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === '.webp') {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return true;
}

function readPdfIndex(): StoredPdfRecord[] {
  try {
    if (!fs.existsSync(PDF_INDEX_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(PDF_INDEX_FILE, 'utf-8'));
    return Array.isArray(parsed) ? (parsed as StoredPdfRecord[]) : [];
  } catch {
    return [];
  }
}

function writePdfIndex(records: StoredPdfRecord[]): void {
  if (!fs.existsSync(PDF_DIR)) {
    fs.mkdirSync(PDF_DIR, { recursive: true });
  }
  fs.writeFileSync(PDF_INDEX_FILE, JSON.stringify(records, null, 2), 'utf-8');
}

function sanitizePdfFilename(raw: string): string {
  const base = path.basename(raw || 'notes.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
  const trimmed = base.slice(0, 120) || 'notes.pdf';
  return trimmed.toLowerCase().endsWith('.pdf') ? trimmed : `${trimmed}.pdf`;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPdfSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getPublicBaseUrl(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured !== 'MY_APP_URL' && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

const DEFAULT_STATE: StudentState = {
  studentName: 'Student',
  completedTopicIds: [],
  bookmarkedTopicIds: [],
  recentlyViewedTopicIds: [],
  quizAttempts: [],
};

function readState(): StudentState {
  try {
    if (!fs.existsSync(STATE_FILE)) {
      return { ...DEFAULT_STATE };
    }
    const raw = fs.readFileSync(STATE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StudentState>;
    return {
      studentName: typeof parsed.studentName === 'string' && parsed.studentName.trim() ? parsed.studentName.trim() : 'Student',
      completedTopicIds: Array.isArray(parsed.completedTopicIds) ? parsed.completedTopicIds : [],
      bookmarkedTopicIds: Array.isArray(parsed.bookmarkedTopicIds) ? parsed.bookmarkedTopicIds : [],
      recentlyViewedTopicIds: Array.isArray(parsed.recentlyViewedTopicIds) ? parsed.recentlyViewedTopicIds : [],
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function writeState(next: StudentState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STATE_FILE, JSON.stringify(next, null, 2), 'utf-8');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '22mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/state', (_req: Request, res: Response) => {
    res.json(readState());
  });

  app.post('/api/profile', (req: Request, res: Response) => {
    const rawName = typeof req.body?.studentName === 'string' ? req.body.studentName.trim() : '';
    if (!rawName || rawName.length > 60) {
      res.status(400).json({ error: 'Please provide a name between 1 and 60 characters.' });
      return;
    }
    const state = readState();
    state.studentName = rawName;
    writeState(state);
    res.json(state);
  });

  app.post('/api/progress/toggle', (req: Request, res: Response) => {
    const topicId = typeof req.body?.topicId === 'string' ? req.body.topicId.trim() : '';
    if (!topicId) {
      res.status(400).json({ error: 'topicId is required.' });
      return;
    }
    const state = readState();
    if (state.completedTopicIds.includes(topicId)) {
      state.completedTopicIds = state.completedTopicIds.filter((id) => id !== topicId);
    } else {
      state.completedTopicIds = [...state.completedTopicIds, topicId];
    }
    writeState(state);
    res.json(state);
  });

  app.post('/api/progress/view', (req: Request, res: Response) => {
    const topicId = typeof req.body?.topicId === 'string' ? req.body.topicId.trim() : '';
    if (!topicId) {
      res.status(400).json({ error: 'topicId is required.' });
      return;
    }
    const state = readState();
    state.recentlyViewedTopicIds = [
      topicId,
      ...state.recentlyViewedTopicIds.filter((id) => id !== topicId),
    ].slice(0, 6);
    writeState(state);
    res.json(state);
  });

  app.post('/api/bookmarks/toggle', (req: Request, res: Response) => {
    const topicId = typeof req.body?.topicId === 'string' ? req.body.topicId.trim() : '';
    if (!topicId) {
      res.status(400).json({ error: 'topicId is required.' });
      return;
    }
    const state = readState();
    if (state.bookmarkedTopicIds.includes(topicId)) {
      state.bookmarkedTopicIds = state.bookmarkedTopicIds.filter((id) => id !== topicId);
    } else {
      state.bookmarkedTopicIds = [...state.bookmarkedTopicIds, topicId];
    }
    writeState(state);
    res.json(state);
  });

  app.post('/api/quiz/submit', (req: Request, res: Response) => {
    const { track, score, total } = req.body ?? {};
    const validTracks = ['llm', 'rag', 'springboot', 'all'];
    if (
      !validTracks.includes(track) ||
      typeof score !== 'number' ||
      typeof total !== 'number' ||
      total <= 0 ||
      score < 0 ||
      score > total
    ) {
      res.status(400).json({ error: 'Invalid quiz submission payload.' });
      return;
    }

    const attempt: QuizAttempt = {
      id: `attempt-${Date.now()}`,
      track,
      score,
      total,
      percentage: Math.round((score / total) * 100),
      submittedAt: new Date().toISOString(),
    };

    const state = readState();
    state.quizAttempts = [attempt, ...state.quizAttempts].slice(0, 20);
    writeState(state);
    res.json({ attempt, state });
  });

  app.get('/api/spring-project/download', async (_req: Request, res: Response) => {
    try {
      const zip = new JSZip();
      for (const file of SPRING_BOOT_BLUEPRINT_FILES) {
        zip.file(file.path, file.content);
      }
      const buffer = await zip.generateAsync({ type: 'nodebuffer' });
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="llm-rag-spring-boot-maven.zip"');
      res.send(buffer);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to generate ZIP archive.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/pdfs', (_req: Request, res: Response) => {
    res.json({ files: readPdfIndex() });
  });

  app.post('/api/pdfs', (req: Request, res: Response) => {
    const rawName = typeof req.body?.filename === 'string' ? req.body.filename : '';
    const rawSource = typeof req.body?.sourceApp === 'string' ? req.body.sourceApp.trim() : 'External App';
    const base64Data = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';

    if (!base64Data) {
      res.status(400).json({ error: 'PDF file content is required.' });
      return;
    }

    const cleanedBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const buffer = Buffer.from(cleanedBase64, 'base64');

    if (buffer.length < 5 || buffer.length > MAX_PDF_BYTES) {
      res.status(400).json({ error: 'PDF must be between 5 bytes and 15 MB.' });
      return;
    }

    // Verify genuine PDF magic header (%PDF-)
    const magic = buffer.subarray(0, 5).toString('ascii');
    if (magic !== '%PDF-') {
      res.status(400).json({ error: 'Only valid PDF files are accepted.' });
      return;
    }

    if (!fs.existsSync(PDF_DIR)) {
      fs.mkdirSync(PDF_DIR, { recursive: true });
    }

    const id = crypto.randomUUID();
    const safeName = sanitizePdfFilename(rawName);
    const sourceApp = rawSource.slice(0, 48) || 'External App';
    const diskPath = path.join(PDF_DIR, `${id}.pdf`);
    fs.writeFileSync(diskPath, buffer);

    const record: StoredPdfRecord = {
      id,
      originalName: safeName,
      sourceApp,
      sizeBytes: buffer.length,
      createdAt: new Date().toISOString(),
    };

    const next = [record, ...readPdfIndex()].slice(0, 50);
    writePdfIndex(next);
    res.status(201).json({ file: record, files: next });
  });

  app.get('/api/pdfs/:id/download', (req: Request, res: Response) => {
    const id = req.params.id;
    if (!/^[a-f0-9-]{36}$/i.test(id)) {
      res.status(400).json({ error: 'Invalid PDF identifier.' });
      return;
    }
    const record = readPdfIndex().find((item) => item.id === id);
    const diskPath = path.join(PDF_DIR, `${id}.pdf`);
    if (!record || !fs.existsSync(diskPath)) {
      res.status(404).json({ error: 'PDF file not found.' });
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `attachment; filename="${record.originalName}"`);
    res.sendFile(diskPath);
  });

  app.get('/api/pdfs/:id/view', (req: Request, res: Response) => {
    const id = req.params.id;
    if (!/^[a-f0-9-]{36}$/i.test(id)) {
      res.status(400).json({ error: 'Invalid PDF identifier.' });
      return;
    }
    const record = readPdfIndex().find((item) => item.id === id);
    const diskPath = path.join(PDF_DIR, `${id}.pdf`);
    if (!record || !fs.existsSync(diskPath)) {
      res.status(404).json({ error: 'PDF file not found.' });
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `inline; filename="${record.originalName}"`);
    res.sendFile(diskPath);
  });

  app.get('/api/pdfs/:id/share-info', (req: Request, res: Response) => {
    const id = req.params.id;
    if (!/^[a-f0-9-]{36}$/i.test(id)) {
      res.status(400).json({ error: 'Invalid PDF identifier.' });
      return;
    }
    const record = readPdfIndex().find((item) => item.id === id);
    const diskPath = path.join(PDF_DIR, `${id}.pdf`);
    if (!record || !fs.existsSync(diskPath)) {
      res.status(404).json({ error: 'PDF file not found.' });
      return;
    }
    const base = getPublicBaseUrl(req);
    res.json({
      file: record,
      shareUrl: `${base}/shared-pdf/${id}`,
      viewUrl: `${base}/api/pdfs/${id}/view`,
      downloadUrl: `${base}/api/pdfs/${id}/download`,
    });
  });

  app.get('/shared-pdf/:id', (req: Request, res: Response) => {
    const id = req.params.id;
    if (!/^[a-f0-9-]{36}$/i.test(id)) {
      res.status(400).send('Invalid PDF link.');
      return;
    }
    const record = readPdfIndex().find((item) => item.id === id);
    const diskPath = path.join(PDF_DIR, `${id}.pdf`);
    if (!record || !fs.existsSync(diskPath)) {
      res.status(404).send('This shared PDF is no longer available.');
      return;
    }

    const safeName = escapeHtml(record.originalName);
    const safeSource = escapeHtml(record.sourceApp);
    const safeSize = escapeHtml(formatPdfSize(record.sizeBytes));
    const safeDate = escapeHtml(new Date(record.createdAt).toLocaleDateString());

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeName} - Shared Study PDF</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #fcfbfa; color: #292929; }
    header { background: #ff8c00; color: #fff; padding: 14px 20px; font-weight: 700; font-size: 16px; }
    main { max-width: 860px; margin: 24px auto; padding: 0 16px; }
    .card { background: #fff; border: 1px solid #ece7e1; border-radius: 16px; padding: 24px; box-shadow: 0 4px 18px rgba(0,0,0,0.04); }
    h1 { margin: 6px 0 10px; font-size: 20px; word-break: break-word; }
    .meta { font-size: 13px; color: #737373; margin-bottom: 18px; }
    .actions { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; }
    a.btn { display: inline-flex; align-items: center; justify-content: center; padding: 11px 18px; border-radius: 10px; text-decoration: none; font-size: 14px; font-weight: 600; }
    a.primary { background: linear-gradient(135deg, #ff8c00 0%, #e87500 100%); color: #fff; }
    a.secondary { background: #fff4e6; color: #c45f00; border: 1px solid #f2c48c; }
    iframe { width: 100%; height: 64vh; border: 1px solid #ece7e1; border-radius: 12px; background: #f7f4f0; }
  </style>
</head>
<body>
  <header>LLM &amp; RAG Notes &middot; Shared PDF</header>
  <main>
    <div class="card">
      <div class="meta">${safeSource} &middot; ${safeSize} &middot; ${safeDate}</div>
      <h1>${safeName}</h1>
      <div class="actions">
        <a class="btn primary" href="/api/pdfs/${id}/download" download="${safeName}">Download PDF</a>
        <a class="btn secondary" href="/api/pdfs/${id}/view" target="_blank" rel="noopener">Open Full Screen</a>
      </div>
      <iframe src="/api/pdfs/${id}/view" title="${safeName}"></iframe>
    </div>
  </main>
</body>
</html>`);
  });

  app.delete('/api/pdfs/:id', (req: Request, res: Response) => {
    const id = req.params.id;
    if (!/^[a-f0-9-]{36}$/i.test(id)) {
      res.status(400).json({ error: 'Invalid PDF identifier.' });
      return;
    }
    const records = readPdfIndex();
    const exists = records.some((item) => item.id === id);
    if (!exists) {
      res.status(404).json({ error: 'PDF file not found.' });
      return;
    }
    const diskPath = path.join(PDF_DIR, `${id}.pdf`);
    if (fs.existsSync(diskPath)) {
      fs.unlinkSync(diskPath);
    }
    const next = records.filter((item) => item.id !== id);
    writePdfIndex(next);
    res.json({ files: next });
  });

  // General multi-format file upload & cross-device sharing endpoints
  app.get('/api/files', (_req: Request, res: Response) => {
    res.json({ files: readFilesIndex() });
  });

  app.post('/api/files', (req: Request, res: Response) => {
    const rawName = typeof req.body?.filename === 'string' ? req.body.filename : '';
    const rawSource = typeof req.body?.sourceApp === 'string' ? req.body.sourceApp.trim() : 'This Device';
    const rawCategory = typeof req.body?.category === 'string' ? req.body.category.trim() : 'Study Notes';
    const base64Data = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';

    if (!base64Data) {
      res.status(400).json({ error: 'File content is required.' });
      return;
    }

    const { safeName, ext } = sanitizeSafeFilename(rawName);
    const allowed = ALLOWED_FILE_TYPES[ext];
    if (!allowed) {
      res.status(400).json({
        error: `File type "${ext || 'unknown'}" is not allowed. Supported: PDF, images (PNG/JPG/WEBP), TXT, MD, Java, JSON, CSV, HTML, CSS, JS, TS, SQL, XML, DOC/DOCX, PPT/PPTX.`,
      });
      return;
    }

    const cleanedBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const buffer = Buffer.from(cleanedBase64, 'base64');

    if (buffer.length < 1 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'File must be between 1 byte and 15 MB.' });
      return;
    }

    if (!matchesBinarySignature(ext, buffer)) {
      res.status(400).json({ error: `The uploaded file does not match a valid ${ext} file format.` });
      return;
    }

    if (!fs.existsSync(FILES_DIR)) {
      fs.mkdirSync(FILES_DIR, { recursive: true });
    }

    const id = crypto.randomUUID();
    const diskPath = path.join(FILES_DIR, `${id}${ext}`);
    fs.writeFileSync(diskPath, buffer);

    const record: StoredFileRecord = {
      id,
      originalName: safeName,
      extension: ext,
      mimeType: allowed.safeViewMime,
      category: rawCategory.slice(0, 40) || 'Study Notes',
      sourceApp: rawSource.slice(0, 48) || 'This Device',
      sizeBytes: buffer.length,
      createdAt: new Date().toISOString(),
    };

    const next = [record, ...readFilesIndex()].slice(0, 100);
    writeFilesIndex(next);
    res.status(201).json({ file: record, files: next });
  });

  app.get('/api/files/:id/download', (req: Request, res: Response) => {
    const id = req.params.id;
    if (!/^[a-f0-9-]{36}$/i.test(id)) {
      res.status(400).json({ error: 'Invalid file identifier.' });
      return;
    }
    const record = readFilesIndex().find((item) => item.id === id);
    if (!record) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    const diskPath = path.join(FILES_DIR, `${id}${record.extension}`);
    if (!fs.existsSync(diskPath)) {
      res.status(404).json({ error: 'File missing on server.' });
      return;
    }
    const allowed = ALLOWED_FILE_TYPES[record.extension];
    res.setHeader('Content-Type', allowed?.downloadMime ?? 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `attachment; filename="${record.originalName}"`);
    res.sendFile(diskPath);
  });

  app.get('/api/files/:id/view', (req: Request, res: Response) => {
    const id = req.params.id;
    if (!/^[a-f0-9-]{36}$/i.test(id)) {
      res.status(400).json({ error: 'Invalid file identifier.' });
      return;
    }
    const record = readFilesIndex().find((item) => item.id === id);
    if (!record) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    const diskPath = path.join(FILES_DIR, `${id}${record.extension}`);
    if (!fs.existsSync(diskPath)) {
      res.status(404).json({ error: 'File missing on server.' });
      return;
    }
    const allowed = ALLOWED_FILE_TYPES[record.extension];
    const safeMime = allowed?.safeViewMime ?? 'application/octet-stream';
    res.setHeader('Content-Type', safeMime);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Disposition',
      `${safeMime === 'application/octet-stream' ? 'attachment' : 'inline'}; filename="${record.originalName}"`
    );
    res.sendFile(diskPath);
  });

  app.get('/api/files/:id/share-info', (req: Request, res: Response) => {
    const id = req.params.id;
    if (!/^[a-f0-9-]{36}$/i.test(id)) {
      res.status(400).json({ error: 'Invalid file identifier.' });
      return;
    }
    const record = readFilesIndex().find((item) => item.id === id);
    if (!record) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    const base = getPublicBaseUrl(req);
    res.json({
      file: record,
      shareUrl: `${base}/shared-file/${id}`,
      viewUrl: `${base}/api/files/${id}/view`,
      downloadUrl: `${base}/api/files/${id}/download`,
    });
  });

  app.get('/shared-file/:id', (req: Request, res: Response) => {
    const id = req.params.id;
    if (!/^[a-f0-9-]{36}$/i.test(id)) {
      res.status(400).send('Invalid file link.');
      return;
    }
    const record = readFilesIndex().find((item) => item.id === id);
    if (!record) {
      res.status(404).send('This shared file is no longer available.');
      return;
    }

    const safeName = escapeHtml(record.originalName);
    const safeSource = escapeHtml(record.sourceApp);
    const safeCategory = escapeHtml(record.category);
    const safeSize = escapeHtml(formatPdfSize(record.sizeBytes));
    const safeDate = escapeHtml(new Date(record.createdAt).toLocaleDateString());
    const isImage = ['.png', '.jpg', '.jpeg', '.webp'].includes(record.extension);
    const isPreviewableFrame =
      record.extension === '.pdf' || record.mimeType.startsWith('text/plain');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeName} - Shared Study File</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #fcfbfa; color: #292929; }
    header { background: #ff8c00; color: #fff; padding: 14px 20px; font-weight: 700; font-size: 16px; }
    main { max-width: 860px; margin: 24px auto; padding: 0 16px; }
    .card { background: #fff; border: 1px solid #ece7e1; border-radius: 16px; padding: 24px; box-shadow: 0 4px 18px rgba(0,0,0,0.04); }
    h1 { margin: 6px 0 10px; font-size: 20px; word-break: break-word; }
    .meta { font-size: 13px; color: #737373; margin-bottom: 18px; }
    .actions { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; }
    a.btn { display: inline-flex; align-items: center; justify-content: center; padding: 11px 18px; border-radius: 10px; text-decoration: none; font-size: 14px; font-weight: 600; }
    a.primary { background: linear-gradient(135deg, #ff8c00 0%, #e87500 100%); color: #fff; }
    a.secondary { background: #fff4e6; color: #c45f00; border: 1px solid #f2c48c; }
    iframe { width: 100%; height: 64vh; border: 1px solid #ece7e1; border-radius: 12px; background: #f7f4f0; }
    img.preview { max-width: 100%; max-height: 64vh; border-radius: 12px; border: 1px solid #ece7e1; display: block; }
  </style>
</head>
<body>
  <header>LLM &amp; RAG Notes &middot; Shared Study File</header>
  <main>
    <div class="card">
      <div class="meta">${safeCategory} &middot; ${safeSource} &middot; ${safeSize} &middot; ${safeDate}</div>
      <h1>${safeName}</h1>
      <div class="actions">
        <a class="btn primary" href="/api/files/${id}/download" download="${safeName}">Download File</a>
        ${isImage || isPreviewableFrame ? `<a class="btn secondary" href="/api/files/${id}/view" target="_blank" rel="noopener">Open Full Screen</a>` : ''}
      </div>
      ${
        isImage
          ? `<img class="preview" src="/api/files/${id}/view" alt="${safeName}" />`
          : isPreviewableFrame
          ? `<iframe src="/api/files/${id}/view" title="${safeName}"></iframe>`
          : `<p style="font-size:14px;color:#5c5c5c;">Tap <strong>Download File</strong> above to open this document on your phone or laptop.</p>`
      }
    </div>
  </main>
</body>
</html>`);
  });

  app.delete('/api/files/:id', (req: Request, res: Response) => {
    const id = req.params.id;
    if (!/^[a-f0-9-]{36}$/i.test(id)) {
      res.status(400).json({ error: 'Invalid file identifier.' });
      return;
    }
    const records = readFilesIndex();
    const record = records.find((item) => item.id === id);
    if (!record) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    const diskPath = path.join(FILES_DIR, `${id}${record.extension}`);
    if (fs.existsSync(diskPath)) {
      fs.unlinkSync(diskPath);
    }
    const next = records.filter((item) => item.id !== id);
    writeFilesIndex(next);
    res.json({ files: next });
  });

  app.post('/api/files/ask-all', async (req: Request, res: Response) => {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    if (!question) {
      res.status(400).json({ error: 'Please enter a question to search your uploaded files.' });
      return;
    }

    try {
      const records = readFilesIndex().filter((r) => isReadableForQa(r.extension));
      if (records.length === 0) {
        res.status(400).json({
          error: 'No readable PDF, TXT, Markdown, or code files are uploaded yet. Upload a file first.',
        });
        return;
      }

      const allChunks: TextChunk[] = [];
      for (const record of records.slice(0, 20)) {
        const diskPath = path.join(FILES_DIR, `${record.id}${record.extension}`);
        if (!fs.existsSync(diskPath)) continue;
        const { text } = await extractTextFromUploadedFile(diskPath, record.extension);
        if (text) {
          allChunks.push(...chunkTextWithOverlap(text, record.originalName));
        }
      }

      const result = answerFromChunks(question, allChunks);
      res.json({ ...result, searchedFiles: records.length });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to read uploaded files.';
      res.status(500).json({ error: `Could not analyze files: ${message}` });
    }
  });

  app.post('/api/files/:id/ask', async (req: Request, res: Response) => {
    const id = req.params.id;
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';

    if (!/^[a-f0-9-]{36}$/i.test(id)) {
      res.status(400).json({ error: 'Invalid file identifier.' });
      return;
    }
    if (!question) {
      res.status(400).json({ error: 'Please enter a question about this file.' });
      return;
    }

    const record = readFilesIndex().find((item) => item.id === id);
    if (!record) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    if (!isReadableForQa(record.extension)) {
      res.status(400).json({
        error: `Automatic Q&A supports PDF, TXT, MD, Java, SQL, JSON, CSV, HTML, CSS, JS, TS, and XML files. "${record.extension}" files can still be downloaded and shared.`,
      });
      return;
    }

    const diskPath = path.join(FILES_DIR, `${id}${record.extension}`);
    if (!fs.existsSync(diskPath)) {
      res.status(404).json({ error: 'File missing on server.' });
      return;
    }

    try {
      const { text } = await extractTextFromUploadedFile(diskPath, record.extension);
      const chunks = chunkTextWithOverlap(text, record.originalName);
      const result = answerFromChunks(question, chunks);
      res.json({ ...result, file: record });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to extract text from file.';
      res.status(500).json({ error: `Could not read ${record.originalName}: ${message}` });
    }
  });

  app.post('/api/assistant', (req: Request, res: Response) => {
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const mode = (typeof req.body?.mode === 'string' ? req.body.mode : 'ask') as AssistantMode;
    const topicTitle = typeof req.body?.topicTitle === 'string' ? req.body.topicTitle : undefined;

    if (!prompt) {
      res.status(400).json({ error: 'Please enter a question for the Study Assistant.' });
      return;
    }
    if (prompt.length > 2500) {
      res.status(400).json({ error: 'Please keep your question under 2,500 characters.' });
      return;
    }

    const answer = answerWithLocalRag(prompt, mode, topicTitle);
    res.json({ answer, freeMode: true, tokensUsed: 0 });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LLM & RAG Notes server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
