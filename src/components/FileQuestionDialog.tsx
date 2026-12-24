import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, MessageSquareText, Send, X } from 'lucide-react';
import { StoredFileRecord } from '../types/learning';
import { MarkdownContent } from './MarkdownContent';

interface CitationItem {
  tag: string;
  filename: string;
  chunkIndex: number;
  score: number;
  excerpt: string;
}

interface QaTurn {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: CitationItem[];
  totalChunks?: number;
  isError?: boolean;
}

interface FileQuestionDialogProps {
  open: boolean;
  onClose: () => void;
  file: StoredFileRecord | null;
  searchAll?: boolean;
}

const STARTER_QUESTIONS = [
  'Summarize this file',
  'List key definitions and concepts',
  'Generate study questions from this file',
];

export function FileQuestionDialog({
  open,
  onClose,
  file,
  searchAll = false,
}: FileQuestionDialogProps) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [expandedTurn, setExpandedTurn] = useState<string | null>(null);
  const [turns, setTurns] = useState<QaTurn[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const label = searchAll ? 'all your uploaded files' : file?.originalName || 'this file';
    setTurns([
      {
        id: 'intro',
        role: 'assistant',
        content: `Ask any question about **${label}**. I read the actual text, split it into overlapping chunks, and give cited answers with **zero API tokens (100% free)**.`,
      },
    ]);
    setQuestion('');
    setExpandedTurn(null);
  }, [open, file?.id, searchAll]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [turns, loading]);

  if (!open || (!file && !searchAll)) return null;

  const handleAsk = async (promptOverride?: string) => {
    const q = (promptOverride ?? question).trim();
    if (!q || loading) return;

    const userTurn: QaTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
    };
    setTurns((prev) => [...prev, userTurn]);
    if (!promptOverride) setQuestion('');
    setLoading(true);

    try {
      const endpoint = searchAll ? '/api/files/ask-all' : `/api/files/${file!.id}/ask`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      });
      const data = (await res.json()) as {
        answer?: string;
        citations?: CitationItem[];
        totalChunks?: number;
        error?: string;
      };

      if (!res.ok || !data.answer) {
        setTurns((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            isError: true,
            content: data.error || 'Could not answer from this file.',
          },
        ]);
        return;
      }

      const id = `a-${Date.now()}`;
      setTurns((prev) => [
        ...prev,
        {
          id,
          role: 'assistant',
          content: data.answer!,
          citations: data.citations ?? [],
          totalChunks: data.totalChunks,
        },
      ]);
    } catch {
      setTurns((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          isError: true,
          content: 'Network error while reading this file. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Ask questions about uploaded file"
    >
      <div className="absolute inset-0 bg-black/45" onClick={onClose} />

      <section className="relative z-10 w-full max-w-[660px] h-[82vh] bg-white rounded-2xl border border-[#ece7e1] shadow-2xl flex flex-col overflow-hidden">
        <header className="px-5 py-4 bg-[#ff8c00] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <MessageSquareText className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-base font-bold leading-tight truncate">
                {searchAll ? 'Ask All Uploaded Files' : `Ask: ${file?.originalName}`}
              </h3>
              <p className="text-xs text-white/90">
                Free Local RAG · 0 Tokens · Answers cited directly from file text
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white hover:bg-white/15 cursor-pointer shrink-0"
            aria-label="Close file Q&A dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Quick starter prompts */}
        <div className="px-4 py-2.5 bg-[#fcfbfa] border-b border-[#ece7e1] flex flex-wrap gap-1.5 shrink-0">
          {STARTER_QUESTIONS.map((sq) => (
            <button
              key={sq}
              type="button"
              disabled={loading}
              onClick={() => handleAsk(sq)}
              className="px-2.5 py-1 text-xs font-medium text-[#c45f00] bg-[#fff4e6] hover:bg-[#ffe8cc] border border-[#f2c48c] rounded-md cursor-pointer disabled:opacity-50"
            >
              {sq}
            </button>
          ))}
        </div>

        {/* Conversation */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto slim-scroll p-4 space-y-4">
          {turns.map((turn) => (
            <div key={turn.id} className={`flex ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm space-y-2 ${
                  turn.role === 'user'
                    ? 'bg-[#ff8c00] text-white'
                    : turn.isError
                    ? 'bg-[#fdf0ee] border border-[#e8beb7] text-[#9b2c1d]'
                    : 'bg-[#faf7f4] border border-[#ece7e1] text-[#292929]'
                }`}
              >
                {turn.role === 'user' ? (
                  <p className="whitespace-pre-wrap leading-relaxed">{turn.content}</p>
                ) : (
                  <MarkdownContent content={turn.content} />
                )}

                {turn.citations && turn.citations.length > 0 ? (
                  <div className="pt-2 border-t border-[#e8e1d8]">
                    <button
                      type="button"
                      onClick={() => setExpandedTurn(expandedTurn === turn.id ? null : turn.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#c45f00] hover:underline cursor-pointer"
                    >
                      {expandedTurn === turn.id ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {expandedTurn === turn.id ? 'Hide' : 'View'} {turn.citations.length} source passage
                        {turn.citations.length > 1 ? 's' : ''}
                        {turn.totalChunks ? ` (${turn.totalChunks} chunks scanned)` : ''}
                      </span>
                    </button>
                    {expandedTurn === turn.id ? (
                      <div className="mt-2 space-y-2">
                        {turn.citations.map((c) => (
                          <div
                            key={`${c.tag}-${c.filename}-${c.chunkIndex}`}
                            className="rounded-lg bg-white border border-[#ece7e1] p-2.5 text-xs text-[#404040]"
                          >
                            <div className="font-mono text-[#c45f00] font-semibold mb-1">
                              [{c.tag}] {c.filename} · Chunk {c.chunkIndex}
                            </div>
                            <p className="leading-relaxed whitespace-pre-wrap">{c.excerpt}</p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          ))}

          {loading ? (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl px-4 py-3 bg-[#fff4e6] border border-[#f5d8b8] text-sm text-[#c45f00]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Searching file contents…</span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="p-4 border-t border-[#ece7e1] bg-white shrink-0"
        >
          <div className="flex items-end gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={
                searchAll
                  ? 'Ask a question across all uploaded files...'
                  : 'Ask a question about this uploaded file...'
              }
              className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-[#dfd8cf] bg-[#fcfbfa] text-[#292929] focus:outline-none focus:ring-2 focus:ring-[#ff8c00]/30 focus:border-[#ff8c00]"
            />
            <button
              type="submit"
              disabled={!question.trim() || loading}
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl text-white orange-gradient-btn disabled:opacity-45 cursor-pointer shrink-0"
              aria-label="Ask file question"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
