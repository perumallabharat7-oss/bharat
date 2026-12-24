import { QuizQuestion } from '../types/learning';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // LLM Track (10)
  {
    id: 'q-llm-1',
    track: 'llm',
    question: 'What is the core training objective of most decoder-only Large Language Models?',
    options: [
      'Predicting the next token given previous tokens',
      'Sorting database records alphabetically',
      'Compressing JPEG image files without loss',
      'Matching exact regular expressions from a dictionary',
    ],
    correctIndex: 0,
    explanation:
      'Decoder-only LLMs (like GPT, Gemini, and Llama) are pre-trained with causal language modeling: predicting the probability distribution of the next token given all earlier tokens.',
  },
  {
    id: 'q-llm-2',
    track: 'llm',
    question: 'Which architectural breakthrough in 2017 enabled massive parallel training of language models?',
    options: [
      'Hidden Markov Models',
      'The Transformer with Self-Attention',
      'Single-layer Perceptrons',
      'Recurrent Neural Networks (RNNs)',
    ],
    correctIndex: 1,
    explanation:
      '“Attention Is All You Need” (2017) replaced sequential recurrence with self-attention, allowing GPUs to process all sequence tokens in parallel.',
  },
  {
    id: 'q-llm-3',
    track: 'llm',
    question: 'Why are positional encodings (such as sinusoidal or RoPE) required in a Transformer?',
    options: [
      'To encrypt user prompts during transmission',
      'To reduce vocabulary size by half',
      'Because self-attention alone does not know token order',
      'To skip the Feed-Forward Network layer',
    ],
    correctIndex: 2,
    explanation:
      'Self-attention treats tokens as a set without inherent order. Positional encodings inject position information so “dog bites man” differs from “man bites dog”.',
  },
  {
    id: 'q-llm-4',
    track: 'llm',
    question: 'In scaled dot-product attention, why do we divide Q · Kᵀ by √dₖ?',
    options: [
      'To convert words directly into English grammar',
      'To prevent large dot products from saturating softmax gradients',
      'To guarantee zero hallucinations',
      'To limit output length to 100 words',
    ],
    correctIndex: 1,
    explanation:
      'When key dimension dₖ is large, raw dot products grow in variance and push softmax into flat regions with vanishingly small gradients. Dividing by √dₖ stabilizes training.',
  },
  {
    id: 'q-llm-5',
    track: 'llm',
    question: 'What is the main benefit of subword tokenization such as Byte Pair Encoding (BPE)?',
    options: [
      'It eliminates the need for embeddings completely',
      'It balances vocabulary size while handling rare or unseen words',
      'It guarantees every sentence uses exactly 10 tokens',
      'It makes models run without matrix multiplication',
    ],
    correctIndex: 1,
    explanation:
      'Subword tokenization keeps common words as single tokens and splits rare or compound words into reusable pieces, avoiding massive vocabularies and unknown-token failures.',
  },
  {
    id: 'q-llm-6',
    track: 'llm',
    question: 'How do contextual Transformer embeddings improve on static Word2Vec embeddings?',
    options: [
      'They store exact HTML pages inside each word vector',
      'They assign one identical vector regardless of the sentence',
      'They change a word’s representation based on surrounding context',
      'They only use binary 0/1 numbers instead of floats',
    ],
    correctIndex: 2,
    explanation:
      'Contextual embeddings distinguish words like “river bank” versus “commercial bank” by conditioning the vector on neighboring tokens through self-attention.',
  },
  {
    id: 'q-llm-7',
    track: 'llm',
    question: 'Which fine-tuning technique freezes the base model and trains lightweight low-rank adapter matrices?',
    options: ['LoRA (Low-Rank Adaptation)', 'BM25', 'HNSW', 'SQL Normalization'],
    correctIndex: 0,
    explanation:
      'LoRA is a parameter-efficient fine-tuning (PEFT) method that drastically reduces GPU memory requirements by optimizing small trainable adapter matrices.',
  },
  {
    id: 'q-llm-8',
    track: 'llm',
    question: 'During LLM inference, what does the KV cache store to speed up generation?',
    options: [
      'Cached CSS stylesheets from the frontend',
      'Previously computed Key and Value attention tensors',
      'User passwords in plain text',
      'Static PDF files downloaded from the web',
    ],
    correctIndex: 1,
    explanation:
      'Caching Key and Value vectors avoids recomputing attention over the entire prompt history for every newly generated token.',
  },
  {
    id: 'q-llm-9',
    track: 'llm',
    question: 'When is few-shot prompting most helpful?',
    options: [
      'When you need to permanently modify model weights',
      'When demonstrating an exact output format or subtle classification rule',
      'When replacing a relational database schema',
      'When bypassing the tokenizer completely',
    ],
    correctIndex: 1,
    explanation:
      'Showing 2–5 clean input/output examples in the prompt steers formatting, tone, and edge-case classification without retraining weights.',
  },
  {
    id: 'q-llm-10',
    track: 'llm',
    question: 'What does an LLM “hallucination” refer to?',
    options: [
      'A GPU running out of thermal paste',
      'A confident-sounding answer that is factually fabricated or unsupported',
      'A slow network connection between browser and server',
      'A syntax error in a Maven pom.xml file',
    ],
    correctIndex: 1,
    explanation:
      'Hallucinations occur when an LLM predicts plausible language patterns that are not grounded in reality or provided source context.',
  },

  // RAG Track (10)
  {
    id: 'q-rag-1',
    track: 'rag',
    question: 'Which two pipelines make up a complete Retrieval-Augmented Generation system?',
    options: [
      'Compilation and Packaging',
      'Offline Indexing and Online Query/Generation',
      'CSS Styling and Image Compression',
      'Tokenization and Garbage Collection',
    ],
    correctIndex: 1,
    explanation:
      'Indexing prepares and stores chunk embeddings offline. At query time, the online pipeline retrieves relevant chunks, augments the prompt, and generates a cited answer.',
  },
  {
    id: 'q-rag-2',
    track: 'rag',
    question: 'In RAG, what is “non-parametric memory”?',
    options: [
      'The external searchable knowledge base / vector store',
      'The fixed floating-point weights inside the Transformer',
      'The monitor refresh rate',
      'The compiler optimization flag',
    ],
    correctIndex: 0,
    explanation:
      'External documents indexed in a vector or search database act as updatable non-parametric memory outside the model’s neural weights.',
  },
  {
    id: 'q-rag-3',
    track: 'rag',
    question: 'Why is chunk overlap commonly used when splitting long documents?',
    options: [
      'To double the cost of cloud storage intentionally',
      'To prevent sentences or ideas cut at a split boundary from losing context',
      'To eliminate the need for embeddings',
      'To make PDFs render faster in Chrome',
    ],
    correctIndex: 1,
    explanation:
      'Repeating a small overlap (around 10–20%) between neighboring chunks preserves key sentences and relationships across chunk boundaries.',
  },
  {
    id: 'q-rag-4',
    track: 'rag',
    question: 'What happens if you embed documents with Model A and embed user queries with Model B?',
    options: [
      'Retrieval accuracy doubles automatically',
      'Similarity search breaks because the vector spaces do not match',
      'Vectors automatically convert themselves to SQL tables',
      'Latency drops to zero milliseconds',
    ],
    correctIndex: 1,
    explanation:
      'Each embedding model defines its own coordinate geometry. Both indexed chunks and live user queries must use the exact same embedding model version.',
  },
  {
    id: 'q-rag-5',
    track: 'rag',
    question: 'Which cosine similarity value indicates two vectors point in the exact same direction?',
    options: ['0.0', '-1.0', '1.0', '0.5'],
    correctIndex: 2,
    explanation:
      'Cosine similarity ranges from −1.0 (opposite directions) through 0.0 (orthogonal / unrelated) to +1.0 (identical direction).',
  },
  {
    id: 'q-rag-6',
    track: 'rag',
    question: 'Why do vector databases rely on ANN indexes like HNSW?',
    options: [
      'To locate near-neighbor vectors in milliseconds without scanning every record',
      'To encrypt PDF attachments on disk',
      'To replace HTTP with FTP',
      'To generate Java bytecode at runtime',
    ],
    correctIndex: 0,
    explanation:
      'Approximate Nearest Neighbor (ANN) graphs such as HNSW dramatically outperform brute-force linear scans across large collections of high-dimensional vectors.',
  },
  {
    id: 'q-rag-7',
    track: 'rag',
    question: 'Why is Hybrid Search (Vector + BM25) often stronger than pure semantic vector search?',
    options: [
      'It ignores user questions completely',
      'It captures conceptual meaning AND exact keywords, codes, or acronyms',
      'It removes the need for an LLM',
      'It only works on 1-word documents',
    ],
    correctIndex: 1,
    explanation:
      'Semantic vectors catch synonyms and intent, while BM25 lexical search catches exact error codes, SKUs, and proper nouns.',
  },
  {
    id: 'q-rag-8',
    track: 'rag',
    question: 'How does Reciprocal Rank Fusion (RRF) combine keyword and vector search results?',
    options: [
      'By averaging raw string lengths',
      'By combining document rank positions using 1 / (k + rank)',
      'By picking only the last item in each list',
      'By sorting documents alphabetically by filename',
    ],
    correctIndex: 1,
    explanation:
      'Because BM25 and cosine scores live on different scales, RRF fuses rank positions cleanly with no fragile score calibration.',
  },
  {
    id: 'q-rag-9',
    track: 'rag',
    question: 'What is the role of a Cross-Encoder reranker in two-stage retrieval?',
    options: [
      'Splitting raw PDFs into image tiles',
      'Scoring the top candidate (query, chunk) pairs jointly for sharper final ordering',
      'Generating SQL primary keys',
      'Drawing orange gradients on the dashboard',
    ],
    correctIndex: 1,
    explanation:
      'After fast bi-encoder retrieval grabs ~20–50 candidates, a Cross-Encoder reads query and chunk together to select the highest-precision top chunks.',
  },
  {
    id: 'q-rag-10',
    track: 'rag',
    question: 'In the RAG Triad of evaluation metrics, what does “Faithfulness” measure?',
    options: [
      'How many emojis appear in the final answer',
      'Whether every claim in the answer is grounded in the retrieved context',
      'How fast the database restarts after shutdown',
      'Whether the prompt contains uppercase letters',
    ],
    correctIndex: 1,
    explanation:
      'Faithfulness (groundedness) detects hallucinations by verifying that each statement emitted by the LLM is directly supported by retrieved chunks.',
  },

  // Spring Boot & Gemini Track (4)
  {
    id: 'q-sb-1',
    track: 'springboot',
    question: 'Where should your Google Gemini API key ALWAYS be stored and used?',
    options: [
      'Hardcoded inside frontend app.js for simplicity',
      'In a server-side environment variable accessed only by backend Java/Express code',
      'Inside a public HTML meta tag',
      'Inside a GitHub README example',
    ],
    correctIndex: 1,
    explanation:
      'API keys must never be shipped to browser JavaScript. Keep keys strictly in server-side environment variables and proxy requests through backend endpoints.',
  },
  {
    id: 'q-sb-2',
    track: 'springboot',
    question: 'Which Spring Boot annotation creates a centralized JSON error handler across all REST controllers?',
    options: [
      '@RestControllerAdvice',
      '@GeneratedValue',
      '@Transient',
      '@EnableScheduling',
    ],
    correctIndex: 0,
    explanation:
      '@RestControllerAdvice combines @ControllerAdvice and @ResponseBody to catch validation and runtime exceptions cleanly in one place.',
  },
  {
    id: 'q-sb-3',
    track: 'springboot',
    question: 'Which MySQL constraint prevents a student from bookmarking the same topic twice?',
    options: [
      'UNIQUE KEY uq_bookmark_user_topic (user_id, topic_id)',
      'AUTO_INCREMENT on created_at',
      'ORDER BY title DESC',
      'DEFAULT NULL on topic_id',
    ],
    correctIndex: 0,
    explanation:
      'A composite unique constraint on (user_id, topic_id) guarantees relational integrity and prevents duplicate bookmarks at the database level.',
  },
  {
    id: 'q-sb-4',
    track: 'springboot',
    question: 'In a layered Spring Boot MVC application, which layer should handle calling the Gemini API?',
    options: [
      'The Entity class',
      'The Service layer (e.g., GeminiStudyAssistantService)',
      'The Thymeleaf HTML template',
      'The CSS stylesheet',
    ],
    correctIndex: 1,
    explanation:
      'Controllers handle HTTP validation and routing, repositories manage database access, and Services encapsulate external integrations and business logic.',
  },
];
