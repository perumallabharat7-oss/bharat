import { Menu, Sparkles } from 'lucide-react';
import { NavPage } from '../types/learning';

interface TopNavProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  onOpenAssistant: () => void;
  onToggleSidebar: () => void;
}

const NAV_ITEMS: { id: NavPage; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'llm', label: 'LLM' },
  { id: 'rag', label: 'RAG' },
  { id: 'examples', label: 'Examples' },
  { id: 'quiz', label: 'Quiz' },
];

export function TopNav({ activePage, onNavigate, onOpenAssistant, onToggleSidebar }: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-[#ff8c00] text-white shadow-sm no-print">
      <div className="h-full max-w-[1440px] mx-auto px-4 md:px-6 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single-line brand wordmark (+ mobile menu trigger) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-white hover:bg-white/15 transition-colors cursor-pointer"
            aria-label="Toggle curriculum menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            LLM &amp; RAG Notes
          </button>
        </div>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1.5 text-sm font-medium transition-opacity whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-white opacity-100' : 'text-white/85 hover:text-white hover:opacity-100'
                }`}
              >
                {item.label}
                {isActive ? (
                  <span className="block absolute left-0 right-0 -bottom-0.5 h-0.5 bg-white rounded-full" />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAssistant}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-semibold text-[#c45f00] bg-white hover:bg-[#fff4e6] rounded-lg transition-colors shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>AI Assistant</span>
          </button>
        </div>
      </div>
    </header>
  );
}
