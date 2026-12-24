import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Printer,
  Share2,
  Sparkles,
} from 'lucide-react';
import { getAdjacentTopics } from '../data/curriculum';
import { LearningTopic } from '../types/learning';
import {
  SharedPdfInfo,
  createSharedPdfLink,
  downloadTopicsPdf,
} from '../utils/pdfExport';
import { CodeBlock } from './CodeBlock';
import { InteractiveDiagram } from './InteractiveDiagrams';
import { SharePdfDialog } from './SharePdfDialog';

interface TopicReaderProps {
  topic: LearningTopic;
  isCompleted: boolean;
  isBookmarked: boolean;
  onToggleComplete: (topicId: string) => void;
  onToggleBookmark: (topicId: string) => void;
  onSelectTopic: (topic: LearningTopic) => void;
  onAskAi: (prompt: string, topicTitle: string) => void;
}

function downloadTopicNotesFile(topic: LearningTopic) {
  const lines: string[] = [
    `# ${topic.moduleId.toUpperCase()} Lesson ${String(topic.order).padStart(2, '0')}: ${topic.title}`,
    '',
    topic.subtitle,
    '',
    `Difficulty: ${topic.difficulty} | Read Time: ${topic.readTimeMinutes} minutes`,
    '',
    '## Summary',
    topic.summary,
    '',
    '## Everyday Analogy',
    topic.analogy,
    '',
  ];

  if (topic.keyFormula) {
    lines.push('## Key Formula', `${topic.keyFormula.label}: ${topic.keyFormula.expression}`, topic.keyFormula.note, '');
  }

  for (const sec of topic.sections) {
    lines.push(`## ${sec.heading}`, sec.body, '');
    if (sec.bullets) {
      for (const b of sec.bullets) lines.push(`- ${b}`);
      lines.push('');
    }
    if (sec.code) {
      lines.push(`\`\`\`${sec.code.language}`, sec.code.snippet, '```', '');
    }
  }

  lines.push('## Key Exam Takeaways');
  for (const t of topic.takeaways) lines.push(`- ${t}`);
  lines.push('', '## Practice Exam Question', `Q: ${topic.examQuestion.prompt}`, `A: ${topic.examQuestion.answer}`, '');

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${topic.id}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function TopicReader({
  topic,
  isCompleted,
  isBookmarked,
  onToggleComplete,
  onToggleBookmark,
  onSelectTopic,
  onAskAi,
}: TopicReaderProps) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);
  const [sharingBusy, setSharingBusy] = useState(false);
  const [shareInfo, setShareInfo] = useState<SharedPdfInfo | null>(null);
  const { prev, next } = getAdjacentTopics(topic.id);

  const handleDownloadPdf = () => {
    downloadTopicsPdf([topic], topic.title, `${topic.id}.pdf`);
    setPdfNotice(`Saved ${topic.id}.pdf — ready for Google Drive, Files, Adobe Acrobat, or any PDF app.`);
    window.setTimeout(() => setPdfNotice(null), 4500);
  };

  const handleSharePdf = async () => {
    if (sharingBusy) return;
    setSharingBusy(true);
    setPdfNotice(null);
    try {
      const info = await createSharedPdfLink([topic], topic.title, `${topic.id}.pdf`, 'Lesson PDF');
      setShareInfo(info);
    } catch (err) {
      setPdfNotice(err instanceof Error ? err.message : 'Unable to create share link right now.');
    } finally {
      setSharingBusy(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <article className="max-w-[880px] mx-auto space-y-8">
      {/* Header block */}
      <header className="space-y-4 pb-6 border-b border-[#ece7e1]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#737373] font-mono tabular-nums">
          <span>{topic.moduleId === 'llm' ? 'LLM Module' : 'RAG Module'}</span>
          <span aria-hidden="true">·</span>
          <span>Lesson {String(topic.order).padStart(2, '0')}</span>
          <span aria-hidden="true">·</span>
          <span>{topic.difficulty}</span>
          <span aria-hidden="true">·</span>
          <span>{topic.readTimeMinutes} min read</span>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#292929] leading-tight">
          {topic.title}
        </h1>
        <p className="text-base md:text-lg text-[#5c5c5c] leading-relaxed">{topic.subtitle}</p>

        {/* Action bar */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 no-print">
          <button
            type="button"
            onClick={() => onToggleComplete(topic.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              isCompleted
                ? 'bg-[#e9f5ee] text-[#1f7a4c] border border-[#b9dfc9]'
                : 'text-white orange-gradient-btn'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark(topic.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs md:text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              isBookmarked
                ? 'bg-[#fff4e6] border-[#f2c48c] text-[#c45f00]'
                : 'bg-white border-[#e6dfd6] text-[#292929] hover:border-[#ff8c00]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-[#ff8c00] text-[#ff8c00]' : ''}`} />
            <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs md:text-sm font-medium rounded-lg border border-[#e6dfd6] bg-white hover:border-[#ff8c00] text-[#292929] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            disabled={sharingBusy}
            onClick={handleSharePdf}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs md:text-sm font-medium rounded-lg border border-[#f2c48c] bg-[#fff4e6] hover:bg-[#ffe8cc] text-[#c45f00] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Share2 className="w-4 h-4" />
            <span>{sharingBusy ? 'Preparing…' : 'Share PDF'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs md:text-sm font-medium rounded-lg border border-[#e6dfd6] bg-white hover:border-[#ff8c00] text-[#292929] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={() => downloadTopicNotesFile(topic)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs md:text-sm font-medium rounded-lg border border-[#e6dfd6] bg-white hover:border-[#ff8c00] text-[#292929] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Markdown</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onAskAi(
                `Explain "${topic.title}" in simple beginner language with one real-world software example.`,
                topic.title
              )
            }
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs md:text-sm font-medium rounded-lg bg-[#fff4e6] text-[#c45f00] hover:bg-[#ffe8cc] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            <span>Ask AI</span>
          </button>
        </div>

        {pdfNotice ? (
          <div className="rounded-lg bg-[#fff4e6] border border-[#f2c48c] px-3.5 py-2 text-xs text-[#8a4200] no-print">
            {pdfNotice}
          </div>
        ) : null}
      </header>

      {/* Summary & Analogy */}
      <section className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-white border border-[#ece7e1] p-5 space-y-2">
          <div className="text-xs font-semibold text-[#c45f00]">Core Definition</div>
          <p className="text-[14.5px] leading-relaxed text-[#292929]">{topic.summary}</p>
        </div>
        <div className="rounded-xl bg-[#fff4e6] border border-[#f5d8b8] p-5 space-y-2">
          <div className="text-xs font-semibold text-[#b55800]">Everyday Analogy</div>
          <p className="text-[14.5px] leading-relaxed text-[#3d342a]">{topic.analogy}</p>
        </div>
      </section>

      {/* Key Formula */}
      {topic.keyFormula ? (
        <section className="rounded-xl bg-[#faf8f5] border border-[#ece7e1] p-5 text-center space-y-1.5">
          <div className="text-xs font-medium text-[#737373]">{topic.keyFormula.label}</div>
          <div className="text-lg md:text-xl font-mono font-semibold text-[#292929] overflow-x-auto">
            {topic.keyFormula.expression}
          </div>
          <p className="text-xs text-[#5c5c5c]">{topic.keyFormula.note}</p>
        </section>
      ) : null}

      {/* Interactive Diagram */}
      {topic.diagram ? <InteractiveDiagram kind={topic.diagram} /> : null}

      {/* Detailed Sections */}
      <div className="space-y-8">
        {topic.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="text-2xl font-bold text-[#292929]">{section.heading}</h2>
            <p className="text-[15.5px] leading-[1.7] text-[#3a3a3a]">{section.body}</p>
            {section.bullets ? (
              <ul className="space-y-2 pl-5 list-disc text-[15px] leading-relaxed text-[#3a3a3a]">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            ) : null}
            {section.code ? (
              <div className="pt-2">
                <CodeBlock
                  code={section.code.snippet}
                  label={section.code.label}
                  language={section.code.language}
                />
              </div>
            ) : null}
            {section.callout ? (
              <div className="rounded-xl bg-[#fff4e6]/80 border border-[#f5d8b8] p-4 space-y-1">
                <div className="text-xs font-semibold text-[#b55800]">{section.callout.title}</div>
                <p className="text-sm text-[#3d342a] leading-relaxed">{section.callout.text}</p>
              </div>
            ) : null}
          </section>
        ))}
      </div>

      {/* Key Takeaways */}
      <section className="rounded-2xl bg-white border border-[#ece7e1] p-6 space-y-3">
        <h2 className="text-lg font-bold text-[#292929]">Key Exam Takeaways</h2>
        <ul className="space-y-2">
          {topic.takeaways.map((point) => (
            <li key={point} className="flex items-start gap-2.5 text-[14.5px] text-[#3a3a3a]">
              <CheckCircle2 className="w-4 h-4 text-[#ff8c00] shrink-0 mt-1" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Self-check Exam Question */}
      <section className="rounded-2xl bg-[#faf8f5] border border-[#ece7e1] p-6 space-y-3">
        <div className="text-xs font-semibold text-[#c45f00]">Check Your Understanding</div>
        <p className="text-[15px] font-medium text-[#292929]">{topic.examQuestion.prompt}</p>
        <button
          type="button"
          onClick={() => setShowAnswer((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c45f00] hover:underline cursor-pointer no-print"
        >
          {showAnswer ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span>{showAnswer ? 'Hide Sample Answer' : 'Reveal Sample Answer'}</span>
        </button>
        {showAnswer ? (
          <p className="text-sm leading-relaxed text-[#3a3a3a] pt-1 border-t border-[#e8e1d8]">
            {topic.examQuestion.answer}
          </p>
        ) : null}
      </section>

      {/* Previous / Next Navigation */}
      <nav
        className="grid sm:grid-cols-2 gap-4 pt-6 border-t border-[#ece7e1] no-print"
        aria-label="Lesson navigation"
      >
        {prev ? (
          <button
            type="button"
            onClick={() => {
              setShowAnswer(false);
              onSelectTopic(prev);
            }}
            className="rounded-xl border border-[#ece7e1] bg-white hover:border-[#ff8c00] p-4 text-left transition-colors cursor-pointer"
          >
            <div className="inline-flex items-center gap-1.5 text-xs text-[#737373]">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous Topic</span>
            </div>
            <div className="text-sm font-semibold text-[#292929] mt-1">{prev.title}</div>
          </button>
        ) : (
          <div />
        )}

        {next ? (
          <button
            type="button"
            onClick={() => {
              setShowAnswer(false);
              onSelectTopic(next);
            }}
            className="rounded-xl border border-[#ece7e1] bg-white hover:border-[#ff8c00] p-4 text-right transition-colors cursor-pointer"
          >
            <div className="inline-flex items-center gap-1.5 text-xs text-[#737373]">
              <span>Next Topic</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="text-sm font-semibold text-[#292929] mt-1">{next.title}</div>
          </button>
        ) : null}
      </nav>

      <SharePdfDialog
        open={Boolean(shareInfo)}
        onClose={() => setShareInfo(null)}
        record={shareInfo?.file ?? null}
        shareUrl={shareInfo?.shareUrl ?? ''}
        viewUrl={shareInfo?.viewUrl ?? ''}
        downloadUrl={shareInfo?.downloadUrl ?? ''}
      />
    </article>
  );
}
