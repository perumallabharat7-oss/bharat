import fs from 'fs';
import { extractText } from 'unpdf';

export interface FileCitation {
  tag: string;
  filename: string;
  chunkIndex: number;
  score: number;
  excerpt: string;
}

export interface FileQaResult {
  answer: string;
  citations: FileCitation[];
  totalChunks: number;
  charCount: number;
  extracted: boolean;
  tokensUsed: 0;
  freeMode: true;
}

const READABLE_TEXT_EXTS = new Set([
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

const STOP_WORDS = new Set([
  'the', 'is', 'a', 'an', 'of', 'to', 'in', 'for', 'on', 'with', 'and', 'or', 'are', 'was',
  'were', 'be', 'been', 'it', 'that', 'this', 'how', 'what', 'why', 'when', 'where', 'who',
  'which', 'can', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'about', 'me',
  'my', 'i', 'you', 'your', 'give', 'tell', 'show', 'please', 'from', 'into', 'file', 'pdf',
  'document', 'upload', 'uploaded', 'answer', 'explain', 'find', 'inside', 'page', 'text',
  'there', 'have', 'has', 'had', 'not', 'but', 'all', 'also', 'more', 'some', 'such', 'than',
  'then', 'them', 'they', 'their', 'its', 'very', 'just', 'like', 'one', 'two',
]);

function stemSimple(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith('ing') && word.length > 5) return word.slice(0, -3);
  if (word.endsWith('ies') && word.length > 4) return word.slice(0, -3) + 'y';
  if (word.endsWith('ed') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('es') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && word.length > 3 && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s_]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
    .map(stemSimple);
}

export function isReadableForQa(ext: string): boolean {
  return ext === '.pdf' || READABLE_TEXT_EXTS.has(ext.toLowerCase());
}

export async function extractTextFromUploadedFile(
  diskPath: string,
  ext: string
): Promise<{ text: string; supported: boolean }> {
  const lower = ext.toLowerCase();
  if (lower === '.pdf') {
    const rawBuffer = fs.readFileSync(diskPath);
    const uint8 = new Uint8Array(rawBuffer);
    const result = await extractText(uint8, { mergePages: true });
    const text = Array.isArray(result.text) ? result.text.join('\n\n') : String(result.text || '');
    return { text: text.replace(/\u0000/g, ' ').trim(), supported: true };
  }

  if (READABLE_TEXT_EXTS.has(lower)) {
    const text = fs.readFileSync(diskPath, 'utf-8').replace(/\u0000/g, ' ').trim();
    return { text, supported: true };
  }

  return { text: '', supported: false };
}

export interface TextChunk {
  filename: string;
  chunkIndex: number;
  text: string;
}

export function chunkTextWithOverlap(
  text: string,
  filename: string,
  chunkSize = 540,
  overlap = 100
): TextChunk[] {
  const normalized = text.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
  if (!normalized) return [];

  const chunks: TextChunk[] = [];
  let start = 0;
  let idx = 1;

  while (start < normalized.length && idx <= 250) {
    let end = Math.min(normalized.length, start + chunkSize);

    // Snap softly to a sentence or newline boundary when close
    if (end < normalized.length) {
      const slice = normalized.slice(start, end);
      const lastBreak = Math.max(
        slice.lastIndexOf('\n\n'),
        slice.lastIndexOf('. '),
        slice.lastIndexOf('\n')
      );
      if (lastBreak > chunkSize * 0.55) {
        end = start + lastBreak + 1;
      }
    }

    const piece = normalized.slice(start, end).trim();
    if (piece.length > 0) {
      chunks.push({ filename, chunkIndex: idx, text: piece });
      idx += 1;
    }

    if (end >= normalized.length) break;
    start = Math.max(start + 1, end - overlap);
  }

  return chunks;
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 16);
}

function scoreText(rawText: string, queryTerms: string[], rawQueryLower: string): number {
  const lower = rawText.toLowerCase();
  const tokens = tokenize(rawText);
  if (tokens.length === 0) return 0;

  let score = 0;

  // Exact phrase bonus
  if (rawQueryLower.length >= 4 && lower.includes(rawQueryLower)) {
    score += 10;
  }

  // Term frequency scoring (BM25-inspired saturation)
  const counts = new Map<string, number>();
  for (const t of tokens) {
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }

  let matchedUnique = 0;
  for (const qt of queryTerms) {
    const tf = counts.get(qt) ?? 0;
    if (tf > 0) {
      matchedUnique += 1;
      score += (tf * 2.5) / (tf + 1.2);
    } else if (lower.includes(qt) && qt.length >= 4) {
      matchedUnique += 0.6;
      score += 0.9;
    }
  }

  // Coverage bonus when multiple query terms co-occur in the same chunk
  if (queryTerms.length > 1) {
    score += (matchedUnique / queryTerms.length) * 3.5;
  }

  return Number(score.toFixed(3));
}

