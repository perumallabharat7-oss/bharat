import { ArrowRight, Bookmark, CheckCircle2 } from 'lucide-react';
import { MODULES, getTopicsByModule } from '../data/curriculum';
import { LearningTopic, ModuleId } from '../types/learning';

interface ModuleOverviewProps {
  moduleId: ModuleId;
  completedIds: string[];
  bookmarkedIds: string[];
  onSelectTopic: (topic: LearningTopic) => void;
}

export function ModuleOverview({
  moduleId,
  completedIds,
  bookmarkedIds,
  onSelectTopic,
}: ModuleOverviewProps) {
  const mod = MODULES.find((m) => m.id === moduleId)!;
  const topics = getTopicsByModule(moduleId);
  const doneCount = topics.filter((t) => completedIds.includes(t.id)).length;
  const pct = Math.round((doneCount / topics.length) * 100);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-[#fff4e6] border border-[#f5d8b8] overflow-hidden grid lg:grid-cols-[1.2fr_0.8fr] items-stretch">
        <div className="p-6 md:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="text-xs font-mono tabular-nums text-[#b55800]">
              {mod.topicCount} Lessons · {mod.estimatedMinutes} min · {doneCount}/{mod.topicCount} completed ({pct}%)
            </div>
            <h1 className="text-3xl font-bold text-[#292929]">{mod.title}</h1>
            <p className="text-[15px] text-[#524c45] leading-relaxed">{mod.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectTopic(topics.find((t) => !completedIds.includes(t.id)) ?? topics[0])}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white orange-gradient-btn rounded-lg cursor-pointer"
            >
              <span>{doneCount > 0 ? 'Continue Module' : 'Start Lesson 01'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="bg-white min-h-[200px]">
          <img
            src={mod.bannerImage}
            alt={mod.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-4">
        {topics.map((topic) => {
          const isDone = completedIds.includes(topic.id);
          const isSaved = bookmarkedIds.includes(topic.id);
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => onSelectTopic(topic)}
              className="rounded-xl bg-white border border-[#ece7e1] hover:border-[#f2c48c] hover:shadow-sm p-5 text-left transition-all flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums text-[#737373]">
                  <span>
                    Lesson {String(topic.order).padStart(2, '0')} · {topic.difficulty} · {topic.readTimeMinutes} min
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {isSaved ? <Bookmark className="w-3.5 h-3.5 fill-[#ff8c00] text-[#ff8c00]" /> : null}
                    {isDone ? <CheckCircle2 className="w-4 h-4 text-[#1f7a4c]" /> : null}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#292929] leading-snug">{topic.title}</h2>
                <p className="text-sm text-[#5c5c5c] leading-relaxed line-clamp-2">{topic.summary}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#c45f00]">
                <span>Read Notes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          );
        })}
      </section>
    </div>
  );
}
