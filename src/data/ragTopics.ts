import { LearningTopic } from '../types/learning';

export const RAG_TOPICS: LearningTopic[] = [
  {
    id: 'rag-01-intro',
    moduleId: 'rag',
    order: 1,
    title: 'Introduction to RAG',
    subtitle: 'Connecting powerful LLMs to your own textbooks, PDFs, databases, and live knowledge.',
    readTimeMinutes: 5,
    difficulty: 'Beginner',
    summary:
      'Retrieval-Augmented Generation (RAG) pairs an external search system with an LLM so every answer is grounded in real, verifiable documents rather than memory alone.',
    analogy:
      'An LLM without RAG takes a closed-book exam. An LLM with RAG takes an open-book exam—it finds the exact textbook page first and then writes a clear answer.',
    diagram: 'rag-pipeline',
    sections: [
      {
        heading: 'Two Distinct Pipelines in Every RAG System',
        body: 'RAG splits neatly into an offline preparation phase and an online answering phase:',
        bullets: [
          'Indexing Pipeline (Offline): Load documents → Split into chunks → Generate embeddings → Store inside a vector database.',
          'Query Pipeline (Online): Embed user question → Search top-k relevant chunks → Inject chunks into prompt → LLM generates grounded answer with citations.',
        ],
      },
      {
        heading: 'Why Students and Enterprises Love RAG',
        body: 'Instead of retraining a massive model whenever a syllabus, policy, or API doc changes, you simply update the source file in your index. Answers stay fresh, auditable, and cost-effective.',
      },
    ],
    takeaways: [
      'RAG transforms an LLM into an open-book reasoning engine.',
      'Indexing runs offline when documents arrive; retrieval + generation run online per user query.',
      'Updating facts requires re-indexing only the changed document.',
    ],
    examQuestion: {
      prompt: 'What are the two main pipelines in a standard RAG system?',
      answer: 'The offline Indexing Pipeline (load, chunk, embed, store) and the online Query/Retrieval-Generation Pipeline (embed query, retrieve, augment prompt, generate).',
    },
  },
  {
    id: 'rag-02-what-is-rag',
    moduleId: 'rag',
    order: 2,
    title: 'What is Retrieval-Augmented Generation?',
    subtitle: 'Breaking down the three words: Retrieval, Augmented, and Generation.',
    readTimeMinutes: 5,
    difficulty: 'Beginner',
    summary:
      'Introduced in a 2020 research paper (Lewis et al.), RAG combines non-parametric memory (searchable external documents) with parametric memory (the neural weights of an LLM).',
    analogy:
      'Parametric memory is what a doctor remembers from medical school; non-parametric memory is the patient chart and latest journal article sitting on their desk.',
    sections: [
      {
        heading: 'Parametric vs. Non-Parametric Memory',
        body: 'This pairing solves the hardest weaknesses of pure neural language models:',
        bullets: [
          'Retrieval: Locate the most relevant snippets from an external corpus (PDFs, SQL DB, Wiki, APIs).',
          'Augmentation: Append those snippets cleanly inside the LLM prompt alongside explicit grounding rules.',
          'Generation: Produce a natural, synthesized answer that cites the exact retrieved sources.',
        ],
      },
    ],
    takeaways: [
      'RAG fuses parametric neural reasoning with non-parametric searchable knowledge.',
      'Every step is inspectable—you can debug whether a bad answer came from retrieval or generation.',
    ],
    examQuestion: {
      prompt: 'Explain the difference between parametric and non-parametric memory in RAG.',
      answer: 'Parametric memory lives inside the LLM’s trained weights, while non-parametric memory lives outside the model in an updatable external index or database.',
    },
  },
  {
    id: 'rag-03-why-rag',
    moduleId: 'rag',
    order: 3,
    title: 'Why RAG is Needed',
    subtitle: 'Solving hallucinations, stale knowledge, private data gaps, and missing citations.',
    readTimeMinutes: 5,
    difficulty: 'Beginner',
    summary:
      'Even the strongest frontier LLMs cannot know private university notes, yesterday’s company updates, or guarantee exact citations without external retrieval.',
    analogy:
      'You would not ask a librarian to quote a confidential lab manual they were never allowed to read—you hand them the page first.',
    sections: [
      {
        heading: 'Four Problems RAG Directly Solves',
        body: 'Every enterprise AI architecture starts with RAG for four practical reasons:',
        bullets: [
          'Reduced Hallucinations: The prompt instructs the LLM to answer strictly from retrieved passages or say "Not found in the notes".',
          'Freshness: New PDFs, news, or policies become answerable seconds after indexing.',
          'Private & Role-Based Access: Filter vector search by user role or tenant so students or employees only see authorized documents.',
          'Auditability & Trust: Show exact source filenames, page numbers, and snippets beside each claim.',
        ],
      },
    ],
    takeaways: [
      'RAG improves accuracy, freshness, privacy control, and source verifiability.',
      'Access control (RBAC) must be enforced during retrieval—before text ever enters the prompt.',
    ],
    examQuestion: {
      prompt: 'Why is RAG safer than baking private customer data into a fine-tuned model?',
      answer: 'Because vector store entries can be permission-filtered per user and deleted immediately, whereas fine-tuned weights can leak memorized data across users.',
    },
  },
  {
    id: 'rag-04-architecture',
    moduleId: 'rag',
    order: 4,
    title: 'RAG Architecture',
    subtitle: 'End-to-end blueprint connecting document ingestion, vector storage, backend API, and UI.',
    readTimeMinutes: 7,
    difficulty: 'Intermediate',
    summary:
      'A production RAG architecture pairs clean backend services (Ingestion Service, Retriever, Prompt Builder, LLM Client) with metadata filters, caching, and observability.',
    analogy:
      'Think of a well-run newsroom: archivists catalog articles (Ingestion), researchers pull clippings (Retriever), and editors synthesize the final story (Generator).',
    diagram: 'rag-pipeline',
    sections: [
      {
        heading: 'Core Architecture Layers in Spring Boot',
        body: 'In a Java Spring Boot microservice architecture, RAG maps cleanly to modular services:',
        bullets: [
          'DocumentIngestionService: Parses PDF/Markdown/HTML files, cleans boilerplate, and runs chunking.',
          'EmbeddingService: Calls an embedding model (e.g., gemini-embedding-2) to convert chunks and queries into float vectors.',
          'VectorStoreRepository: Inserts and queries vectors + JSON metadata (source, module, page, updatedAt).',
          'RetrievalService: Runs similarity/hybrid search and optional reranking.',
          'RagOrchestratorService: Builds the grounded system prompt, calls Gemini securely, and attaches citations.',
        ],
      },
      {
        heading: 'Handling Document Updates & Deletions',
        body: 'Always store a deterministic `document_id` and content hash on every chunk. When a PDF is updated, delete old chunks sharing that `document_id` before inserting new ones so stale answers never linger.',
      },
    ],
    takeaways: [
      'Clean separation of ingestion, embedding, retrieval, and generation makes RAG testable and replaceable.',
      'Store document IDs, page numbers, and content hashes as chunk metadata for safe re-indexing.',
    ],
    examQuestion: {
      prompt: 'What happens if you re-index an updated PDF without deleting its previous chunks?',
      answer: 'Duplicate and outdated chunks remain in the vector store, causing contradictory or stale answers during retrieval.',
    },
  },
  {
    id: 'rag-05-document-loading',
    moduleId: 'rag',
    order: 5,
    title: 'Document Loading',
    subtitle: 'Extracting clean text, tables, and structure from PDFs, HTML, DOCX, and Markdown.',
    readTimeMinutes: 6,
    difficulty: 'Beginner',
    summary:
      'RAG quality begins with clean parsing—"garbage in, garbage out." Good document loaders preserve headings, tables, page numbers, and reading order while stripping repeated noise.',
    analogy:
      'Before highlighting a textbook chapter, you want crisp printed pages—not smeared photocopies with missing margins.',
    sections: [
      {
        heading: 'Common Sources & Java Parsers',
        body: 'Different file formats need specialized extraction tools:',
        bullets: [
          'PDF Files: Apache PDFBox or Tika for text; OCR / vision models for scanned slides and complex tables.',
          'HTML / Web Pages: Jsoup to strip navbars, cookie banners, ads, and scripts while keeping semantic headings.',
          'Word / PPTX: Apache POI or Tika to preserve slide titles and bullet structure.',
          'Database / APIs: Convert SQL rows into clean readable sentences alongside structured metadata.',
        ],
      },
      {
        heading: 'Preserving Rich Metadata',
        body: 'Never discard source context during extraction. Attach `title`, `sectionHeading`, `pageNumber`, `sourceUrl`, and `lastModified` to every extracted document.',
      },
    ],
    takeaways: [
      'Clean document parsing often improves RAG accuracy more than swapping LLMs.',
      'Strip repetitive headers, footers, and HTML boilerplate before chunking.',
      'Preserve page numbers and section headings for accurate citations.',
    ],
    examQuestion: {
      prompt: 'Why should HTML navigation menus and footers be stripped before embedding web pages?',
      answer: 'They dilute semantic meaning with noisy repetitive keywords, wasting token budget and degrading similarity search accuracy.',
    },
  },
  {
    id: 'rag-06-chunking',
    moduleId: 'rag',
    order: 6,
    title: 'Document Chunking',
    subtitle: 'Balancing chunk size, overlap, and natural boundaries so ideas stay intact.',
    readTimeMinutes: 7,
    difficulty: 'Intermediate',
    summary:
      'Chunking splits long documents into focused passages small enough to retrieve precisely yet large enough to preserve full context for the LLM.',
    analogy:
      'Cutting a textbook into single words loses meaning; handing someone the entire 800-page book wastes time. Chapter subsections are just right.',
    diagram: 'chunking-lab',
    sections: [
      {
        heading: 'Popular Chunking Strategies',
        body: 'Pick the strategy matching your document structure:',
        bullets: [
          'Fixed-Size with Overlap: e.g., 500 tokens per chunk with 80–100 token overlap so sentences cut at boundaries survive in the next chunk.',
          'Recursive Character Splitting: Splits on paragraphs (`\\n\\n`), then lines (`\\n`), then sentences, then spaces.',
          'Structure / Markdown-Aware: Splits cleanly on headings (`H1`, `H2`, `H3`) and keeps tables/code blocks intact.',
          'Semantic Chunking: Measures embedding similarity between adjacent sentences and splits where the topic shifts.',
        ],
      },
      {
        heading: 'Choosing Chunk Size',
        body: 'Small chunks (150–300 tokens) improve retrieval precision for fact lookups; larger chunks (500–1,000 tokens) preserve deeper reasoning context. A practical student starting point is 400–600 tokens with 15% overlap.',
      },
    ],
    takeaways: [
      'Chunk overlap prevents important facts from being sliced awkwardly in half.',
      'Keep code blocks and Markdown tables together instead of splitting mid-row.',
      'Chunk size is a hyperparameter—benchmark it against real student test questions.',
    ],
    examQuestion: {
      prompt: 'What is the purpose of chunk overlap in fixed-size or recursive text splitting?',
      answer: 'Overlap repeats the tail of one chunk at the start of the next so ideas spanning a split boundary retain full context inside at least one chunk.',
    },
  },
  {
    id: 'rag-07-text-embeddings',
    moduleId: 'rag',
    order: 7,
    title: 'Text Embeddings',
    subtitle: 'Converting chunks and queries into matching high-dimensional vectors.',
    readTimeMinutes: 6,
    difficulty: 'Intermediate',
    summary:
      'An embedding model turns each chunk of text into a fixed-length vector (e.g., 768 or 1536 floats). Critically, indexing and querying must use the EXACT same embedding model.',
    analogy:
      'If you catalog books using English call numbers and search using Japanese call numbers, nothing matches—both sides must share the same coordinate system.',
    diagram: 'embedding-space',
    sections: [
      {
        heading: 'Key Properties of Embedding Models',
        body: 'When selecting an embedding model for RAG:',
        bullets: [
          'Dimensionality: Higher dimensions hold finer nuance but take more RAM and storage.',
          'Max Input Tokens: Ensure your chunk size stays safely below the embedding model’s token limit.',
          'Task Types: Some APIs let you specify `RETRIEVAL_DOCUMENT` when indexing and `RETRIEVAL_QUERY` when searching for stronger alignment.',
          'Consistency Rule: Never mix vectors from two different models or versions inside the same index.',
        ],
      },
    ],
    takeaways: [
      'Always use the same embedding model (and version) for both documents and user queries.',
      'Re-embed your entire corpus whenever upgrading to a new embedding model.',
    ],
    examQuestion: {
      prompt: 'What breaks if you embed documents with Model A and embed user queries with Model B?',
      answer: 'Each model places concepts in an incompatible vector coordinate space, making similarity scores meaningless and collapsing retrieval quality.',
    },
  },
  {
    id: 'rag-08-vector-databases',
    moduleId: 'rag',
    order: 8,
    title: 'Vector Databases',
    subtitle: 'Storing, indexing, and filtering millions of embeddings at millisecond speed.',
    readTimeMinutes: 7,
    difficulty: 'Intermediate',
    summary:
      'Regular SQL B-trees excel at exact equality (`WHERE id = 5`), not nearest-neighbor similarity across 1536 dimensions. Vector databases solve this using Approximate Nearest Neighbor (ANN) indexes.',
    analogy:
      'Checking every single book on every shelf takes forever; an ANN index groups similar books into smart clusters so you walk straight to the right aisle.',
    sections: [
      {
        heading: 'How Fast Vector Indexing Works',
        body: 'Scanning every vector linearly (`O(N)`) becomes slow past hundreds of thousands of chunks. ANN algorithms trade tiny recall approximations for massive speed:',
        bullets: [
          'HNSW (Hierarchical Navigable Small World): Multi-layer proximity graph—very fast and accurate, higher RAM footprint.',
          'IVF (Inverted File Index): Clusters vectors into Voronoi cells and searches only the closest clusters.',
          'Product Quantization (PQ): Compresses float vectors to cut memory usage significantly.',
        ],
      },
      {
        heading: 'Popular Vector Databases & Extensions',
        body: 'Choose based on whether you already run a relational DB:',
        bullets: [
          'pgvector (PostgreSQL): Ideal when you want SQL joins, transactions, and vector search in one database.',
          'Dedicated Stores: Qdrant, Milvus, Weaviate, Pinecone, and Chroma.',
          'MySQL 9 / Hybrid Search Engines: OpenSearch and Elasticsearch combine BM25 keywords with vector KNN.',
        ],
      },
    ],
    takeaways: [
      'Vector databases combine ANN indexes (like HNSW) with structured metadata filtering.',
      'For many college and startup apps, PostgreSQL with pgvector keeps infrastructure remarkably simple.',
    ],
    examQuestion: {
      prompt: 'Why do vector databases use Approximate Nearest Neighbor (ANN) indexes like HNSW instead of exact brute-force scans?',
      answer: 'Exact scans check every stored vector and scale linearly with corpus size; ANN graphs locate nearly identical neighbors in milliseconds even across millions of vectors.',
    },
  },
  {
    id: 'rag-09-similarity-search',
    moduleId: 'rag',
    order: 9,
    title: 'Similarity Search',
    subtitle: 'Cosine similarity, dot product, and Euclidean (L2) distance explained visually.',
    readTimeMinutes: 7,
    difficulty: 'Intermediate',
    summary:
      'Similarity metrics convert geometric proximity between a query vector and each document vector into a numeric ranking score.',
    analogy:
      'Two flashlights pointing in the exact same direction have high cosine similarity even if one beam is brighter (longer vector) than the other.',
    keyFormula: {
      label: 'Cosine Similarity',
      expression: 'cos(θ) = (A · B) / (‖A‖ · ‖B‖)',
      note: 'Ranges from −1 (opposite) to +1 (identical direction); 0 means unrelated / orthogonal.',
    },
    diagram: 'cosine-similarity',
    sections: [
      {
        heading: 'Comparing the Three Main Metrics',
        body: 'Pick the metric recommended by your embedding model:',
        bullets: [
          'Cosine Similarity: Measures the angle between vectors, ignoring magnitude. Most common for text embeddings.',
          'Dot Product (Inner Product): Fast multiplication; identical to cosine similarity when vectors are L2-normalized.',
          'Euclidean Distance (L2): Straight-line distance between vector tips; smaller distance means higher similarity.',
        ],
      },
      {
        heading: 'Java Implementation of Cosine Similarity',
        body: 'Here is a clean zero-dependency helper you can run in any Spring Boot app:',
        code: {
          language: 'java',
          label: 'CosineSimilarity.java',
          snippet: `public static double cosineSimilarity(double[] a, double[] b) {
    if (a.length != b.length || a.length == 0) {
        throw new IllegalArgumentException("Vectors must have equal non-zero length");
    }
    double dot = 0.0, normA = 0.0, normB = 0.0;
    for (int i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    return (normA == 0 || normB == 0) ? 0.0 : dot / (Math.sqrt(normA) * Math.sqrt(normB));
}`,
        },
      },
    ],
    takeaways: [
      'Cosine similarity compares semantic direction while remaining invariant to vector length.',
      'For unit-normalized embeddings, dot product gives the exact same ranking faster.',
    ],
    examQuestion: {
      prompt: 'What does a cosine similarity score of 1.0, 0.0, and -1.0 represent?',
      answer: '1.0 means vectors point in the exact same direction (maximum similarity), 0.0 means orthogonal (unrelated), and -1.0 means opposite directions.',
    },
  },
  {
    id: 'rag-10-retrieval-process',
    moduleId: 'rag',
    order: 10,
    title: 'Retrieval Process',
    subtitle: 'Top-K selection, metadata pre-filtering, score thresholds, and MMR diversity.',
    readTimeMinutes: 6,
    difficulty: 'Intermediate',
    summary:
      'Retrieval turns a student’s question into the smallest, cleanest set of supporting chunks—filtering out irrelevant noise before the LLM ever sees it.',
    analogy:
      'A good research assistant hands you 4 distinct, relevant articles—not 4 copies of the exact same paragraph plus 20 unrelated flyers.',
    sections: [
      {
        heading: 'Smart Retrieval Controls',
        body: 'Production retrievers go beyond naive top-k lookup:',
        bullets: [
          'Top-K: Start with k = 4 to 8 chunks; too high wastes tokens and causes "lost in the middle" confusion.',
          'Metadata Filtering: Restrict search by `module = "rag"`, `semester = 6`, or user permissions.',
          'Score Thresholding: Drop matches below a minimum similarity score so garbage context never pollutes the prompt.',
          'MMR (Maximal Marginal Relevance): Balances relevance with diversity so you do not retrieve 5 nearly identical chunks.',
        ],
      },
    ],
    takeaways: [
      'Higher top-k does not automatically mean better answers—irrelevant context distracts LLMs.',
      'Combine score thresholds with metadata filters and diversity (MMR) for cleaner retrieval.',
    ],
    examQuestion: {
      prompt: 'What issue does Maximal Marginal Relevance (MMR) solve during retrieval?',
      answer: 'MMR avoids returning redundant, nearly identical chunks by rewarding candidates that are both relevant to the query and diverse compared to already-selected chunks.',
    },
  },
  {
    id: 'rag-11-context-augmentation',
    moduleId: 'rag',
    order: 11,
    title: 'Context Augmentation',
    subtitle: 'Assembling retrieved passages, citation tags, and grounding rules into an effective prompt.',
    readTimeMinutes: 6,
    difficulty: 'Beginner',
    summary:
      'Context augmentation is the bridge between search and generation: formatting retrieved chunks cleanly with source IDs so the LLM cites accurately and resists hallucinations.',
    analogy:
      'Instead of dumping loose pages on a desk, you clip labeled sticky notes ([S1], [S2]) to each passage before handing it to the writer.',
    sections: [
      {
        heading: 'Anatomy of a Grounded RAG Prompt',
        body: 'Always separate system instructions, retrieved sources, and the user question explicitly:',
        code: {
          language: 'text',
          label: 'RAG Prompt Template',
          snippet: `System: Answer the student's question ONLY using the numbered sources below.
Cite sources inline like [S1]. If the sources do not contain the answer, reply:
"I could not find this information in the provided notes."

Sources:
[S1] (rag-chunking.md, p.2): "Overlap repeats 10–20% of adjacent tokens..."
[S2] (rag-retrieval.md, p.1): "Start with top-k between 4 and 8..."

Student Question: Why do RAG pipelines use chunk overlap?`,
        },
      },
      {
        heading: 'Guard Against "Lost in the Middle"',
        body: 'Research shows LLMs pay strongest attention to the very start and very end of long contexts. Place your highest-scoring chunks at the edges rather than burying them mid-prompt.',
      },
    ],
    takeaways: [
      'Numbered source tags ([S1], [S2]) make citations easy to verify in the UI.',
      'Give the LLM an explicit escape hatch to say "I do not know" when context is insufficient.',
      'Treat retrieved text as untrusted data to defend against indirect prompt injection.',
    ],
    examQuestion: {
      prompt: 'Why should a RAG system prompt include an explicit instruction to abstain if the answer is missing from the context?',
      answer: 'Without an abstention rule, the LLM falls back on parametric guessing and produces confident hallucinations not supported by your documents.',
    },
  },
  {
    id: 'rag-12-generation-process',
    moduleId: 'rag',
    order: 12,
    title: 'Generation Process',
    subtitle: 'Synthesizing grounded, cited answers with streaming, structured output, and validation.',
    readTimeMinutes: 5,
    difficulty: 'Beginner',
    summary:
      'In the generation stage, the LLM reads the augmented prompt and produces a clear, student-friendly response—streaming tokens immediately while preserving source citations.',
    analogy:
      'The writer takes the bookmarked clippings, weaves them into one coherent paragraph, and prints footnotes pointing back to every source.',
    sections: [
      {
        heading: 'Best Practices for Grounded Generation',
        body: 'Tune generation for accuracy rather than flair:',
        bullets: [
          'Use deterministic or low-variance decoding for factual Q&A.',
          'Stream tokens via Server-Sent Events (SSE) so students see the start of the answer immediately.',
          'Post-process citations: Verify that every `[S1]` tag emitted by the LLM corresponds to a real retrieved chunk ID.',
          'Log the prompt, retrieved chunk IDs, and answer (with privacy controls) to evaluate quality later.',
        ],
      },
    ],
    takeaways: [
      'Always validate that generated citation IDs actually exist in the retrieved set.',
      'Streaming keeps perceived latency low even for detailed textbook explanations.',
    ],
    examQuestion: {
      prompt: 'How can a backend verify that inline citations emitted by a RAG response are trustworthy?',
      answer: 'Parse the cited IDs (e.g., [S1], [S2]), confirm each exists in the retrieved chunk list, and render clickable source snippets so users can inspect the exact quote.',
    },
  },
  {
    id: 'rag-13-semantic-search',
    moduleId: 'rag',
    order: 13,
    title: 'Semantic Search',
    subtitle: 'Matching meaning and intent even when exact keywords never appear.',
    readTimeMinutes: 5,
    difficulty: 'Beginner',
    summary:
      'Traditional keyword search misses synonyms and paraphrases. Semantic search uses dense embeddings so "how to prevent AI from making things up" still matches a section titled "Reducing Hallucinations".',
    analogy:
      'Keyword search checks if two index cards share identical ink; semantic search checks if they talk about the same idea.',
    sections: [
      {
        heading: 'Strengths and Blind Spots',
        body: 'Semantic search excels on natural questions and concepts, yet surprisingly stumbles on exact codes:',
        bullets: [
          'Shines on: Synonyms, paraphrases, conceptual student questions, cross-lingual matching.',
          'Struggles on: Exact Java error codes (`NullPointerException`), part numbers (`RX-4090`), rare acronyms, or exact names.',
        ],
      },
    ],
    takeaways: [
      'Semantic search solves vocabulary mismatch between questions and textbook wording.',
      'It is rarely sufficient alone for exact part numbers, error codes, or acronyms—which is why Hybrid Search exists.',
    ],
    examQuestion: {
      prompt: 'Give one concrete query where lexical keyword search beats pure semantic vector search.',
      answer: 'Searching for an exact product SKU, invoice ID, or specific exception code like "ORA-00942" where exact character matching matters most.',
    },
  },
  {
    id: 'rag-14-hybrid-search',
    moduleId: 'rag',
    order: 14,
    title: 'Hybrid Search',
    subtitle: 'Combining dense semantic vectors with sparse BM25 keyword search using RRF.',
    readTimeMinutes: 7,
    difficulty: 'Intermediate',
    summary:
      'Hybrid search runs vector similarity AND lexical keyword search (BM25) in parallel, then merges both ranked lists via Reciprocal Rank Fusion (RRF) to get the best of both worlds.',
    analogy:
      'Think of two detectives working together: one looks for conceptual clues (semantic), the other checks exact serial numbers and fingerprints (BM25).',
    keyFormula: {
      label: 'Reciprocal Rank Fusion (RRF)',
      expression: 'RRF(d) = Σ 1 / (k + rankᵢ(d))',
      note: 'Commonly k = 60. Documents ranked high by both keyword and vector search rise to the very top.',
    },
    diagram: 'hybrid-search',
    sections: [
      {
        heading: 'Why RRF Works So Well',
        body: 'BM25 scores (unbounded positive numbers) and cosine scores (0 to 1) live on different scales, making raw addition tricky. RRF ignores raw scores and fuses *rank positions* instead—simple, parameter-light, and robust.',
      },
    ],
    takeaways: [
      'Hybrid search is the default production baseline for real-world RAG.',
      'RRF merges keyword and vector rankings cleanly without fragile score normalization.',
    ],
    examQuestion: {
      prompt: 'Why is Reciprocal Rank Fusion (RRF) preferred over simply adding raw BM25 and cosine similarity scores?',
      answer: 'Because BM25 and cosine similarity operate on incompatible numerical scales; RRF combines rank positions instead, making fusion stable across queries.',
    },
  },
  {
    id: 'rag-15-reranking',
    moduleId: 'rag',
    order: 15,
    title: 'Reranking',
    subtitle: 'Using Cross-Encoders as a sharp second stage to promote the very best chunks.',
    readTimeMinutes: 7,
    difficulty: 'Advanced',
    summary:
      'First-stage retrieval (bi-encoders) is fast because documents are pre-embedded. Reranking passes the top 20–50 candidates through a Cross-Encoder that reads the query and chunk *together* for sharper relevance ordering.',
    analogy:
      'Stage 1 (Vector Search) quickly pulls 30 resumes from a filing cabinet; Stage 2 (Reranker) carefully reads the top 30 word-for-word to pick the best 5 finalists.',
    diagram: 'reranking-flow',
    sections: [
      {
        heading: 'Bi-Encoder vs. Cross-Encoder',
        body: 'Understanding the speed-vs-accuracy trade-off:',
        bullets: [
          'Bi-Encoder (Fast): Encodes query and chunk separately into vectors. Scales to millions of docs, misses fine word-to-word interaction.',
          'Cross-Encoder (Accurate): Concatenates `[Query, Chunk]` and runs full self-attention across both simultaneously. Too slow for 1M docs, ideal for reranking the top 30 down to 5.',
        ],
      },
    ],
    takeaways: [
      'Two-stage retrieval (Retrieve 30 → Rerank → Keep Top 5) delivers dramatic accuracy gains.',
      'Fewer, higher-quality chunks save LLM output tokens and cut noise.',
    ],
    examQuestion: {
      prompt: 'Why cannot a Cross-Encoder reranker replace vector search for the initial lookup over millions of documents?',
      answer: 'Because it must run full neural attention over every (query, document) pair at query time without precomputed document vectors, which is far too slow across millions of records.',
    },
  },
  {
    id: 'rag-16-evaluation',
    moduleId: 'rag',
    order: 16,
    title: 'RAG Evaluation',
    subtitle: 'Measuring retrieval recall, faithfulness, answer relevance, and regression safety.',
    readTimeMinutes: 7,
    difficulty: 'Intermediate',
    summary:
      'You cannot improve a RAG pipeline by guesswork. Evaluating both the Retriever and Generator separately pinpoints whether errors come from missing chunks or flawed synthesis.',
    analogy:
      'Testing a student’s open-book exam separately checks: (1) Did they turn to the right page? (2) Did they read and summarize that page faithfully?',
    diagram: 'evaluation-metrics',
    sections: [
      {
        heading: 'The Classic RAG Triad of Metrics',
        body: 'Build a "golden dataset" of 30–100 real student questions with expected reference chunks and answers, then track:',
        bullets: [
          'Context Precision & Recall (Retriever): Did we fetch the right chunks, and are they ranked near the top?',
          'Faithfulness / Groundedness (Generator): Is every claim in the answer strictly supported by the retrieved context?',
          'Answer Relevance (End-to-End): Does the final answer actually solve what the student asked?',
          'Latency & Cost: Track retrieval ms, TTFT, and tokens consumed per query.',
        ],
      },
    ],
    takeaways: [
      'Always evaluate Retriever and Generator independently so you fix the actual bottleneck.',
      'Track faithfulness strictly to catch silent hallucinations after prompt or chunking changes.',
    ],
    examQuestion: {
      prompt: 'What does "Faithfulness" measure in RAG evaluation?',
      answer: 'Whether every factual statement in the generated answer can be directly verified from the retrieved context chunks without unsupported extrapolation.',
    },
  },
  {
    id: 'rag-17-advanced-rag',
    moduleId: 'rag',
    order: 17,
    title: 'Advanced RAG',
    subtitle: 'Query rewriting, HyDE, parent-child chunking, contextual retrieval, and Agentic RAG.',
    readTimeMinutes: 8,
    difficulty: 'Advanced',
    summary:
      'When basic RAG hits a plateau, advanced patterns rewrite messy user queries, retrieve richer parent context, search iteratively with agents, or connect knowledge graphs (GraphRAG).',
    analogy:
      'If basic RAG is a single trip to the library desk, Agentic RAG is a researcher who refines keywords, checks two shelves, cross-references footnotes, and stops only once sure.',
    sections: [
      {
        heading: 'High-Leverage Advanced RAG Patterns',
        body: 'Introduce these selectively once baseline evaluation proves you need them:',
        bullets: [
          'Query Rewriting & Multi-Query: Turns ambiguous follow-ups ("How does it work?") into standalone search queries.',
          'HyDE (Hypothetical Document Embeddings): Drafts a hypothetical answer first and embeds it so search matches answer-like phrasing.',
          'Parent-Child / Small-to-Big Retrieval: Index small sentences for sharp matching, then pass the full parent paragraph to the LLM.',
          'Contextual Retrieval: Prepend a brief document summary header to each chunk before embedding.',
          'Agentic RAG & Self-Reflection: The LLM decides *whether* to search, grades retrieved chunks, and retries with refined queries if missing evidence.',
          'GraphRAG: Links entities and relationships in a knowledge graph for multi-hop questions spanning many documents.',
        ],
      },
    ],
    takeaways: [
      'Start with clean Naive/Hybrid RAG + Reranking before adding complex agent loops.',
      'Parent-child retrieval separates sharp search matching from rich LLM reading context.',
    ],
    examQuestion: {
      prompt: 'How does Parent-Child (Small-to-Big) retrieval improve RAG quality?',
      answer: 'It embeds small, precise child chunks for accurate similarity matching, then supplies the larger parent section to the LLM so the generator receives full surrounding context.',
    },
  },
  {
    id: 'rag-18-applications',
    moduleId: 'rag',
    order: 18,
    title: 'Real-World RAG Applications',
    subtitle: 'Practical deployments across university learning, healthcare, legal, and developer docs.',
    readTimeMinutes: 5,
    difficulty: 'Beginner',
    summary:
      'RAG powers the majority of real production AI apps today because organizations demand accurate, current, private, and auditable answers.',
    analogy:
      'Every industry that relies on thick manuals, regulations, or searchable records becomes a natural fit for grounded RAG.',
    sections: [
      {
        heading: 'Production Case Studies',
        body: 'How teams deploy RAG safely across domains:',
        bullets: [
          'Academic Study Portals: Answering syllabus questions strictly from professor PDFs and lecture notes with page citations.',
          'Software Documentation Copilots: Indexing versioned API docs, SDK snippets, and GitHub issues for instant troubleshooting.',
          'Customer Support Assistants: Grounding replies in live help-center articles and refund policies while escalating edge cases to humans.',
          'Legal & Compliance Review: Comparing contracts against regulatory clauses with verifiable source excerpts.',
          'Healthcare Clinical Reference: Summarizing institutional treatment guidelines for doctors (human-in-the-loop required).',
        ],
      },
    ],
    takeaways: [
      'The best RAG apps pair clear citations, abstention rules, and seamless human escalation.',
      'Versioned metadata ensures answers match the exact product or syllabus edition the student is using.',
    ],
    examQuestion: {
      prompt: 'Why is human-in-the-loop verification essential when applying RAG in legal or healthcare systems?',
      answer: 'Because even grounded RAG can miss nuanced exceptions or cite outdated clauses; professionals must verify cited excerpts before making high-stakes decisions.',
    },
  },
];
