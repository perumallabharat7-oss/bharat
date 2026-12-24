import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DiagramKind } from '../types/learning';

interface InteractiveDiagramProps {
  kind: DiagramKind;
}

const TOKEN_COLORS = [
  'bg-[#fff4e6] border-[#f5c78e] text-[#9e4c00]',
  'bg-[#f5f3f0] border-[#dcd5cc] text-[#292929]',
  'bg-[#ffecd6] border-[#f2b56b] text-[#7c3b00]',
  'bg-[#fafafa] border-[#e0dbd4] text-[#404040]',
];

function pseudoSubwordSplit(input: string): string[] {
  const words = input.match(/\s+|\w+|[^\w\s]/g) || [];
  const tokens: string[] = [];
  for (const w of words) {
    if (/^\s+$/.test(w)) continue;
    if (w.length <= 5) {
      tokens.push(w);
    } else if (/^[a-zA-Z]+$/.test(w)) {
      const prefixes = ['trans', 'embed', 'token', 'retri', 'augm', 'gener', 'un', 're', 'pre', 'inter', 'sub'];
      const match = prefixes.find((p) => w.toLowerCase().startsWith(p) && w.length > p.length + 2);
      if (match) {
        tokens.push(w.slice(0, match.length), w.slice(match.length));
      } else {
        const mid = Math.ceil(w.length * 0.55);
        tokens.push(w.slice(0, mid), w.slice(mid));
      }
    } else {
      tokens.push(w);
    }
  }
  return tokens;
}

function TokenizerLab() {
  const [text, setText] = useState(
    'Retrieval-Augmented Generation grounds Large Language Models with verifiable notes.'
  );
  const tokens = useMemo(() => pseudoSubwordSplit(text), [text]);
  const estWords = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="tokenizer-input" className="block text-xs font-medium text-[#5c5c5c] mb-1.5">
          Type or edit any sentence to inspect subword tokenization
        </label>
        <input
          id="tokenizer-input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#dfd8cf] bg-white text-[#292929] focus:outline-none focus:ring-2 focus:ring-[#ff8c00]/30 focus:border-[#ff8c00]"
        />
      </div>
      <div className="flex flex-wrap gap-1.5 p-4 rounded-xl bg-white border border-[#ece7e1] min-h-[76px]">
        {tokens.length === 0 ? (
          <span className="text-sm text-[#737373]">Enter text above to see tokens.</span>
        ) : (
          tokens.map((tok, i) => (
            <span
              key={`${tok}-${i}`}
              className={`px-2 py-1 rounded-md border font-mono text-xs ${TOKEN_COLORS[i % TOKEN_COLORS.length]}`}
            >
              {tok}
            </span>
          ))
        )}
      </div>
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#5c5c5c] font-mono tabular-nums">
        <span>Characters: {text.length}</span>
        <span aria-hidden="true">·</span>
        <span>Words: {estWords}</span>
        <span aria-hidden="true">·</span>
        <span className="text-[#c45f00] font-semibold">Approx. Tokens: {tokens.length}</span>
        <span aria-hidden="true">·</span>
        <span>Ratio: {tokens.length > 0 ? (text.length / tokens.length).toFixed(1) : '0.0'} chars/token</span>
      </div>
    </div>
  );
}

