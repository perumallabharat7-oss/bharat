import { ALL_TOPICS } from '../data/curriculum.ts';
import { PRACTICAL_EXAMPLES } from '../data/practicalExamples.ts';
import { QUIZ_QUESTIONS } from '../data/quizzes.ts';
import type { AssistantMode, LearningTopic } from '../types/learning.ts';

const STOP_WORDS = new Set([
  'the', 'is', 'a', 'an', 'of', 'to', 'in', 'for', 'on', 'with', 'and', 'or', 'are', 'was',
  'were', 'be', 'been', 'it', 'that', 'this', 'how', 'what', 'why', 'when', 'where', 'who',
  'can', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'about', 'me', 'my', 'i',
  'you', 'your', 'give', 'explain', 'tell', 'show', 'please', 'simple', 'simply', 'like',
  'topic', 'notes', 'example', 'examples', 'difference', 'between',
]);

const SYNONYMS: Record<string, string[]> = {
  hallucination: ['hallucinations', 'fake', 'fabricate', 'wrong', 'mistake', 'limitations', 'rag'],
  hallucinations: ['hallucination', 'limitations', 'rag'],
  chunk: ['chunking', 'split', 'splitting', 'overlap'],
  chunking: ['chunk', 'overlap', 'splitting'],
  attention: ['transformer', 'query', 'key', 'value', 'softmax', 'self-attention'],
  token: ['tokens', 'tokenization', 'bpe', 'subword', 'wordpiece'],
  tokens: ['token', 'tokenization', 'bpe', 'subword'],
  vector: ['vectors', 'embedding', 'embeddings', 'cosine', 'similarity', 'hnsw', 'database'],
  embedding: ['embeddings', 'vector', 'semantic', 'cosine'],
  rag: ['retrieval', 'augmented', 'generation', 'chunking', 'vector', 'hybrid', 'reranking'],
  finetuning: ['fine-tuning', 'lora', 'qlora', 'peft', 'sft', 'rlhf'],
  fine: ['fine-tuning', 'lora', 'peft'],
  prompt: ['prompting', 'few-shot', 'zero-shot', 'chain-of-thought'],
  java: ['spring', 'springboot', 'maven', 'mysql', 'controller', 'service'],
  spring: ['springboot', 'java', 'rest', 'jpa', 'maven'],
  mysql: ['database', 'schema', 'sql', 'tables', 'bookmark', 'progress'],
  rerank: ['reranking', 'cross-encoder', 'bi-encoder'],
  hybrid: ['bm25', 'rrf', 'keyword', 'semantic'],
  cosine: ['similarity', 'angle', 'dot', 'euclidean'],
  eval: ['evaluation', 'faithfulness', 'recall', 'precision', 'triad'],
  pdf: ['document', 'loading', 'parsing', 'pdfbox'],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function expandTerms(terms: string[]): string[] {
  const expanded = new Set<string>(terms);
  for (const t of terms) {
    const syns = SYNONYMS[t];
    if (syns) {
      for (const s of syns) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

function scoreTopic(topic: LearningTopic, queryTerms: string[], currentTopicTitle?: string): number {
  let score = 0;

  const titleLower = topic.title.toLowerCase();
  const haystack = [
    topic.title,
    topic.subtitle,
    topic.summary,
    topic.analogy,
    topic.takeaways.join(' '),
    topic.sections.map((s) => `${s.heading} ${s.body} ${(s.bullets ?? []).join(' ')}`).join(' '),
    topic.examQuestion.prompt,
    topic.examQuestion.answer,
  ]
    .join(' ')
    .toLowerCase();

  for (const term of queryTerms) {
    if (titleLower.includes(term)) score += 6;
    if (topic.subtitle.toLowerCase().includes(term)) score += 3;
    const regex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g');
    const hits = haystack.match(regex);
    if (hits) score += Math.min(8, hits.length);
  }

  if (currentTopicTitle && topic.title.toLowerCase() === currentTopicTitle.toLowerCase()) {
    score += 4;
  }

  return score;
}

function pickTopTopics(prompt: string, currentTopicTitle?: string, limit = 2): LearningTopic[] {
  const rawTerms = tokenize(prompt);
  const terms = expandTerms(rawTerms);

  const scored = ALL_TOPICS.map((topic) => ({
    topic,
    score: scoreTopic(topic, terms, currentTopicTitle),
  }))
    .sort((a, b) => b.score - a.score);

  const matched = scored.filter((item) => item.score > 0).slice(0, limit).map((i) => i.topic);
  if (matched.length > 0) return matched;

  if (currentTopicTitle) {
    const exact = ALL_TOPICS.find((t) => t.title.toLowerCase() === currentTopicTitle.toLowerCase());
    if (exact) return [exact];
  }

  return [ALL_TOPICS[0], ALL_TOPICS.find((t) => t.id === 'rag-01-intro') ?? ALL_TOPICS[1]];
}

export function answerWithLocalRag(
  prompt: string,
  mode: AssistantMode,
  topicTitle?: string
): string {
  const lower = prompt.toLowerCase();
  const topTopics = pickTopTopics(prompt, topicTitle, 3);
  const primary = topTopics[0];
  const secondary = topTopics[1];

  // Special handling for study plan questions
  if (lower.includes('study plan') || lower.includes('roadmap') || lower.includes('schedule')) {
    return [
      '### 5-Step LLM & RAG Exam Study Plan',
      '1. **Foundations (LLM Lessons 01–04):** Learn what LLMs are, their history, and the Transformer block.',
      '2. **Core Mechanics (LLM Lessons 05–08):** Practice the interactive Tokenizer lab, Embeddings, Self-Attention heatmap, and Prompt Engineering.',
      '3. **Training & Serving (LLM Lessons 09–14):** Compare Fine-Tuning (LoRA) vs. RAG, Pre-Training, Inference (KV cache), and limitations like hallucinations.',
      '4. **RAG Engineering (RAG Lessons 01–12):** Master document loading, chunking overlap, vector databases, cosine similarity, and grounded citation prompts.',
      '5. **Advanced & Practice (RAG Lessons 13–18 + Quiz):** Review Hybrid Search (BM25 + RRF), Reranking, Evaluation Triad, then take the 24-question Quiz.',
      '',
      'Sources: Full Curriculum Index (32 free built-in lessons · 0 API tokens used).',
    ].join('\n');
  }

  if (mode === 'simplify') {
    const lines = [
      `### ${primary.title} — Simple Explanation`,
      `**Everyday Analogy:** ${primary.analogy}`,
      '',
      `**In Plain Language:** ${primary.summary}`,
      '',
      '### 3 Key Points to Remember',
      ...primary.takeaways.slice(0, 3).map((t) => `- ${t}`),
    ];
    if (primary.keyFormula) {
      lines.push('', `**Formula (${primary.keyFormula.label}):** \`${primary.keyFormula.expression}\` — ${primary.keyFormula.note}`);
    }
    lines.push('', `**Source:** [S1] ${primary.moduleId.toUpperCase()} Lesson ${String(primary.order).padStart(2, '0')} · ${primary.title}`);
    return lines.join('\n');
  }

  if (mode === 'summarize') {
    const lines = [
      `### Revision Summary: ${primary.title}`,
      primary.summary,
      '',
      '### Bullet Notes',
      ...primary.sections.flatMap((s) => s.bullets ?? []).slice(0, 5).map((b) => `- ${b}`),
      '',
      '### Exam Takeaways',
      ...primary.takeaways.map((t) => `- ${t}`),
    ];
    if (secondary) {
      lines.push('', `**Related Topic [S2]:** ${secondary.title} — ${secondary.summary}`);
    }
    lines.push('', `**Quick Memory Tip:** ${primary.analogy}`);
    return lines.join('\n');
  }

  if (mode === 'interview') {
    const relatedQuiz = QUIZ_QUESTIONS.filter((q) => {
      if (lower.includes('spring') || lower.includes('java') || lower.includes('mysql')) return q.track === 'springboot';
      return q.track === primary.moduleId;
    }).slice(0, 3);

    const lines = [
      `### Interview & Exam Questions (${primary.moduleId.toUpperCase()})`,
      `1. **${primary.examQuestion.prompt}**\n   - *Answer:* ${primary.examQuestion.answer}`,
    ];
    let n = 2;
    for (const q of relatedQuiz) {
      lines.push(
        `${n}. **${q.question}**\n   - *Answer:* ${q.options[q.correctIndex]}. ${q.explanation}`
      );
      n += 1;
    }
    if (secondary && n <= 5) {
      lines.push(
        `${n}. **${secondary.examQuestion.prompt}**\n   - *Answer:* ${secondary.examQuestion.answer}`
      );
    }
    lines.push('', `**Sources:** [S1] ${primary.title}${secondary ? ` · [S2] ${secondary.title}` : ''} (Built-in Question Bank)`);
    return lines.join('\n');
  }

  if (mode === 'java-code') {
    const terms = expandTerms(tokenize(prompt));
    const scoredExamples = PRACTICAL_EXAMPLES.map((ex) => {
      const text = `${ex.title} ${ex.description} ${ex.category} ${ex.filename}`.toLowerCase();
      let s = 0;
      for (const term of terms) {
        if (text.includes(term)) s += 3;
      }
      if (ex.language === 'java') s += 1;
      return { ex, s };
    }).sort((a, b) => b.s - a.s);

    const best = scoredExamples[0]?.ex ?? PRACTICAL_EXAMPLES[0];
    const lines = [
      `### ${best.title}`,
      best.description,
      '',
      '```' + best.language,
      best.code,
      '```',
    ];
    if (best.expectedOutput) {
      lines.push('', '### Expected Output', '```text', best.expectedOutput, '```');
    }
    lines.push('', `**Source:** Practical Examples · \`${best.filename}\``);
    return lines.join('\n');
  }

  if (mode === 'doubt') {
    const firstSection = primary.sections[0];
    const callout = primary.sections.find((s) => s.callout)?.callout;
    const lines = [
      `### Clearing Up Your Doubt — ${primary.title}`,
      primary.summary,
      '',
      `**Step-by-step:** ${firstSection.body}`,
    ];
    if (callout) {
      lines.push('', `**${callout.title}:** ${callout.text}`);
    } else {
      lines.push('', `**Analogy:** ${primary.analogy}`);
    }
    lines.push(
      '',
      `### Quick Self-Check`,
      `${primary.examQuestion.prompt}`,
      '',
      `**Source:** [S1] ${primary.moduleId.toUpperCase()} Lesson ${String(primary.order).padStart(2, '0')} · ${primary.title}`
    );
    return lines.join('\n');
  }

  // Default 'ask' mode — Local RAG synthesis from top matching lessons
  const lines = [
    `### ${primary.title}`,
    primary.summary,
    '',
    `**Analogy:** ${primary.analogy}`,
  ];

  if (primary.keyFormula) {
    lines.push(
      '',
      `**${primary.keyFormula.label}:** \`${primary.keyFormula.expression}\``,
      primary.keyFormula.note
    );
  }

  const keyBullets = primary.sections.flatMap((s) => s.bullets ?? []).slice(0, 4);
  if (keyBullets.length > 0) {
    lines.push('', '### Key Details', ...keyBullets.map((b) => `- ${b}`));
  }

  if (secondary && secondary.id !== primary.id) {
    lines.push(
      '',
      `### Also Relevant: [S2] ${secondary.title}`,
      secondary.summary
    );
  }

  const inlineCode = primary.sections.find((s) => s.code)?.code;
  if (inlineCode) {
    lines.push('', `### Code Reference (${inlineCode.label})`, '```' + inlineCode.language, inlineCode.snippet, '```');
  }

  lines.push(
    '',
    `**Sources:** [S1] ${primary.moduleId.toUpperCase()} Lesson ${String(primary.order).padStart(2, '0')} · ${primary.title}${
      secondary && secondary.id !== primary.id
        ? ` | [S2] ${secondary.moduleId.toUpperCase()} Lesson ${String(secondary.order).padStart(2, '0')} · ${secondary.title}`
        : ''
    }`
  );
  return lines.join('\n');
}
