export type ModuleId = 'llm' | 'rag';

export type NavPage = 'dashboard' | 'llm' | 'rag' | 'examples' | 'quiz';

export type DiagramKind =
  | 'llm-overview'
  | 'history-timeline'
  | 'transformer-architecture'
  | 'tokenizer-lab'
  | 'embedding-space'
  | 'attention-heatmap'
  | 'training-pipeline'
  | 'rag-pipeline'
  | 'chunking-lab'
  | 'cosine-similarity'
  | 'hybrid-search'
  | 'reranking-flow'
  | 'evaluation-metrics';

export interface TopicSection {
  heading: string;
  body: string;
  bullets?: string[];
  code?: {
    language: string;
    label: string;
    snippet: string;
  };
  callout?: {
    title: string;
    text: string;
  };
}

export interface LearningTopic {
  id: string;
  moduleId: ModuleId;
  order: number;
  title: string;
  subtitle: string;
  readTimeMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  summary: string;
  analogy: string;
  keyFormula?: {
    label: string;
    expression: string;
    note: string;
  };
  diagram?: DiagramKind;
  sections: TopicSection[];
  takeaways: string[];
  examQuestion: {
    prompt: string;
    answer: string;
  };
}

export interface QuizQuestion {
  id: string;
  track: 'llm' | 'rag' | 'springboot';
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  track: 'llm' | 'rag' | 'springboot' | 'all';
  score: number;
  total: number;
  percentage: number;
  submittedAt: string;
}

export interface StudentState {
  studentName: string;
  completedTopicIds: string[];
  bookmarkedTopicIds: string[];
  recentlyViewedTopicIds: string[];
  quizAttempts: QuizAttempt[];
}

export type AssistantMode =
  | 'ask'
  | 'simplify'
  | 'summarize'
  | 'interview'
  | 'java-code'
  | 'doubt';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  mode?: AssistantMode;
  topicTitle?: string;
  content: string;
  createdAt: string;
  isError?: boolean;
}

export interface PracticalExample {
  id: string;
  category: 'java' | 'spring' | 'gemini' | 'frontend' | 'rag-workflow' | 'exercise';
  title: string;
  description: string;
  language: string;
  filename: string;
  code: string;
  steps?: string[];
  expectedOutput?: string;
}

export interface SpringBlueprintFile {
  path: string;
  layer: 'Build & Config' | 'Database' | 'Entity & DTO' | 'Repository' | 'Service' | 'Controller' | 'Frontend' | 'Docs';
  language: string;
  description: string;
  content: string;
}

export interface StoredPdfRecord {
  id: string;
  originalName: string;
  sourceApp: string;
  sizeBytes: number;
  createdAt: string;
}

export interface StoredFileRecord {
  id: string;
  originalName: string;
  extension: string;
  mimeType: string;
  category: string;
  sourceApp: string;
  sizeBytes: number;
  createdAt: string;
}


