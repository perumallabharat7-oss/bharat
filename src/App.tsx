import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AiAssistantPanel } from './components/AiAssistantPanel';
import { DashboardView } from './components/DashboardView';
import { ModuleOverview } from './components/ModuleOverview';
import { PdfLibraryModal } from './components/PdfLibraryModal';
import { PracticalExamplesView } from './components/PracticalExamplesView';
import { QuizView } from './components/QuizView';
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { TopicReader } from './components/TopicReader';
import { getTopicById } from './data/curriculum';
import { LearningTopic, NavPage, StudentState } from './types/learning';

const LOCAL_STORAGE_KEY = 'llm_rag_student_state_v1';

const EMPTY_STATE: StudentState = {
  studentName: 'Student',
  completedTopicIds: [],
  bookmarkedTopicIds: [],
  recentlyViewedTopicIds: [],
  quizAttempts: [],
};

function loadLocalState(): StudentState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<StudentState>;
    return {
      studentName: parsed.studentName || 'Student',
      completedTopicIds: Array.isArray(parsed.completedTopicIds) ? parsed.completedTopicIds : [],
      bookmarkedTopicIds: Array.isArray(parsed.bookmarkedTopicIds) ? parsed.bookmarkedTopicIds : [],
      recentlyViewedTopicIds: Array.isArray(parsed.recentlyViewedTopicIds) ? parsed.recentlyViewedTopicIds : [],
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
    };
  } catch {
    return EMPTY_STATE;
  }
}

