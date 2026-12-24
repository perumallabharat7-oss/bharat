import { useEffect, useRef, useState } from 'react';
import { Loader2, Send, Sparkles, Trash2, X } from 'lucide-react';
import { AssistantMessage, AssistantMode } from '../types/learning';
import { MarkdownContent } from './MarkdownContent';

interface AiAssistantPanelProps {
  open: boolean;
  onClose: () => void;
  currentTopicTitle?: string;
  initialPrompt?: string;
  onClearInitialPrompt: () => void;
}

const STUDY_MODES: { id: AssistantMode; label: string; sample: string }[] = [
  { id: 'ask', label: 'Ask Q&A', sample: 'What is the difference between fine-tuning and RAG?' },
  { id: 'simplify', label: 'Explain Simply', sample: 'Explain self-attention like I am learning it for the first time.' },
  { id: 'summarize', label: 'Summarize', sample: 'Give me crisp exam revision notes for this topic.' },
  { id: 'interview', label: 'Interview Qs', sample: 'Generate 5 interview questions with concise answers.' },
  { id: 'java-code', label: 'Java Example', sample: 'Show a Java 17 Spring Boot example for cosine similarity or Gemini API.' },
  { id: 'doubt', label: 'Solve Doubt', sample: 'Why does RAG still need chunk overlap when embeddings capture meaning?' },
];

export function AiAssistantPanel({
  open,
  onClose,
  currentTopicTitle,
  initialPrompt,
  onClearInitialPrompt,
}: AiAssistantPanelProps) {
  const [mode, setMode] = useState<AssistantMode>('ask');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hello! I am your **Free Study Assistant** — running locally over all 32 lessons, quizzes, and Java code examples with **zero API tokens and no API key required**.\n\nAsk anything about Large Language Models, Retrieval-Augmented Generation, interview questions, exam summaries, or Spring Boot examples.',
      createdAt: new Date().toISOString(),
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && initialPrompt) {
      setInput(initialPrompt);
      onClearInitialPrompt();
    }
  }, [open, initialPrompt, onClearInitialPrompt]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  if (!open) return null;

  const handleSubmit = async (promptOverride?: string, modeOverride?: AssistantMode) => {
    const prompt = (promptOverride ?? input).trim();
    const activeMode = modeOverride ?? mode;
    if (!prompt || loading) return;

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      mode: activeMode,
      topicTitle: currentTopicTitle,
      content: prompt,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!promptOverride) setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          mode: activeMode,
          topicTitle: currentTopicTitle,
        }),
      });

      const data = (await response.json()) as { answer?: string; error?: string };

      if (!response.ok || !data.answer) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            isError: true,
            content:
              data.error ||
              'Unable to reach the AI Study Assistant right now. Please try again shortly.',
            createdAt: new Date().toISOString(),
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          mode: activeMode,
          content: data.answer!,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          isError: true,
          content: 'Network error while contacting the backend assistant endpoint. Please try again.',
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: 'welcome-reset',
        role: 'assistant',
        content: 'Conversation cleared. Ask your next question about LLMs, RAG, or Spring Boot!',
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print" role="dialog" aria-modal="true" aria-label="AI Study Assistant">
      <div className="absolute inset-0 bg-black/35" onClick={onClose} />

      <section className="relative z-10 w-full max-w-[520px] h-full bg-white shadow-2xl flex flex-col border-l border-[#ece7e1]">
        {/* Header */}
        <header className="px-5 py-4 bg-[#ff8c00] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base font-bold leading-tight">Study Assistant (Free · 0 Tokens)</h2>
              <p className="text-xs text-white/90 truncate">
                {currentTopicTitle ? `Context: ${currentTopicTitle}` : 'Built-in notes search · No API key needed'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleClear}
              className="p-2 rounded-lg text-white/90 hover:bg-white/15 transition-colors cursor-pointer"
              aria-label="Clear chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-white hover:bg-white/15 transition-colors cursor-pointer"
              aria-label="Close AI assistant"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Mode bar */}
        <div className="px-4 py-3 border-b border-[#ece7e1] bg-[#fcfbfa] space-y-2 shrink-0">
          <div className="flex flex-wrap gap-1.5">
            {STUDY_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  mode === m.id
                    ? 'bg-[#ff8c00] text-white font-semibold'
                    : 'bg-white border border-[#e6dfd6] text-[#404040] hover:border-[#ff8c00]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              const preset = STUDY_MODES.find((m) => m.id === mode);
              if (preset) handleSubmit(preset.sample, preset.id);
            }}
            className="text-xs text-[#c45f00] hover:underline cursor-pointer text-left"
          >
            Try prompt: “{STUDY_MODES.find((m) => m.id === mode)?.sample}”
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto slim-scroll p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm ${
                  msg.role === 'user'
                    ? 'bg-[#ff8c00] text-white'
                    : msg.isError
                    ? 'bg-[#fdf0ee] border border-[#e8beb7] text-[#9b2c1d]'
                    : 'bg-[#faf7f4] border border-[#ece7e1] text-[#292929]'
                }`}
              >
                {msg.role === 'user' ? (
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                ) : (
                  <MarkdownContent content={msg.content} />
                )}
              </div>
            </div>
          ))}

          {loading ? (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl px-4 py-3 bg-[#fff4e6] border border-[#f5d8b8] text-sm text-[#c45f00]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Thinking...</span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="p-4 border-t border-[#ece7e1] bg-white shrink-0"
        >
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder="Ask about Transformers, RAG, Java code, or exams..."
              className="flex-1 resize-none px-3.5 py-2.5 text-sm rounded-xl border border-[#dfd8cf] bg-[#fcfbfa] text-[#292929] focus:outline-none focus:ring-2 focus:ring-[#ff8c00]/30 focus:border-[#ff8c00]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl text-white orange-gradient-btn disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shrink-0"
              aria-label="Send question"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