function AttentionHeatmap() {
  const words = ['The', 'student', 'read', 'the', 'notes', 'and', 'understood', 'them'];
  const matrix = [
    [0.65, 0.25, 0.03, 0.02, 0.02, 0.01, 0.01, 0.01],
    [0.08, 0.42, 0.26, 0.02, 0.10, 0.02, 0.08, 0.02],
    [0.04, 0.34, 0.20, 0.04, 0.28, 0.02, 0.06, 0.02],
    [0.06, 0.04, 0.08, 0.38, 0.36, 0.02, 0.04, 0.02],
    [0.02, 0.14, 0.24, 0.12, 0.36, 0.02, 0.06, 0.04],
    [0.02, 0.08, 0.26, 0.02, 0.14, 0.20, 0.24, 0.04],
    [0.02, 0.30, 0.18, 0.02, 0.22, 0.04, 0.16, 0.06],
    [0.02, 0.06, 0.05, 0.04, 0.56, 0.03, 0.16, 0.08],
  ];
  const [selectedRow, setSelectedRow] = useState(7);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-[#5c5c5c] mr-1">Focus token:</span>
        {words.map((w, idx) => (
          <button
            key={`${w}-${idx}`}
            type="button"
            onClick={() => setSelectedRow(idx)}
            className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedRow === idx
                ? 'bg-[#ff8c00] text-white font-semibold'
                : 'bg-white border border-[#ece7e1] text-[#292929] hover:border-[#ff8c00]'
            }`}
          >
            {w}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
        {words.map((target, colIdx) => {
          const score = matrix[selectedRow][colIdx];
          const opacity = Math.min(1, 0.12 + score * 1.4);
          return (
            <div
              key={`${target}-${colIdx}`}
              className="rounded-lg p-3 text-center border border-[#ece7e1]"
              style={{ backgroundColor: `rgba(255, 140, 0, ${opacity.toFixed(2)})` }}
            >
              <div className={`text-xs font-mono font-medium ${score > 0.32 ? 'text-white' : 'text-[#292929]'}`}>
                {target}
              </div>
              <div className={`text-sm font-mono tabular-nums font-semibold mt-1 ${score > 0.32 ? 'text-white' : 'text-[#5c5c5c]'}`}>
                {(score * 100).toFixed(0)}%
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-[#5c5c5c]">
        Notice how selecting <strong className="text-[#292929]">“them”</strong> directs 56% of its attention weight back to{' '}
        <strong className="text-[#292929]">“notes”</strong>—resolving the pronoun across the sentence.
      </p>
    </div>
  );
}

function ChunkingLab() {
  const sample =
    'Retrieval-Augmented Generation combines external document search with a Large Language Model. During offline indexing, long textbooks are divided into smaller overlapping chunks. Each chunk is embedded into a dense vector and stored with page metadata. When a student asks a question, the retriever finds the closest chunks and feeds them into the prompt with source labels like [S1] and [S2]. This grounds every answer in verifiable course material and reduces hallucinations dramatically.';
  const [chunkSize, setChunkSize] = useState(140);
  const [overlap, setOverlap] = useState(35);

  const chunks = useMemo(() => {
    const safeOverlap = Math.min(overlap, chunkSize - 20);
    const list: { index: number; start: number; end: number; text: string }[] = [];
    let start = 0;
    let idx = 1;
    while (start < sample.length && idx <= 12) {
      const end = Math.min(sample.length, start + chunkSize);
      list.push({ index: idx, start, end, text: sample.slice(start, end) });
      if (end === sample.length) break;
      start = end - safeOverlap;
      idx += 1;
    }
    return list;
  }, [chunkSize, overlap]);

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-[#5c5c5c]">
            <span>Chunk Size</span>
            <span className="font-mono tabular-nums text-[#c45f00]">{chunkSize} chars</span>
          </div>
          <input
            type="range"
            min={80}
            max={260}
            step={10}
            value={chunkSize}
            onChange={(e) => setChunkSize(Number(e.target.value))}
            className="w-full accent-[#ff8c00]"
          />
        </label>
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-[#5c5c5c]">
            <span>Chunk Overlap</span>
            <span className="font-mono tabular-nums text-[#c45f00]">{Math.min(overlap, chunkSize - 20)} chars</span>
          </div>
          <input
            type="range"
            min={0}
            max={80}
            step={5}
            value={overlap}
            onChange={(e) => setOverlap(Number(e.target.value))}
            className="w-full accent-[#ff8c00]"
          />
        </label>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {chunks.map((chunk) => (
          <div key={chunk.index} className="rounded-lg bg-white border border-[#ece7e1] p-3">
            <div className="text-[11px] font-mono tabular-nums text-[#737373] mb-1">
              Chunk {chunk.index} · chars {chunk.start}–{chunk.end}
            </div>
            <p className="text-xs leading-relaxed text-[#292929]">{chunk.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function CosineSimilarityLab() {
  const [angleDeg, setAngleDeg] = useState(25);
  const rad = (angleDeg * Math.PI) / 180;
  const cosine = Math.cos(rad);
  const vecBX = 80 + Math.cos(rad) * 85;
  const vecBY = 120 - Math.sin(rad) * 85;

  const interpretation =
    cosine > 0.85
      ? 'Very similar meaning (strong RAG match)'
      : cosine > 0.4
      ? 'Moderately related topic'
      : cosine > -0.2
      ? 'Nearly unrelated (orthogonal)'
      : 'Opposite semantic direction';

  return (
    <div className="grid md:grid-cols-[1fr_240px] gap-6 items-center">
      <div className="space-y-4">
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-[#5c5c5c]">
            <span>Angle θ between Query Vector (A) and Chunk Vector (B)</span>
            <span className="font-mono tabular-nums text-[#c45f00]">{angleDeg}°</span>
          </div>
          <input
            type="range"
            min={0}
            max={180}
            value={angleDeg}
            onChange={(e) => setAngleDeg(Number(e.target.value))}
            className="w-full accent-[#ff8c00]"
          />
        </label>
        <div className="rounded-xl bg-white border border-[#ece7e1] p-4 space-y-1">
          <div className="text-xs text-[#737373]">Computed Cosine Similarity</div>
          <div className="text-3xl font-mono font-semibold tabular-nums text-[#292929]">
            cos({angleDeg}°) = <span className="text-[#e87500]">{cosine.toFixed(3)}</span>
          </div>
          <div className="text-sm text-[#5c5c5c]">{interpretation}</div>
        </div>
      </div>
      <div className="rounded-xl bg-white border border-[#ece7e1] p-3 flex items-center justify-center">
        <svg viewBox="0 0 210 155" className="w-full max-w-[220px]" role="img" aria-label="Cosine similarity vector angle diagram">
          <line x1="20" y1="120" x2="195" y2="120" stroke="#e5dfd7" strokeWidth="1" />
          <line x1="80" y1="20" x2="80" y2="145" stroke="#e5dfd7" strokeWidth="1" />
          {/* Vector A (fixed along +x) */}
          <line x1="80" y1="120" x2="165" y2="120" stroke="#292929" strokeWidth="2.5" strokeLinecap="round" />
          <text x="168" y="124" fontSize="11" fill="#292929" fontFamily="IBM Plex Mono">A</text>
          {/* Vector B */}
          <line x1="80" y1="120" x2={vecBX} y2={vecBY} stroke="#ff8c00" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx={vecBX} cy={vecBY} r="3.5" fill="#ff8c00" />
          <text x={vecBX + 6} y={vecBY - 4} fontSize="11" fill="#e87500" fontFamily="IBM Plex Mono">B</text>
          {/* Origin */}
          <circle cx="80" cy="120" r="3" fill="#292929" />
          <text x="64" y="135" fontSize="10" fill="#737373" fontFamily="IBM Plex Mono">θ = {angleDeg}°</text>
        </svg>
      </div>
    </div>
  );
}

function FlowStages({ stages, caption }: { stages: { title: string; detail: string }[]; caption: string }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col md:flex-row items-stretch gap-2.5">
        {stages.map((stage, i) => (
          <div key={stage.title} className="flex flex-col md:flex-row items-center gap-2.5 flex-1">
            <div className="w-full h-full rounded-xl bg-white border border-[#ece7e1] p-3.5">
              <div className="text-[11px] font-mono text-[#e87500] mb-1">0{i + 1}</div>
              <div className="text-sm font-semibold text-[#292929]">{stage.title}</div>
              <div className="text-xs text-[#5c5c5c] mt-1 leading-relaxed">{stage.detail}</div>
            </div>
            {i < stages.length - 1 ? (
              <ArrowRight className="w-4 h-4 text-[#ff8c00] rotate-90 md:rotate-0 shrink-0" aria-hidden="true" />
            ) : null}
          </div>
        ))}
      </div>
      <p className="text-xs text-[#737373]">{caption}</p>
    </div>
  );
}

export function InteractiveDiagram({ kind }: InteractiveDiagramProps) {
  const titleMap: Record<DiagramKind, string> = {
    'llm-overview': 'Interactive Overview: Next-Token Prediction Flow',
    'history-timeline': 'LLM Evolution Timeline (2013–2026)',
    'transformer-architecture': 'Transformer Block Pipeline',
    'tokenizer-lab': 'Try It: Interactive Subword Tokenizer Lab',
    'embedding-space': 'Semantic Neighborhoods in Embedding Space',
    'attention-heatmap': 'Try It: Self-Attention Weight Explorer',
    'training-pipeline': 'From Raw Web Text to Aligned Assistant',
    'rag-pipeline': 'End-to-End RAG Architecture Flow',
    'chunking-lab': 'Try It: Chunk Size & Overlap Simulator',
    'cosine-similarity': 'Try It: Interactive Cosine Similarity Explorer',
    'hybrid-search': 'Hybrid Search with Reciprocal Rank Fusion (RRF)',
    'reranking-flow': 'Two-Stage Retrieval with Cross-Encoder Reranking',
    'evaluation-metrics': 'The RAG Triad Evaluation Framework',
  };

  return (
    <section className="rounded-2xl bg-[#fff4e6]/70 border border-[#f5d8b8] p-5 md:p-6 space-y-4 no-print">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-[#292929]">{titleMap[kind]}</h3>
      </div>

      {kind === 'tokenizer-lab' && <TokenizerLab />}
      {kind === 'attention-heatmap' && <AttentionHeatmap />}
      {kind === 'chunking-lab' && <ChunkingLab />}
      {kind === 'cosine-similarity' && <CosineSimilarityLab />}

      {kind === 'llm-overview' && (
        <FlowStages
          stages={[
            { title: 'Raw Prompt', detail: 'Student types a question or instruction.' },
            { title: 'Tokenization', detail: 'Text splits into integer token IDs.' },
            { title: 'Transformer Layers', detail: 'Self-attention builds deep contextual vectors.' },
            { title: 'Next-Token Sampling', detail: 'Outputs highest-relevance tokens sequentially.' },
          ]}
          caption="Every generated word loops back into the Transformer until an end-of-sequence token stops generation."
        />
      )}

      {kind === 'history-timeline' && (
        <FlowStages
          stages={[
            { title: '2013 · Word2Vec', detail: 'Dense semantic word vectors.' },
            { title: '2017 · Transformer', detail: 'Self-attention enables parallel GPU training.' },
            { title: '2018–20 · BERT & GPT-3', detail: 'Transfer learning & few-shot scaling.' },
            { title: '2022–26 · Aligned & RAG', detail: 'Chat tuning, grounding, tools & multimodality.' },
          ]}
          caption="Removing recurrence in 2017 unlocked orders-of-magnitude faster scaling."
        />
      )}

      {kind === 'transformer-architecture' && (
        <FlowStages
          stages={[
            { title: 'Embeddings + RoPE', detail: 'Vector meaning combined with word position.' },
            { title: 'Multi-Head Attention', detail: 'Tokens gather relevant context across the sequence.' },
            { title: 'Add & Normalize', detail: 'Residual skip connections stabilize deep layers.' },
            { title: 'Feed-Forward (MLP)', detail: 'Transforms each token representation independently.' },
          ]}
          caption="Modern LLMs stack dozens to over a hundred of these identical Transformer blocks."
        />
      )}

      {kind === 'embedding-space' && (
        <div className="rounded-xl bg-white border border-[#ece7e1] p-4 grid sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 rounded-lg bg-[#fff4e6]">
            <div className="font-semibold text-[#c45f00] mb-1.5">Cluster A · Backend Java</div>
            <div className="space-y-1 font-mono text-[#292929]">
              <div>Spring Boot → [0.89, 0.14]</div>
              <div>Maven pom.xml → [0.84, 0.19]</div>
              <div>JPA Entity → [0.81, 0.22]</div>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#f7f5f2]">
            <div className="font-semibold text-[#292929] mb-1.5">Cluster B · RAG Retrieval</div>
            <div className="space-y-1 font-mono text-[#292929]">
              <div>Vector DB → [0.21, 0.91]</div>
              <div>Cosine Search → [0.18, 0.87]</div>
              <div>HNSW Index → [0.24, 0.89]</div>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#fafafa] border border-[#ece7e1]">
            <div className="font-semibold text-[#5c5c5c] mb-1.5">Cluster C · Unrelated</div>
            <div className="space-y-1 font-mono text-[#5c5c5c]">
              <div>Botany Lab → [-0.72, 0.11]</div>
              <div>Pasta Recipe → [-0.65, -0.42]</div>
              <div>Classical Music → [-0.58, -0.35]</div>
            </div>
          </div>
        </div>
      )}

      {kind === 'training-pipeline' && (
        <FlowStages
          stages={[
            { title: 'Pre-Training', detail: 'Self-supervised next-token prediction on trillions of tokens.' },
            { title: 'Base Model', detail: 'Knows language and facts, completes text freely.' },
            { title: 'SFT (Instruction)', detail: 'Trained on curated Q&A and code examples.' },
            { title: 'Alignment (RLHF/DPO)', detail: 'Optimizes helpfulness, accuracy, and safety.' },
          ]}
          caption="Most developer APIs serve post-trained, instruction-aligned models ready for chat and structured outputs."
        />
      )}

      {kind === 'rag-pipeline' && (
        <FlowStages
          stages={[
            { title: 'Load & Chunk', detail: 'Parse PDFs/notes and split with 15% overlap.' },
            { title: 'Embed & Store', detail: 'Index dense vectors + metadata in a Vector DB.' },
            { title: 'Retrieve Top-K', detail: 'Embed query and fetch closest verified chunks.' },
            { title: 'Augment & Generate', detail: 'LLM answers strictly from [S1]..[Sk] citations.' },
          ]}
          caption="Indexing runs offline when notes change; Retrieval + Generation run online in under a second."
        />
      )}

      {kind === 'hybrid-search' && (
        <FlowStages
          stages={[
            { title: 'Student Query', detail: 'e.g. "How does HNSW speed up HTTP 500 log search?"' },
            { title: 'Parallel Search', detail: 'BM25 matches "HTTP 500"; Vectors match "speed up search".' },
            { title: 'RRF Rank Fusion', detail: 'Merges rankings cleanly with 1 / (60 + rank).' },
            { title: 'Top Grounded Chunks', detail: 'Passes unified high-recall results to the LLM.' },
          ]}
          caption="Hybrid search avoids missing exact codes, acronyms, or synonyms."
        />
      )}

      {kind === 'reranking-flow' && (
        <FlowStages
          stages={[
            { title: 'Fast Bi-Encoder', detail: 'Pulls top 30 candidate chunks in milliseconds.' },
            { title: 'Cross-Encoder', detail: 'Reads [Query, Chunk] together for deep relevance.' },
            { title: 'Keep Best 5', detail: 'Drops noisy chunks so prompt stays focused.' },
            { title: 'Cited Answer', detail: 'Higher accuracy with fewer input tokens.' },
          ]}
          caption="Two-stage retrieval pairs database speed with neural reading precision."
        />
      )}

      {kind === 'evaluation-metrics' && (
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { label: 'Context Recall', target: 'Retriever', detail: 'Did search actually fetch every passage needed to answer?' },
            { label: 'Faithfulness', target: 'Generator', detail: 'Is every sentence in the reply supported by retrieved sources?' },
            { label: 'Answer Relevance', target: 'End-to-End', detail: 'Does the final output directly solve the student’s question?' },
          ].map((item) => (
            <div key={item.label} className="rounded-xl bg-white border border-[#ece7e1] p-4">
              <div className="text-xs font-mono text-[#e87500] mb-1">{item.target}</div>
              <div className="text-sm font-semibold text-[#292929]">{item.label}</div>
              <p className="text-xs text-[#5c5c5c] mt-1 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