export function answerFromChunks(question: string, chunks: TextChunk[]): FileQaResult {
  const cleanQuestion = question.trim();
  const totalChunks = chunks.length;
  const charCount = chunks.reduce((sum, c) => sum + c.text.length, 0);

  if (totalChunks === 0) {
    return {
      answer:
        'No selectable text could be read from this file. If it is a scanned image PDF or a binary Office file (DOC/PPT), try uploading a text-based PDF, TXT, Markdown, or code file.',
      citations: [],
      totalChunks: 0,
      charCount: 0,
      extracted: false,
      tokensUsed: 0,
      freeMode: true,
    };
  }

  const lowerQ = cleanQuestion.toLowerCase();
  const isSummaryRequest =
    /\b(summar|overview|about|main point|key point|highlights|tl;dr|gist|notes)\b/i.test(lowerQ);
  const isDefinitionsRequest = /\b(defin|meaning|term|glossary|important|concept)\b/i.test(lowerQ);
  const isQuestionsRequest = /\b(exam|quiz|question|interview|viva|test)\b/i.test(lowerQ);

  // Summary / overview mode
  if (isSummaryRequest) {
    const picked = chunks.slice(0, Math.min(3, chunks.length));
    const sampleSentences: string[] = [];
    for (const c of picked) {
      for (const s of splitSentences(c.text)) {
        if (sampleSentences.length < 5 && !sampleSentences.includes(s)) {
          sampleSentences.push(s.length > 220 ? s.slice(0, 217) + '...' : s);
        }
      }
    }
    const citations: FileCitation[] = picked.map((c, idx) => ({
      tag: `S${idx + 1}`,
      filename: c.filename,
      chunkIndex: c.chunkIndex,
      score: 1,
      excerpt: c.text.slice(0, 320) + (c.text.length > 320 ? '...' : ''),
    }));

    const bulletList =
      sampleSentences.length > 0
        ? sampleSentences.map((s) => `- ${s}`).join('\n')
        : `- ${picked[0].text.slice(0, 240)}`;

    const answer = [
      `### Summary from Uploaded File`,
      bulletList,
      '',
      `**Sources:** ${citations.map((c) => `[${c.tag}] ${c.filename} (Chunk ${c.chunkIndex})`).join(' · ')}`,
    ].join('\n');

    return {
      answer,
      citations,
      totalChunks,
      charCount,
      extracted: true,
      tokensUsed: 0,
      freeMode: true,
    };
  }

  // Definitions extraction mode
  if (isDefinitionsRequest && tokenize(cleanQuestion).length <= 2) {
    const allSentences = chunks.flatMap((c) =>
      splitSentences(c.text).map((s) => ({ sentence: s, chunk: c }))
    );
    const defHits = allSentences
      .filter((item) => /\b(is a|is an|are |refers to|means |defined as|:)\b/i.test(item.sentence))
      .slice(0, 5);

    if (defHits.length > 0) {
      const seenChunks = new Map<string, FileCitation>();
      const bullets = defHits.map((hit) => {
        const key = `${hit.chunk.filename}-${hit.chunk.chunkIndex}`;
        if (!seenChunks.has(key)) {
          seenChunks.set(key, {
            tag: `S${seenChunks.size + 1}`,
            filename: hit.chunk.filename,
            chunkIndex: hit.chunk.chunkIndex,
            score: 1,
            excerpt: hit.chunk.text.slice(0, 320) + (hit.chunk.text.length > 320 ? '...' : ''),
          });
        }
        const tag = seenChunks.get(key)!.tag;
        return `- ${hit.sentence.slice(0, 220)} [${tag}]`;
      });
      const citations = Array.from(seenChunks.values());
      return {
        answer: ['### Key Definitions & Statements Found', ...bullets].join('\n'),
        citations,
        totalChunks,
        charCount,
        extracted: true,
        tokensUsed: 0,
        freeMode: true,
      };
    }
  }

  // Practice questions mode from file content
  if (isQuestionsRequest && tokenize(cleanQuestion).length <= 3) {
    const picked = chunks.slice(0, Math.min(3, chunks.length));
    const lines = ['### Study Questions Generated from Your File'];
    const citations: FileCitation[] = [];
    picked.forEach((c, idx) => {
      const s = splitSentences(c.text)[0] ?? c.text.slice(0, 140);
      const tag = `S${idx + 1}`;
      lines.push(
        `${idx + 1}. **Explain the key idea described in Chunk ${c.chunkIndex} of ${c.filename}.**\n   - *Reference [${tag}]:* ${s.slice(0, 190)}`
      );
      citations.push({
        tag,
        filename: c.filename,
        chunkIndex: c.chunkIndex,
        score: 1,
        excerpt: c.text.slice(0, 320) + (c.text.length > 320 ? '...' : ''),
      });
    });
    return {
      answer: lines.join('\n'),
      citations,
      totalChunks,
      charCount,
      extracted: true,
      tokensUsed: 0,
      freeMode: true,
    };
  }

  // Standard RAG Retrieval & Extractive Grounded Answer
  const queryTerms = tokenize(cleanQuestion);
  const rawQueryLower = cleanQuestion.toLowerCase();

  const ranked = chunks
    .map((chunk) => ({
      chunk,
      score: scoreText(chunk.text, queryTerms, rawQueryLower),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (ranked.length === 0) {
    const preview = chunks[0].text.slice(0, 180).replace(/\n/g, ' ');
    return {
      answer: [
        `I could not find matching text for **"${cleanQuestion}"** in this file.`,
        '',
        'Try using specific keywords from your notes, or ask **"Summarize this file"** / **"Key definitions"**.',
        '',
        `Sample from start of file: *“${preview}${chunks[0].text.length > 180 ? '...' : ''}”*`,
      ].join('\n'),
      citations: [],
      totalChunks,
      charCount,
      extracted: true,
      tokensUsed: 0,
      freeMode: true,
    };
  }

  const citations: FileCitation[] = ranked.map((r, idx) => ({
    tag: `S${idx + 1}`,
    filename: r.chunk.filename,
    chunkIndex: r.chunk.chunkIndex,
    score: r.score,
    excerpt: r.chunk.text.slice(0, 360) + (r.chunk.text.length > 360 ? '...' : ''),
  }));

  // Pick the highest-scoring sentences directly from the retrieved chunks
  const sentenceCandidates: { text: string; score: number; tag: string }[] = [];
  ranked.forEach((r, idx) => {
    const tag = `S${idx + 1}`;
    for (const s of splitSentences(r.chunk.text)) {
      const sScore = scoreText(s, queryTerms, rawQueryLower);
      if (sScore > 0) {
        sentenceCandidates.push({ text: s, score: sScore, tag });
      }
    }
  });
  sentenceCandidates.sort((a, b) => b.score - a.score);

  const uniqueBest: { text: string; tag: string }[] = [];
  for (const cand of sentenceCandidates) {
    if (uniqueBest.length >= 4) break;
    if (!uniqueBest.some((u) => u.text === cand.text)) {
      uniqueBest.push({
        text: cand.text.length > 260 ? cand.text.slice(0, 257) + '...' : cand.text,
        tag: cand.tag,
      });
    }
  }

  const answerLines: string[] = ['### Answer from Your Uploaded File'];
  if (uniqueBest.length > 0) {
    answerLines.push(uniqueBest[0].text + ` **[${uniqueBest[0].tag}]**`);
    if (uniqueBest.length > 1) {
      answerLines.push('', '### Supporting Points');
      for (const item of uniqueBest.slice(1)) {
        answerLines.push(`- ${item.text} [${item.tag}]`);
      }
    }
  } else {
    answerLines.push(`${ranked[0].chunk.text.slice(0, 320)} **[S1]**`);
  }

  answerLines.push(
    '',
    `**Sources:** ${citations.map((c) => `[${c.tag}] ${c.filename} (Chunk ${c.chunkIndex})`).join(' · ')}`
  );

  return {
    answer: answerLines.join('\n'),
    citations,
    totalChunks,
    charCount,
    extracted: true,
    tokensUsed: 0,
    freeMode: true,
  };
}