function saveLocalState(next: StudentState) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [pdfLibraryOpen, setPdfLibraryOpen] = useState(false);
  const [assistantPrompt, setAssistantPrompt] = useState<string | undefined>(undefined);
  const [state, setState] = useState<StudentState>(() => loadLocalState());

  // Sync student state from Express backend on mount
  useEffect(() => {
    let active = true;
    fetch('/api/state')
      .then((res) => (res.ok ? res.json() : null))
      .then((serverState: StudentState | null) => {
        if (active && serverState) {
          setState(serverState);
          saveLocalState(serverState);
        }
      })
      .catch(() => {
        // Keep local state if server state is temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedTopic = selectedTopicId ? getTopicById(selectedTopicId) : undefined;

  const handleNavigate = (page: NavPage) => {
    setActivePage(page);
    if (page === 'llm' || page === 'rag') {
      setSelectedTopicId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTopic = useCallback((topic: LearningTopic) => {
    setSelectedTopicId(topic.id);
    setActivePage(topic.moduleId);
    setState((prev) => {
      const next: StudentState = {
        ...prev,
        recentlyViewedTopicIds: [
          topic.id,
          ...prev.recentlyViewedTopicIds.filter((id) => id !== topic.id),
        ].slice(0, 6),
      };
      saveLocalState(next);
      return next;
    });
    fetch('/api/progress/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topicId: topic.id }),
    }).catch(() => {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleComplete = async (topicId: string) => {
    setState((prev) => {
      const exists = prev.completedTopicIds.includes(topicId);
      const next: StudentState = {
        ...prev,
        completedTopicIds: exists
          ? prev.completedTopicIds.filter((id) => id !== topicId)
          : [...prev.completedTopicIds, topicId],
      };
      saveLocalState(next);
      return next;
    });
    try {
      const res = await fetch('/api/progress/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId }),
      });
      if (res.ok) {
        const updated = (await res.json()) as StudentState;
        setState(updated);
        saveLocalState(updated);
      }
    } catch {
      // Optimistic local state preserved
    }
  };

  const handleToggleBookmark = async (topicId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedTopicIds.includes(topicId);
      const next: StudentState = {
        ...prev,
        bookmarkedTopicIds: exists
          ? prev.bookmarkedTopicIds.filter((id) => id !== topicId)
          : [...prev.bookmarkedTopicIds, topicId],
      };
      saveLocalState(next);
      return next;
    });
    try {
      const res = await fetch('/api/bookmarks/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId }),
      });
      if (res.ok) {
        const updated = (await res.json()) as StudentState;
        setState(updated);
        saveLocalState(updated);
      }
    } catch {
      // Optimistic local state preserved
    }
  };

  const handleQuizSubmitted = async (
    track: 'all' | 'llm' | 'rag' | 'springboot',
    score: number,
    total: number
  ) => {
    try {
      const res = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ track, score, total }),
      });
      if (res.ok) {
        const payload = (await res.json()) as { state: StudentState };
        setState(payload.state);
        saveLocalState(payload.state);
        return;
      }
    } catch {
      // Fallback below
    }
    setState((prev) => {
      const next: StudentState = {
        ...prev,
        quizAttempts: [
          {
            id: `local-${Date.now()}`,
            track,
            score,
            total,
            percentage: Math.round((score / total) * 100),
            submittedAt: new Date().toISOString(),
          },
          ...prev.quizAttempts,
        ].slice(0, 20),
      };
      saveLocalState(next);
      return next;
    });
  };

  const handleOpenAssistant = (presetPrompt?: string) => {
    if (presetPrompt) setAssistantPrompt(presetPrompt);
    setAssistantOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fcfbfa]">
      <TopNav
        activePage={activePage}
        onNavigate={handleNavigate}
        onOpenAssistant={() => handleOpenAssistant()}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />

      <div className="flex flex-1 max-w-[1440px] w-full mx-auto">
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          selectedTopicId={selectedTopicId}
          activePage={activePage}
          completedIds={state.completedTopicIds}
          bookmarkedIds={state.bookmarkedTopicIds}
          onSelectTopic={handleSelectTopic}
          onNavigate={handleNavigate}
          onOpenPdfLibrary={() => setPdfLibraryOpen(true)}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-6 md:py-8">
          {activePage === 'dashboard' && (
            <DashboardView
              state={state}
              onSelectTopic={handleSelectTopic}
              onNavigate={handleNavigate}
              onOpenAssistant={handleOpenAssistant}
              onOpenPdfLibrary={() => setPdfLibraryOpen(true)}
            />
          )}

          {(activePage === 'llm' || activePage === 'rag') && (
            selectedTopic && selectedTopic.moduleId === activePage ? (
              <div className="space-y-5">
                <button
                  type="button"
                  onClick={() => setSelectedTopicId(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5c5c5c] hover:text-[#c45f00] transition-colors cursor-pointer no-print"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to {activePage === 'llm' ? 'LLM Module' : 'RAG Module'} Overview</span>
                </button>
                <TopicReader
                  topic={selectedTopic}
                  isCompleted={state.completedTopicIds.includes(selectedTopic.id)}
                  isBookmarked={state.bookmarkedTopicIds.includes(selectedTopic.id)}
                  onToggleComplete={handleToggleComplete}
                  onToggleBookmark={handleToggleBookmark}
                  onSelectTopic={handleSelectTopic}
                  onAskAi={(prompt) => handleOpenAssistant(prompt)}
                />
              </div>
            ) : (
              <ModuleOverview
                moduleId={activePage}
                completedIds={state.completedTopicIds}
                bookmarkedIds={state.bookmarkedTopicIds}
                onSelectTopic={handleSelectTopic}
              />
            )
          )}

          {activePage === 'examples' && <PracticalExamplesView />}

          {activePage === 'quiz' && (
            <QuizView attempts={state.quizAttempts} onQuizSubmitted={handleQuizSubmitted} />
          )}

          <footer className="mt-14 pt-6 border-t border-[#ece7e1] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#737373] no-print">
            <span>LLM &amp; RAG Complete Student Learning Notes</span>
            <span>Java 17 · Spring Boot 3 · MySQL · Google Gemini API</span>
          </footer>
        </main>
      </div>

      <AiAssistantPanel
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        currentTopicTitle={selectedTopic?.title}
        initialPrompt={assistantPrompt}
        onClearInitialPrompt={() => setAssistantPrompt(undefined)}
      />

      <PdfLibraryModal
        open={pdfLibraryOpen}
        onClose={() => setPdfLibraryOpen(false)}
        bookmarkedTopicIds={state.bookmarkedTopicIds}
      />
    </div>
  );
}
