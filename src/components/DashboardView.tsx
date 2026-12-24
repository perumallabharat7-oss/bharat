import { ArrowRight, BookOpen, Bookmark, CheckCircle2, Code2, FileText, HelpCircle, Upload } from 'lucide-react';
import { ALL_TOPICS, MODULES, getTopicById } from '../data/curriculum';
import { LearningTopic, NavPage, StudentState } from '../types/learning';
import { FileUploadSection } from './FileUploadSection';

interface DashboardViewProps {
  state: StudentState;
  onSelectTopic: (topic: LearningTopic) => void;
  onNavigate: (page: NavPage) => void;
  onOpenAssistant: (presetPrompt?: string) => void;
  onOpenPdfLibrary: () => void;
}

export function DashboardView({
  state,
  onSelectTopic,
  onNavigate,
  onOpenAssistant,
  onOpenPdfLibrary,
}: DashboardViewProps) {
  const totalTopics = ALL_TOPICS.length;
  const completedCount = state.completedTopicIds.length;
  const progressPercent = Math.round((completedCount / totalTopics) * 100);
  const llmCompleted = ALL_TOPICS.filter(
    (t) => t.moduleId === 'llm' && state.completedTopicIds.includes(t.id)
  ).length;
  const ragCompleted = ALL_TOPICS.filter(
    (t) => t.moduleId === 'rag' && state.completedTopicIds.includes(t.id)
  ).length;

  const recentTopics = state.recentlyViewedTopicIds
    .map((id) => getTopicById(id))
    .filter((t): t is LearningTopic => Boolean(t))
    .slice(0, 4);

  const continueTopic = recentTopics[0] ?? ALL_TOPICS.find((t) => !state.completedTopicIds.includes(t.id)) ?? ALL_TOPICS[0];

  const latestQuiz = state.quizAttempts[0];

  return (
    <div className="space-y-8 md:space-y-10">
      {/* Hero split banner */}
      <section className="rounded-2xl bg-[#fff4e6] border border-[#f5d8b8] overflow-hidden grid lg:grid-cols-[1.15fr_0.85fr] items-stretch">
        <div className="p-6 md:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#b55800]">
              Student Learning Dashboard · 2 Core Modules · 32 Guided Lessons
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#292929] leading-tight">
              Welcome back, {state.studentName}. Master LLMs and RAG step by step.
            </h1>
            <p className="text-[15px] md:text-base text-[#524c45] leading-relaxed max-w-[58ch]">
              100% free with zero API tokens required. Explore structured lecture notes covering Transformer fundamentals, Retrieval-Augmented Generation, Java Spring Boot examples, practice quizzes, portable PDF exports, and a built-in study assistant.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectTopic(continueTopic)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white orange-gradient-btn rounded-lg shadow-sm transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <span>{completedCount > 0 ? 'Continue Learning' : 'Start First Lesson'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenAssistant('Give me a quick 5-step study plan for learning LLM and RAG for college exams.')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#c45f00] bg-white hover:bg-[#ffecd6] border border-[#f0caa0] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Ask Study Assistant</span>
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('file-upload-section')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#292929] bg-white hover:border-[#ff8c00] border border-[#e6d5c1] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-4 h-4 text-[#e87500]" />
              <span>Upload Files</span>
            </button>
          </div>
        </div>

        <div className="relative bg-white min-h-[220px] lg:min-h-full">
          <img
            src="/src/assets/images/hero_llm_rag_study_1798094197958.jpg"
            alt="Illustration showing transformer neural network layers connected to a document retrieval index"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Progress & Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Course progress summary">
        <div className="rounded-xl bg-white border border-[#ece7e1] p-5 space-y-2">
          <div className="text-xs text-[#737373]">Overall Progress</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#292929]">
            {progressPercent}%
          </div>
          <div className="h-1.5 rounded-full bg-[#f3ede6] overflow-hidden">
            <div
              className="h-full bg-[#ff8c00] rounded-full transition-transform origin-left duration-300"
              style={{ transform: `scaleX(${progressPercent / 100})` }}
            />
          </div>
        </div>

        <div className="rounded-xl bg-white border border-[#ece7e1] p-5 space-y-1">
          <div className="text-xs text-[#737373]">Completed Topics</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#292929]">
            {completedCount} <span className="text-sm font-normal text-[#737373]">/ {totalTopics}</span>
          </div>
          <div className="text-xs text-[#5c5c5c]">Across 2 learning modules</div>
        </div>

        <div className="rounded-xl bg-white border border-[#ece7e1] p-5 space-y-1">
          <div className="text-xs text-[#737373]">Bookmarked Notes</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#292929]">
            {state.bookmarkedTopicIds.length}
          </div>
          <div className="text-xs text-[#5c5c5c]">Saved for quick revision</div>
        </div>

        <div className="rounded-xl bg-white border border-[#ece7e1] p-5 space-y-1">
          <div className="text-xs text-[#737373]">Latest Quiz Score</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#292929]">
            {latestQuiz ? `${latestQuiz.percentage}%` : '—'}
          </div>
          <div className="text-xs text-[#5c5c5c]">
            {latestQuiz ? `${latestQuiz.score}/${latestQuiz.total} correct` : 'No attempts yet'}
          </div>
        </div>
      </section>

      {/* Learning Modules Showcase */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#292929]">Core Learning Modules</h2>
            <p className="text-sm text-[#5c5c5c] mt-1">
              Work sequentially from neural foundations to production RAG engineering.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {MODULES.map((mod) => {
            const done = mod.id === 'llm' ? llmCompleted : ragCompleted;
            const pct = Math.round((done / mod.topicCount) * 100);
            return (
              <article
                key={mod.id}
                className="rounded-2xl bg-white border border-[#ece7e1] overflow-hidden flex flex-col hover:shadow-md transition-shadow duration-200"
              >
                <div className="aspect-[16/9] bg-[#fff4e6] overflow-hidden border-b border-[#ece7e1]">
                  <img
                    src={mod.bannerImage}
                    alt={`${mod.title} technical illustration`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                  <div className="space-y-2">
                    <div className="text-xs text-[#737373] font-mono tabular-nums">
                      {mod.topicCount} lessons · {mod.estimatedMinutes} min total · {done}/{mod.topicCount} completed
                    </div>
                    <h3 className="text-xl font-bold text-[#292929]">{mod.title}</h3>
                    <p className="text-sm text-[#5c5c5c] leading-relaxed">{mod.description}</p>
                  </div>

                  <div className="space-y-3">
                    <div className="h-1.5 rounded-full bg-[#f3ede6] overflow-hidden">
                      <div
                        className="h-full bg-[#ff8c00] rounded-full transition-transform origin-left duration-300"
                        style={{ transform: `scaleX(${pct / 100})` }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(mod.id)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white orange-gradient-btn rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Open {mod.shortTitle}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recently Viewed + Quick Navigation */}
      <section className="grid lg:grid-cols-[1.35fr_0.65fr] gap-6">
        <div className="rounded-2xl bg-white border border-[#ece7e1] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#292929]">Recently Viewed Topics</h2>
            <span className="text-xs text-[#737373]">Click any topic to resume</span>
          </div>

          {recentTopics.length === 0 ? (
            <div className="rounded-xl bg-[#faf7f4] border border-dashed border-[#e5dcd0] p-6 text-sm text-[#5c5c5c]">
              You have not opened any notes yet. Start with{' '}
              <button
                type="button"
                onClick={() => onSelectTopic(ALL_TOPICS[0])}
                className="font-semibold text-[#c45f00] underline cursor-pointer"
              >
                01. Introduction to Large Language Models
              </button>
              .
            </div>
          ) : (
            <div className="divide-y divide-[#f1ece6]">
              {recentTopics.map((topic) => {
                const isDone = state.completedTopicIds.includes(topic.id);
                const isSaved = state.bookmarkedTopicIds.includes(topic.id);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => onSelectTopic(topic)}
                    className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-[#fffaf4] -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs text-[#737373] font-mono tabular-nums">
                        {topic.moduleId.toUpperCase()} · Lesson {String(topic.order).padStart(2, '0')} · {topic.readTimeMinutes} min
                      </div>
                      <div className="text-sm font-semibold text-[#292929] truncate mt-0.5">{topic.title}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isSaved ? <Bookmark className="w-4 h-4 fill-[#ff8c00] text-[#ff8c00]" /> : null}
                      {isDone ? <CheckCircle2 className="w-4 h-4 text-[#1f7a4c]" /> : <ArrowRight className="w-4 h-4 text-[#a39a90]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white border border-[#ece7e1] p-6 space-y-3">
          <h2 className="text-lg font-bold text-[#292929]">Quick Navigation</h2>
          <div className="space-y-2.5">
            {[
              { icon: BookOpen, label: 'Browse LLM Notes (14 topics)', page: 'llm' as NavPage },
              { icon: BookOpen, label: 'Browse RAG Notes (18 topics)', page: 'rag' as NavPage },
              { icon: Code2, label: 'Java & Spring Boot Examples', page: 'examples' as NavPage },
              { icon: HelpCircle, label: 'Take Practice MCQ Quiz', page: 'quiz' as NavPage },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onNavigate(item.page)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[#ece7e1] hover:border-[#f2c48c] hover:bg-[#fff4e6]/50 text-sm font-medium text-[#292929] transition-colors cursor-pointer text-left"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-[#e87500] shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#a39a90] shrink-0" />
                </button>
              );
            })}
            <button
              type="button"
              onClick={onOpenPdfLibrary}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[#f2c48c] bg-[#fff4e6]/60 hover:bg-[#fff4e6] text-sm font-semibold text-[#c45f00] transition-colors cursor-pointer text-left"
            >
              <span className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-[#e87500] shrink-0" />
                <span>PDF Export &amp; Stored Library</span>
              </span>
              <ArrowRight className="w-4 h-4 text-[#c45f00] shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* Direct File Upload & Cross-Device Sharing */}
      <FileUploadSection compact />
    </div>
  );
}
