import { LLM_TOPICS } from './llmTopics';
import { RAG_TOPICS } from './ragTopics';
import { LearningTopic, ModuleId } from '../types/learning';

export interface ModuleSummary {
  id: ModuleId;
  title: string;
  shortTitle: string;
  description: string;
  topicCount: number;
  estimatedMinutes: number;
  bannerImage: string;
}

export const ALL_TOPICS: LearningTopic[] = [...LLM_TOPICS, ...RAG_TOPICS];

export const MODULES: ModuleSummary[] = [
  {
    id: 'llm',
    title: 'Large Language Models (LLM)',
    shortTitle: 'LLM Module',
    description:
      'Foundations of Transformers, tokenization, embeddings, self-attention, prompt engineering, fine-tuning, pre-training, inference, and modern model families.',
    topicCount: LLM_TOPICS.length,
    estimatedMinutes: LLM_TOPICS.reduce((sum, t) => sum + t.readTimeMinutes, 0),
    bannerImage: '/src/assets/images/llm_module_banner_1798094194857.jpg',
  },
  {
    id: 'rag',
    title: 'Retrieval-Augmented Generation (RAG)',
    shortTitle: 'RAG Module',
    description:
      'End-to-end grounded AI architecture covering document loading, chunking, embeddings, vector databases, hybrid search, reranking, evaluation, and Advanced RAG.',
    topicCount: RAG_TOPICS.length,
    estimatedMinutes: RAG_TOPICS.reduce((sum, t) => sum + t.readTimeMinutes, 0),
    bannerImage: '/src/assets/images/rag_module_banner_1798094198302.jpg',
  },
];

export function getTopicById(id: string): LearningTopic | undefined {
  return ALL_TOPICS.find((t) => t.id === id);
}

export function getTopicsByModule(moduleId: ModuleId): LearningTopic[] {
  return moduleId === 'llm' ? LLM_TOPICS : RAG_TOPICS;
}

export function getAdjacentTopics(topicId: string): {
  prev?: LearningTopic;
  next?: LearningTopic;
} {
  const index = ALL_TOPICS.findIndex((t) => t.id === topicId);
  if (index === -1) return {};
  return {
    prev: index > 0 ? ALL_TOPICS[index - 1] : undefined,
    next: index < ALL_TOPICS.length - 1 ? ALL_TOPICS[index + 1] : undefined,
  };
}
