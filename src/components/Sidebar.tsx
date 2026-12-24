import { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, FileText, Search, X } from 'lucide-react';
import { ALL_TOPICS } from '../data/curriculum';
import { LearningTopic, NavPage } from '../types/learning';

type SidebarFilter = 'all' | 'llm' | 'rag' | 'saved';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  selectedTopicId: string | null;
  activePage: NavPage;
  completedIds: string[];
  bookmarkedIds: string[];
  onSelectTopic: (topic: LearningTopic) => void;
  onNavigate: (page: NavPage) => void;
  onOpenPdfLibrary: () => void;
}

export function Sidebar({
  open,
  onClose,
  selectedTopicId,
  activePage,
  completedIds,
  bookmarkedIds,
  onSelectTopic,
  onNavigate,
  onOpenPdfLibrary,
}: SidebarProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SidebarFilter>('all');

  const completionPct = Math.round((completedIds.length / ALL_TOPICS.length) * 100);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_TOPICS.filter((topic) => {
      if (filter === 'llm' && topic.moduleId !== 'llm') return false;
      if (filter === 'rag' && topic.moduleId !== 'rag') return false;
      if (filter === 'saved' && !bookmarkedIds.includes(topic.id)) return false;
      if (!q) return true;
      return (
        topic.title.toLowerCase().includes(q) ||
        topic.subtitle.toLowerCase().includes(q) ||
        topic.summary.toLowerCase().includes(q)
      );
    });
  }, [query, filter, bookmarkedIds]);

  const llmItems = filteredTopics.filter((t) => t.moduleId === 'llm');
  const ragItems = filteredTopics.filter((t) => t.moduleId === 'rag');

  const renderGroup = (title: string, items: LearningTopic[]) => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-1">
        <div className="px-2.5 pt-3 pb-1 text-xs font-semibold text-[#737373]">{title}</div>
        {items.map((topic) => {
          const isSelected = selectedTopicId === topic.id && (activePage === 'llm' || activePage === 'rag');
          const isDone = completedIds.includes(topic.id);
          const isSaved = bookmarkedIds.includes(topic.id);
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => {
                onSelectTopic(topic);
                onClose();
              }}
              className={`w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#fff4e6] text-[#c45f00]'
                  : 'text-[#292929] hover:bg-[#f7f4f0]'
              }`}
            >
              <span className="mt-0.5 shrink-0 font-mono text-[11px] tabular-nums text-[#737373] w-5">
                {String(topic.order).padStart(2, '0')}
              </span>
              <span className={`text-[13px] leading-snug flex-1 ${isSelected ? 'font-semibold' : 'font-medium'}`}>
                {topic.title}
              </span>
              <span className="flex items-center gap-1 mt-0.5 shrink-0">
                {isSaved ? <Bookmark className="w-3.5 h-3.5 fill-[#ff8c00] text-[#ff8c00]" aria-label="Bookmarked" /> : null}
                {isDone ? <CheckCircle2 className="w-3.5 h-3.5 text-[#1f7a4c]" aria-label="Completed" /> : null}
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  const sidebarBody = (
    <div className="flex flex-col h-full bg-white border-r border-[#ece7e1]">
      <div className="p-4 border-b border-[#ece7e1] space-y-3">
        <div className="flex items-center justify-between lg:hidden">
          <span className="text-sm font-semibold text-[#292929]">Study Curriculum</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#5c5c5c] hover:bg-[#f5f2ee] cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile quick page nav */}
        <div className="grid grid-cols-5 gap-1 md:hidden">
          {(['dashboard', 'llm', 'rag', 'examples', 'quiz'] as NavPage[]).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => {
                onNavigate(page);
                onClose();
              }}
              className={`py-1.5 text-[11px] font-medium rounded-md capitalize cursor-pointer ${
                activePage === page ? 'bg-[#ff8c00] text-white' : 'bg-[#f7f4f0] text-[#5c5c5c]'
              }`}
            >
              {page === 'dashboard' ? 'Home' : page}
            </button>
          ))}
        </div>

        {/* Progress meter */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#5c5c5c]">
            <span>Course progress</span>
            <span className="font-mono tabular-nums font-semibold text-[#292929]">
              {completedIds.length}/{ALL_TOPICS.length} · {completionPct}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#f3ede6] overflow-hidden">
            <div
              className="h-full bg-[#ff8c00] rounded-full transition-transform origin-left duration-300"
              style={{ transform: `scaleX(${completionPct / 100})` }}
            />
          </div>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 32 topics..."
            aria-label="Search learning notes"
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#e6dfd6] bg-[#fcfbfa] text-[#292929] placeholder:text-[#8a8a8a] focus:outline-none focus:ring-2 focus:ring-[#ff8c00]/30 focus:border-[#ff8c00]"
          />
        </div>

        {/* Segmented filter buttons */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-[#f5f2ee] rounded-lg">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'llm', label: 'LLM' },
              { id: 'rag', label: 'RAG' },
              { id: 'saved', label: `Saved` },
            ] as { id: SidebarFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-[#c45f00] shadow-sm font-semibold'
                  : 'text-[#5c5c5c] hover:text-[#292929]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto slim-scroll px-2 pb-4" aria-label="Curriculum topics">
        {filteredTopics.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-[#737373]">
            {filter === 'saved'
              ? 'No bookmarked topics yet. Click Bookmark on any note to save it here.'
              : 'No topics matched your search.'}
          </div>
        ) : (
          <>
            {renderGroup('LLM Module (14)', llmItems)}
            {renderGroup('RAG Module (18)', ragItems)}
          </>
        )}
      </nav>

      <div className="p-3 border-t border-[#ece7e1] bg-[#fcfbfa]">
        <button
          type="button"
          onClick={() => {
            onOpenPdfLibrary();
            onClose();
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#c45f00] bg-[#fff4e6] hover:bg-[#ffe8cc] border border-[#f2c48c] rounded-lg transition-colors cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>PDF Export &amp; Files</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[280px] shrink-0 sticky top-16 h-[calc(100vh-4rem)] no-print">
        {sidebarBody}
      </aside>

      {/* Mobile slide-over drawer */}
      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden no-print" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/40" onClick={onClose} />
          <div className="relative z-10 w-[290px] max-w-[85vw] h-full shadow-xl">{sidebarBody}</div>
        </div>
      ) : null}
    </>
  );
}
