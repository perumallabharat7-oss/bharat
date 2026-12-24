import { LearningTopic } from '../types/learning';

export const LLM_TOPICS: LearningTopic[] = [
  {
    id: 'llm-01-intro',
    moduleId: 'llm',
    order: 1,
    title: 'Introduction to Large Language Models',
    subtitle: 'Why modern AI systems can read, reason, summarize, and write code.',
    readTimeMinutes: 5,
    difficulty: 'Beginner',
    summary:
      'Large Language Models (LLMs) are deep neural networks trained on massive text corpora to predict the next token in a sequence—unlocking surprisingly general abilities across translation, coding, summarization, and reasoning.',
    analogy:
      'Think of an LLM like a remarkably well-read apprentice who has studied millions of textbooks, articles, and code repositories and can finish any sentence intelligently based on context.',
    diagram: 'llm-overview',
    sections: [
      {
        heading: 'From Rule-Based Software to Neural Language Systems',
        body: 'Traditional programs follow explicit if-else instructions written by engineers. LLMs flip that paradigm: instead of hand-coding grammar rules, researchers feed billions of documents into a Transformer neural network so the model learns statistical patterns, syntax, facts, and reasoning habits directly from data.',
        bullets: [
          'Input text is converted into numeric token IDs.',
          'Dozens of Transformer layers refine each token representation using surrounding context.',
          'The output layer produces a probability distribution over the next possible token.',
        ],
      },
      {
        heading: 'What Makes a Model "Large"?',
        body: 'The word "large" refers to three intertwined dimensions: the number of trainable parameters (weights), the size of the training dataset, and the compute budget used during training.',
        bullets: [
          'Parameters: Often billions of floating-point weights storing learned relationships.',
          'Training Data: Books, web pages, documentation, academic papers, and open-source code.',
          'Compute: Thousands of GPUs or TPUs running matrix multiplications for weeks.',
        ],
        callout: {
          title: 'Key Intuition',
          text: 'An LLM does not look up exact sentences in a database. It compresses patterns of language into mathematical weights and generates brand-new text one token at a time.',
        },
      },
    ],
    takeaways: [
      'LLMs learn language patterns by predicting the next token across vast text datasets.',
      'Scale in parameters, data, and compute leads to emergent abilities like coding and summarization.',
      'LLMs generate probabilistic outputs rather than retrieving verbatim cached answers.',
    ],
    examQuestion: {
      prompt: 'What is the primary pre-training objective of most modern decoder-only LLMs?',
      answer: 'Next-token prediction (causal language modeling): maximizing the probability of the next token given all previous tokens.',
    },
  },
  {
    id: 'llm-02-what-is-llm',
    moduleId: 'llm',
    order: 2,
    title: 'What is an LLM?',
    subtitle: 'Core anatomy, capabilities, and how an LLM differs from classic NLP models.',
    readTimeMinutes: 5,
    difficulty: 'Beginner',
    summary:
      'An LLM is a general-purpose foundation model built on the Transformer architecture that accepts natural language instructions and adapts to many tasks without task-specific retraining.',
    analogy:
      'A classic NLP model is like a single-purpose kitchen appliance (a toaster). An LLM is like a trained chef who can cook any dish once you hand them a recipe.',
    keyFormula: {
      label: 'Autoregressive Probability Chain',
      expression: 'P(w₁, w₂, ..., wₙ) = ∏ P(wₜ | w₁, ..., wₜ₋₁)',
      note: 'The probability of a full sentence equals the product of predicting each token given the tokens before it.',
    },
    sections: [
      {
        heading: 'Foundation Models vs. Narrow Models',
        body: 'Earlier Natural Language Processing (NLP) required training separate models for sentiment analysis, spam filtering, and named entity recognition. An LLM unifies these tasks inside one model controlled by prompts.',
        bullets: [
          'Zero-shot: Solve a task from an instruction alone.',
          'Few-shot: Learn the desired output format from 2 to 5 examples inside the prompt.',
          'Multimodal: Newer models also ingest images, audio, and video alongside text.',
        ],
      },
      {
        heading: 'Three Core Building Blocks',
        body: 'Every LLM service combines a tokenizer, a neural backbone (stacked Transformer blocks), and a decoding strategy (how the next token is selected from probabilities).',
        code: {
          language: 'java',
          label: 'Conceptual Java Generation Loop',
          snippet: `List<Integer> tokens = tokenizer.encode("RAG stands for");
for (int step = 0; step < maxNewTokens; step++) {
    double[] probabilities = model.predictNextTokenProbabilities(tokens);
    int nextToken = sampler.pickToken(probabilities, temperature);
    tokens.add(nextToken);
    if (nextToken == tokenizer.eosTokenId()) break;
}
String reply = tokenizer.decode(tokens);`,
        },
      },
    ],
    takeaways: [
      'LLMs replace dozens of narrow NLP models with one prompt-steerable foundation model.',
      'Generation is autoregressive: every new token is fed back as input to predict the next one.',
      'Decoding parameters like temperature control randomness vs. determinism.',
    ],
    examQuestion: {
      prompt: 'Why are modern LLMs described as autoregressive?',
      answer: 'Because they generate text sequentially, conditioning each newly predicted token on the original prompt plus all previously generated tokens.',
    },
  },
  {
    id: 'llm-03-history',
    moduleId: 'llm',
    order: 3,
    title: 'History of LLMs',
    subtitle: 'From N-grams and RNNs to the 2017 Transformer breakthrough and modern multimodal models.',
    readTimeMinutes: 6,
    difficulty: 'Beginner',
    summary:
      'Understanding the evolution from statistical N-grams to RNNs, LSTMs, Transformers, GPT, BERT, and instruction-tuned reasoning models clarifies why attention changed everything.',
    analogy:
      'Reading a book one word at a time through a keyhole (RNN) is slow and forgetful; spreading the entire page open on a desk (Transformer) lets you connect any two sentences instantly.',
    diagram: 'history-timeline',
    sections: [
      {
        heading: 'Early Statistical & Recurrent Eras',
        body: 'In the 1990s and 2000s, N-gram models counted short word sequences but struggled with long context. Later, Recurrent Neural Networks (RNNs) and Long Short-Term Memory (LSTM) networks processed words sequentially, suffering from vanishing gradients and slow training because words could not be processed in parallel.',
      },
      {
        heading: 'The 2017 Transformer Revolution',
        body: 'The landmark paper "Attention Is All You Need" (Vaswani et al., 2017) removed recurrence completely. Self-attention enabled massive parallel training on GPUs, unlocking dramatic scaling from BERT (2018) and GPT-2/GPT-3 (2019–2020) to instruction-tuned chat assistants and long-context multimodal systems (2023–2026).',
        bullets: [
          '2013: Word2Vec introduces dense semantic word embeddings.',
          '2017: Transformer architecture introduces scaled dot-product self-attention.',
          '2018: BERT (encoder-only) dominates search and classification; GPT-1 (decoder-only) shows generative pre-training.',
          '2020: GPT-3 demonstrates strong few-shot in-context learning at 175B parameters.',
          '2022–2026: RLHF, instruction tuning, RAG grounding, long context windows, and native multimodality.',
        ],
      },
    ],
    takeaways: [
      'RNNs processed tokens sequentially, limiting parallelism and long-range memory.',
      'The 2017 Transformer solved both bottlenecks via self-attention.',
      'Modern LLMs pair scale with alignment techniques (SFT, RLHF/DPO) and tool/RAG grounding.',
    ],
    examQuestion: {
      prompt: 'Which limitation of RNNs and LSTMs did the Transformer architecture directly overcome?',
      answer: 'Sequential token processing that blocked GPU parallelization and caused difficulty retaining long-range dependencies across long sequences.',
    },
  },
  {
    id: 'llm-04-transformer',
    moduleId: 'llm',
    order: 4,
    title: 'Transformer Architecture',
    subtitle: 'Inside Encoder-Decoder, Encoder-only, and Decoder-only neural blocks.',
    readTimeMinutes: 8,
    difficulty: 'Intermediate',
    summary:
      'The Transformer stacks identical blocks containing Multi-Head Self-Attention, Feed-Forward Networks, Residual Connections, and Layer Normalization—combined with positional encodings to preserve word order.',
    analogy:
      'Imagine a relay team of editors reviewing an essay: each floor adds sharper context—floor 1 checks grammar, floor 5 tracks pronouns, floor 20 reasons about the overall argument.',
    diagram: 'transformer-architecture',
    sections: [
      {
        heading: 'Three Main Transformer Families',
        body: 'Depending on which stack is kept, Transformers serve different workloads:',
        bullets: [
          'Encoder-only (e.g., BERT, embedding models): Reads left-to-right and right-to-left simultaneously. Ideal for embeddings, search, and classification.',
          'Decoder-only (e.g., GPT, Gemini, Llama, Claude): Uses causal masking so tokens only attend to earlier tokens. Ideal for text generation and chat.',
          'Encoder-Decoder (e.g., T5, BART): Encodes an input sequence and decodes an output sequence. Well-suited for translation and structured summarization.',
        ],
      },
      {
        heading: 'Inside a Single Transformer Block',
        body: 'Every block applies two core sub-layers wrapped in residual skip connections (which stabilize gradient flow) and normalization:',
        bullets: [
          'Positional Encoding / RoPE: Injects token order information since self-attention itself is permutation-invariant.',
          'Multi-Head Self-Attention: Allows tokens to exchange contextual information with relevant peers.',
          'Feed-Forward Network (MLP): Transforms each token representation independently to store factual knowledge.',
          'Residual Connections + RMSNorm/LayerNorm: Prevents signals from exploding or vanishing in very deep networks.',
        ],
      },
    ],
    takeaways: [
      'Self-attention has no built-in sense of word order, so positional encodings (like RoPE) are essential.',
      'Residual connections and normalization allow stacking dozens or hundreds of Transformer blocks reliably.',
      'Most modern generative LLMs use the Decoder-only variant.',
    ],
    examQuestion: {
      prompt: 'Why are positional encodings required in a Transformer model?',
      answer: 'Because self-attention processes all tokens simultaneously as a set and cannot distinguish word order without positional signals.',
    },
  },
  {
    id: 'llm-05-tokenization',
    moduleId: 'llm',
    order: 5,
    title: 'Tokens and Tokenization',
    subtitle: 'How raw strings become subword integers using BPE, WordPiece, and SentencePiece.',
    readTimeMinutes: 6,
    difficulty: 'Beginner',
    summary:
      'Neural networks only understand numbers. Tokenizers break text into subword units—balancing vocabulary size, sequence length, and handling of rare words or code.',
    analogy:
      'Subword tokenization is like LEGO bricks: common words get their own single brick ("apple"), while rare words snap together from reusable syllables ("un" + "believ" + "able").',
    diagram: 'tokenizer-lab',
    sections: [
      {
        heading: 'Word vs. Character vs. Subword Tokenization',
        body: 'Splitting only on spaces creates huge vocabularies and fails on typos or new slang. Splitting on single characters creates excessively long sequences. Subword algorithms strike the sweet spot.',
        bullets: [
          'Byte Pair Encoding (BPE): Repeatedly merges the most frequent adjacent character/byte pairs.',
          'WordPiece: Merges pairs that maximize likelihood of the training corpus (used in BERT).',
          'SentencePiece: Treats text as a raw byte/Unicode stream, great for multilingual models without clear word spaces.',
        ],
      },
      {
        heading: 'Practical Impact on Cost and Context Window',
        body: 'As a rough rule of thumb in English, 1 token equals about 0.75 words (or 4 characters). Non-English scripts, JSON punctuation, and whitespace-heavy code can consume more tokens per word.',
        callout: {
          title: 'Engineering Tip',
          text: 'Both API pricing and context-window limits (e.g., 128K or 1M tokens) are measured in tokens—not words or characters.',
        },
      },
    ],
    takeaways: [
      'Subword tokenization keeps vocabulary manageable while handling unseen words gracefully.',
      'In English prose, roughly 4 characters ≈ 1 token.',
      'API cost, latency, and context limits are all governed by token counts.',
    ],
    examQuestion: {
      prompt: 'Why do LLMs prefer subword tokenization (like BPE) over whole-word tokenization?',
      answer: 'Whole-word vocabularies grow huge and struggle with out-of-vocabulary words, typos, and morphology, whereas subword tokens represent rare words by composing known pieces.',
    },
  },
  {
    id: 'llm-06-embeddings',
    moduleId: 'llm',
    order: 6,
    title: 'Embeddings',
    subtitle: 'Mapping words, sentences, and concepts into dense semantic vector spaces.',
    readTimeMinutes: 6,
    difficulty: 'Intermediate',
    summary:
      'An embedding turns a token ID or whole paragraph into a list of floating-point numbers (a vector) where semantically similar meanings sit close together geometrically.',
    analogy:
      'Think of coordinates on a library map: books about "Java", "Spring Boot", and "Maven" sit in the same neighborhood, far away from "Medieval History".',
    diagram: 'embedding-space',
    sections: [
      {
        heading: 'Static vs. Contextual Embeddings',
        body: 'Older embeddings like Word2Vec assigned one fixed vector per word—"bank" had the exact same vector whether referring to a river or finance. Modern Transformer embeddings become contextual as they pass through attention layers.',
        bullets: [
          'Token Embedding Matrix: Maps each integer token ID to an initial vector of size d_model (e.g., 768 to 4096+).',
          'Sentence / Document Embeddings: Dedicated models (like gemini-embedding-2) compress whole passages into one vector for RAG search.',
          'Semantic Arithmetic: Vectors capture directional relationships such as king − man + woman ≈ queen.',
        ],
      },
      {
        heading: 'Why Embeddings Power Both LLMs and RAG',
        body: 'Inside an LLM, embeddings are the model’s native language. Outside an LLM, embedding vectors stored inside a vector database allow lightning-fast semantic search across millions of student notes or PDFs.',
      },
    ],
    takeaways: [
      'Embeddings encode meaning as dense numeric vectors in high-dimensional space.',
      'Similar ideas produce vectors pointing in similar directions (small angle / high cosine similarity).',
      'Contextual embeddings change a word’s representation based on surrounding words.',
    ],
    examQuestion: {
      prompt: 'How do Transformer contextual embeddings improve upon static Word2Vec embeddings?',
      answer: 'They adapt a word’s vector based on its surrounding sentence, allowing polysemous words like "bank" or "apple" to have distinct meanings in context.',
    },
  },
  {
    id: 'llm-07-attention',
    moduleId: 'llm',
    order: 7,
    title: 'Attention Mechanism',
    subtitle: 'How Queries, Keys, and Values let every token focus on the words that matter most.',
    readTimeMinutes: 8,
    difficulty: 'Intermediate',
    summary:
      'Self-attention computes dynamic relevance weights between every pair of tokens in a sequence, enabling the model to resolve pronouns, long-range references, and subtle dependencies.',
    analogy:
      'In a crowded room, each word raises a question (Query). Other words hold up nametags (Keys). When your Query matches someone’s Key, you listen closely to what they have to say (Value).',
    keyFormula: {
      label: 'Scaled Dot-Product Attention',
      expression: 'Attention(Q, K, V) = softmax((Q · Kᵀ) / √dₖ) · V',
      note: 'Dividing by √dₖ prevents dot products from growing too large and flattening softmax gradients.',
    },
    diagram: 'attention-heatmap',
    sections: [
      {
        heading: 'Step-by-Step Self-Attention Computation',
        body: 'For every input token embedding, learned weight matrices project it into three vectors: Query (Q), Key (K), and Value (V).',
        bullets: [
          '1. Compute similarity scores: Q · Kᵀ compares every token’s Query against every token’s Key.',
          '2. Scale by √dₖ: Stabilizes variance so softmax remains well-behaved.',
          '3. Apply Causal Mask (decoder models): Sets future token scores to −∞ so tokens cannot cheat by peeking ahead.',
          '4. Softmax & Weighted Sum: Turns scores into probabilities summing to 1 and blends the Value vectors.',
        ],
      },
      {
        heading: 'Multi-Head Attention',
        body: 'Instead of running one attention check, Transformers run 8, 32, or more "heads" in parallel. One head may track subject-verb agreement, another links pronouns to nouns, and another aligns brackets in Java code.',
      },
    ],
    takeaways: [
      'Q, K, and V projections let each token gather relevant context dynamically.',
      'Scaling by √dₖ keeps softmax gradients healthy during training.',
      'Multi-head attention captures multiple linguistic and structural relationships simultaneously.',
    ],
    examQuestion: {
      prompt: 'Why is the dot product Q · Kᵀ divided by √dₖ in scaled dot-product attention?',
      answer: 'For large dimensions dₖ, dot products grow large in magnitude and push softmax into regions with tiny gradients; dividing by √dₖ stabilizes variance and training.',
    },
  },
  {
    id: 'llm-08-prompt-engineering',
    moduleId: 'llm',
    order: 8,
    title: 'Prompt Engineering',
    subtitle: 'Designing crisp instructions, context, examples, and output schemas for reliable answers.',
    readTimeMinutes: 6,
    difficulty: 'Beginner',
    summary:
      'Prompt engineering steers a frozen LLM purely through input text—combining clear roles, constraints, few-shot demonstrations, structured formatting, and step-by-step reasoning cues.',
    analogy:
      'Asking an LLM a vague question is like telling a contractor "make it nice". A strong prompt is a clear blueprint with dimensions, materials, and acceptance criteria.',
    sections: [
      {
        heading: 'Core Prompting Techniques',
        body: 'Start simple and layer structure only when needed:',
        bullets: [
          'Role & System Instruction: Define persona, tone, and boundaries (e.g., "You are a Java professor").',
          'Zero-shot vs. Few-shot: Show 2–3 input/output examples to lock down formatting and edge cases.',
          'Chain-of-Thought (CoT): Ask the model to reason through intermediate steps before giving a final answer.',
          'Structured Output (JSON Schema): Request strict JSON so your Spring Boot backend can parse answers safely.',
          'Delimiters: Separate instructions from untrusted user text using XML tags or triple quotes.',
        ],
      },
      {
        heading: 'Example Structured Prompt',
        body: 'Compare a vague prompt against a well-engineered one:',
        code: {
          language: 'text',
          label: 'High-Clarity Study Prompt',
          snippet: `System: You are a senior Java CS tutor. Answer in plain language for college beginners.
Task: Explain cosine similarity in 3 bullet points and give 1 short Java example.
Constraints: Do not exceed 150 words. Highlight one common mistake.
Format: Markdown with headings "Concept", "Java Snippet", and "Common Mistake".`,
        },
      },
    ],
    takeaways: [
      'Clarity, context, examples, and explicit output constraints beat clever wording.',
      'Few-shot examples strongly stabilize formatting and style.',
      'Structured JSON schemas connect LLM outputs cleanly to backend APIs.',
    ],
    examQuestion: {
      prompt: 'When should you prefer few-shot prompting over zero-shot prompting?',
      answer: 'When you need a very specific tone, domain classification rule, or output format that is easier to demonstrate with 2–5 examples than to describe in prose.',
    },
  },
  {
    id: 'llm-09-fine-tuning',
    moduleId: 'llm',
    order: 9,
    title: 'Fine-Tuning',
    subtitle: 'Adapting pre-trained weights for specialized styles, tasks, and domain behavior.',
    readTimeMinutes: 7,
    difficulty: 'Intermediate',
    summary:
      'Fine-tuning continues training a pre-trained LLM on a smaller, curated dataset to teach specialized tone, instruction following, or domain-specific formats.',
    analogy:
      'Pre-training is completing medical school; fine-tuning is completing a focused cardiology residency.',
    sections: [
      {
        heading: 'Full Fine-Tuning vs. Parameter-Efficient Fine-Tuning (LoRA)',
        body: 'Updating billions of parameters requires massive GPU memory. Parameter-Efficient Fine-Tuning (PEFT) methods like LoRA freeze the original weights and train small low-rank adapter matrices instead.',
        bullets: [
          'Supervised Fine-Tuning (SFT): Trains on curated (prompt, ideal response) pairs.',
          'LoRA / QLoRA: Cuts memory usage drastically by training lightweight adapter layers on quantized weights.',
          'RLHF / DPO: Aligns model answers with human preferences for helpfulness and safety.',
        ],
      },
      {
        heading: 'Fine-Tuning vs. RAG: Which Should You Choose?',
        body: 'A classic interview question: fine-tuning excels at teaching *how* to speak or format (style, jargon, strict schemas), whereas RAG excels at supplying *what* facts are true right now (fresh documents, citations, private databases).',
      },
    ],
    takeaways: [
      'Fine-tuning changes model behavior, style, and task specialization—not live factual memory.',
      'LoRA enables adapting large open-weight models on modest hardware.',
      'Combine fine-tuning and RAG when you need both domain tone and up-to-date grounded facts.',
    ],
    examQuestion: {
      prompt: 'Why is RAG generally preferred over fine-tuning for frequently updated company documentation?',
      answer: 'Fine-tuning is costly to repeat on every document edit and cannot guarantee citations or eliminate hallucinations, while RAG updates instantly by re-indexing changed chunks.',
    },
  },
  {
    id: 'llm-10-pre-training',
    moduleId: 'llm',
    order: 10,
    title: 'Pre-Training',
    subtitle: 'How raw internet-scale text becomes a capable base model through self-supervision.',
    readTimeMinutes: 7,
    difficulty: 'Advanced',
    summary:
      'Pre-training is the expensive first stage where a randomly initialized Transformer reads trillions of tokens and learns grammar, world knowledge, and reasoning through self-supervised prediction.',
    analogy:
      'Pre-training is like reading an entire university library from cover to cover before ever taking your first exam.',
    diagram: 'training-pipeline',
    sections: [
      {
        heading: 'Self-Supervised Learning at Scale',
        body: 'Unlike classic supervised learning, pre-training does not require humans to label every sentence. The text itself provides the label: hide the next token and ask the model to guess it, then update weights via backpropagation and AdamW.',
        bullets: [
          'Data Curation & Deduplication: Filtering spam, PII, and duplicate web pages strongly boosts model quality.',
          'Distributed Training: Tensor, pipeline, and data parallelism split huge models across GPU clusters.',
          'Cross-Entropy Loss: Measures how surprised the model is by the true next token; lower loss means better prediction.',
        ],
      },
      {
        heading: 'Scaling Laws (Chinchilla Principle)',
        body: 'Empirical scaling laws show that model performance improves smoothly when parameter count, dataset tokens, and compute grow together in balance—bigger models need proportionally more high-quality training tokens.',
      },
    ],
    takeaways: [
      'Pre-training uses self-supervised next-token prediction with zero manual labels.',
      'Data quality and deduplication matter as much as raw token volume.',
      'The output is a "base model" that completes text; post-training makes it follow instructions.',
    ],
    examQuestion: {
      prompt: 'Why is a freshly pre-trained base model usually not deployed directly as a chat assistant?',
      answer: 'Because it is trained to continue text patterns rather than follow user instructions safely; it needs post-training (SFT and preference alignment) to become a helpful assistant.',
    },
  },
  {
    id: 'llm-11-inference',
    moduleId: 'llm',
    order: 11,
    title: 'Inference',
    subtitle: 'Prefill, decode, KV caching, and sampling parameters that govern speed and creativity.',
    readTimeMinutes: 7,
    difficulty: 'Intermediate',
    summary:
      'Inference is running a trained LLM to answer user prompts in production. Performance depends on Time to First Token (TTFT), throughput (tokens/sec), KV caching, and decoding settings.',
    analogy:
      'Prefill is reading the entire exam question once before writing; Decode is writing out your answer one word at a time while glancing back at your scratchpad (KV cache).',
    sections: [
      {
        heading: 'Two Phases of LLM Inference',
        body: 'Understanding the two phases helps backend engineers tune latency:',
        bullets: [
          'Prefill Phase: Processes all prompt tokens in parallel (compute-bound). Determines Time to First Token (TTFT).',
          'Decode Phase: Generates one new token per step (memory-bandwidth-bound). Determines tokens/second.',
          'KV Cache: Stores Key and Value tensors from earlier tokens so they are not recomputed on every step.',
          'Quantization (INT8 / FP8 / INT4): Compresses weights to fit faster into GPU memory with minimal accuracy loss.',
        ],
      },
      {
        heading: 'Key Decoding & Sampling Controls',
        body: 'After logits pass through softmax, decoding selects the next token:',
        bullets: [
          'Greedy Decoding: Always picks the highest-probability token (deterministic, can be repetitive).',
          'Temperature: Low values sharpen confident choices; higher values flatten probabilities for creativity.',
          'Top-k & Top-p (Nucleus Sampling): Restrict sampling to the most plausible candidate tokens.',
        ],
      },
    ],
    takeaways: [
      'KV caching avoids redundant computation during autoregressive generation.',
      'Streaming responses improves perceived speed by showing tokens as they decode.',
      'Quantization shrinks memory footprint and speeds up serving cost-effectively.',
    ],
    examQuestion: {
      prompt: 'What problem does the KV cache solve during LLM inference?',
      answer: 'It stores previously computed Key and Value vectors so generating each new token does not have to recompute attention keys and values for the entire prompt history.',
    },
  },
  {
    id: 'llm-12-applications',
    moduleId: 'llm',
    order: 12,
    title: 'LLM Applications',
    subtitle: 'Where Large Language Models create real value across software, education, and enterprise.',
    readTimeMinutes: 5,
    difficulty: 'Beginner',
    summary:
      'From intelligent study tutors and developer copilots to customer support triage and enterprise search, LLMs excel wherever unstructured language meets software workflows.',
    analogy:
      'Think of LLMs as a universal adapter between messy human language and structured digital tools.',
    sections: [
      {
        heading: 'High-Impact Real-World Use Cases',
        body: 'Modern applications rarely use an LLM in isolation—they pair it with tools, databases, and guardrails:',
        bullets: [
          'Education: Personalized tutoring, quiz generation, concept simplification, and code feedback.',
          'Software Engineering: Code explanation, unit-test drafting, PR summaries, and migration helpers.',
          'Enterprise Knowledge (RAG): Answering policy, legal, or engineering questions with source citations.',
          'Structured Extraction: Turning invoices, emails, or medical notes into validated JSON objects.',
          'Agents & Tool Calling: Calling REST APIs, calculators, or database queries to complete multi-step tasks.',
        ],
      },
    ],
    takeaways: [
      'LLMs shine at summarizing, translating, explaining, drafting, and classifying unstructured text.',
      'Best production apps ground LLMs with RAG, tool calling, and deterministic validation.',
    ],
    examQuestion: {
      prompt: 'Give three software engineering workflows where LLMs provide immediate productivity gains.',
      answer: 'Generating boilerplate unit tests, summarizing pull requests or stack traces, and translating legacy code patterns while explaining trade-offs.',
    },
  },
  {
    id: 'llm-13-pros-cons',
    moduleId: 'llm',
    order: 13,
    title: 'Advantages and Limitations',
    subtitle: 'A balanced engineering view of LLM strengths, hallucinations, costs, and safety risks.',
    readTimeMinutes: 6,
    difficulty: 'Beginner',
    summary:
      'Strong engineers know both where LLMs shine and where they break—especially hallucinations, knowledge cutoffs, prompt injection, and non-determinism.',
    analogy:
      'An LLM is like a brilliant intern with photographic language skill who occasionally guesses confidently instead of admitting "I need to check the manual".',
    sections: [
      {
        heading: 'Core Advantages',
        body: 'Compared to traditional software pipelines:',
        bullets: [
          'One model handles dozens of language tasks via prompting.',
          'Rapid prototyping—ship a working text feature in hours rather than months.',
          'Strong fluency across natural languages and programming languages.',
        ],
      },
      {
        heading: 'Major Limitations & Mitigations',
        body: 'Always design production systems with explicit safeguards:',
        bullets: [
          'Hallucinations: Generating plausible but false facts → Mitigate with RAG, citations, and verification.',
          'Knowledge Cutoff: Static weights miss recent events → Mitigate with retrieval and search grounding.',
          'Context & Latency Limits: Huge prompts cost more and run slower → Mitigate with smart chunking and caching.',
          'Prompt Injection: Untrusted user inputs attempting to override system rules → Mitigate with strict separation and least-privilege tool access.',
          'Non-determinism: Identical prompts can yield slightly different phrasings → Mitigate with schemas and automated evals.',
        ],
      },
    ],
    takeaways: [
      'Never trust ungrounded LLM outputs for high-stakes facts without retrieval or verification.',
      'Treat all user and retrieved text as untrusted data to reduce prompt injection risk.',
      'Automated evaluations are mandatory because minor prompt edits can shift behavior.',
    ],
    examQuestion: {
      prompt: 'What is an LLM hallucination, and what are two practical ways to reduce it?',
      answer: 'A hallucination is a confident-sounding yet factually incorrect or fabricated statement. Reduce it using RAG with grounded source citations and explicit instructions to abstain when context is missing.',
    },
  },
  {
    id: 'llm-14-popular-models',
    moduleId: 'llm',
    order: 14,
    title: 'Popular LLM Models',
    subtitle: 'Comparing proprietary frontier families and open-weight ecosystems you can run locally.',
    readTimeMinutes: 5,
    difficulty: 'Beginner',
    summary:
      'Knowing the difference between hosted API models and open-weight models helps students choose the right tool for accuracy, privacy, latency, and budget.',
    analogy:
      'Hosted frontier APIs are like flying commercial (maximum capability, zero maintenance). Open-weight models are like owning a car (full privacy, customizable, you handle fuel and upkeep).',
    sections: [
      {
        heading: 'Major Proprietary Model Families (API-Served)',
        body: 'Accessed securely over HTTPS from a backend server without managing GPU clusters:',
        bullets: [
          'Google Gemini Family: Multimodal models with massive context windows, fast Flash/Helium tiers, and deep reasoning Pro/Carbon tiers.',
          'OpenAI GPT & Reasoning Families: Widely adopted general-purpose chat, coding, and reasoning APIs.',
          'Anthropic Claude Family: Known for careful instruction following, coding, and long-document synthesis.',
        ],
      },
      {
        heading: 'Major Open-Weight Model Families',
        body: 'Weights can be downloaded, fine-tuned, and self-hosted via Ollama, vLLM, or cloud GPUs:',
        bullets: [
          'Meta Llama: Strong ecosystem of general and edge-friendly open-weight models.',
          'Mistral / Mixtral: Efficient dense and Mixture-of-Experts (MoE) architectures.',
          'Qwen & DeepSeek: Widely used multilingual, math, and coding open-weight models.',
          'Google Gemma: Lightweight open-weight models derived from Gemini research for student laptops and research.',
        ],
      },
    ],
    takeaways: [
      'Choose hosted APIs for fastest delivery, highest multimodal capability, and zero GPU operations.',
      'Choose open-weight models when strict on-premise privacy or custom weight fine-tuning is required.',
      'Keep your backend behind an adapter interface so switching models later takes one config change.',
    ],
    examQuestion: {
      prompt: 'Give one key advantage of hosted LLM APIs and one key advantage of open-weight models.',
      answer: 'Hosted APIs eliminate GPU infrastructure overhead and deliver instant access to frontier quality; open-weight models provide full data residency, local execution, and direct weight customization.',
    },
  },
];
