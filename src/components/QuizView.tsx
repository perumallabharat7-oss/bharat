import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { QuizAttempt } from '../types/learning';

type QuizTrack = 'all' | 'llm' | 'rag' | 'springboot';

interface QuizViewProps {
  attempts: QuizAttempt[];
  onQuizSubmitted: (track: QuizTrack, score: number, total: number) => Promise<void>;
}

export function QuizView({ attempts, onQuizSubmitted }: QuizViewProps) {
  const [track, setTrack] = useState<QuizTrack>('all');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const questions = useMemo(
    () => (track === 'all' ? QUIZ_QUESTIONS : QUIZ_QUESTIONS.filter((q) => q.track === track)),
    [track]
  );

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;

  const score = useMemo(() => {
    if (!submitted) return 0;
    return questions.reduce((sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0), 0);
  }, [submitted, questions, answers]);

  const percentage = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  const handleSelectTrack = (nextTrack: QuizTrack) => {
    setTrack(nextTrack);
    setAnswers({});
    setSubmitted(false);
  };

  const handleSubmit = async () => {
    if (answeredCount < questions.length) return;
    const computedScore = questions.reduce(
      (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    setSubmitted(true);
    await onQuizSubmitted(track, computedScore, questions.length);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-8 max-w-[920px] mx-auto">
      {/* Banner */}
      <section className="rounded-2xl bg-[#fff4e6] border border-[#f5d8b8] overflow-hidden grid md:grid-cols-[1.2fr_0.8fr] items-stretch">
        <div className="p-6 md:p-8 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#b55800]">
              Practice Assessment · Instant Grading &amp; Explanations
            </div>
            <h1 className="text-3xl font-bold text-[#292929]">Test Your LLM &amp; RAG Knowledge</h1>
            <p className="text-sm text-[#524c45] leading-relaxed">
              Select a quiz track, answer all multiple-choice questions, and receive automatic grading with detailed textbook explanations.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `All (${QUIZ_QUESTIONS.length})` },
                { id: 'llm', label: 'LLM (10)' },
                { id: 'rag', label: 'RAG (10)' },
                { id: 'springboot', label: 'Spring Boot (4)' },
              ] as { id: QuizTrack; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTrack(item.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  track === item.id
                    ? 'bg-[#ff8c00] text-white'
                    : 'bg-white text-[#292929] border border-[#ebd7be] hover:border-[#ff8c00]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-white hidden md:block">
          <img
            src="/src/assets/images/quiz_study_banner_1798094198626.jpg"
            alt="Minimalist student desk with open study notebooks and orange fountain pen"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Score Result Summary */}
      {submitted ? (
        <section className="rounded-2xl bg-white border border-[#f2c48c] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Trophy className="w-7 h-7 text-[#ff8c00] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-xl font-bold text-[#292929]">
                Final Score: <span className="font-mono tabular-nums text-[#e87500]">{score}/{questions.length} ({percentage}%)</span>
              </h2>
              <p className="text-sm text-[#5c5c5c] mt-0.5">
                {percentage >= 80
                  ? 'Excellent mastery! You are well prepared for exams and interviews.'
                  : percentage >= 60
                  ? 'Good foundation. Review the highlighted explanations below for missed questions.'
                  : 'Keep practicing! Re-read the linked module notes and try again.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#c45f00] bg-[#fff4e6] hover:bg-[#ffe8cc] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake Quiz</span>
          </button>
        </section>
      ) : (
        <div className="flex items-center justify-between text-xs text-[#5c5c5c] font-mono tabular-nums">
          <span>
            Progress: {answeredCount} / {questions.length} answered
          </span>
          <span>Track: {track === 'all' ? 'Complete Course' : track.toUpperCase()}</span>
        </div>
      )}

      {/* Question list */}
      <div className="space-y-5">
        {questions.map((q, qIdx) => {
          const picked = answers[q.id];
          const isCorrect = submitted && picked === q.correctIndex;
          return (
            <section key={q.id} className="rounded-2xl bg-white border border-[#ece7e1] p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-[#737373]">
                    Question {String(qIdx + 1).padStart(2, '0')} · {q.track.toUpperCase()}
                  </div>
                  <h3 className="text-[16px] font-semibold text-[#292929] leading-snug">{q.question}</h3>
                </div>
                {submitted ? (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                      isCorrect ? 'text-[#1f7a4c]' : 'text-[#c0392b]'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Incorrect</span>
                      </>
                    )}
                  </span>
                ) : null}
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isSelected = picked === optIdx;
                  const isRightOpt = q.correctIndex === optIdx;
                  let classes = 'border-[#ece7e1] bg-[#fcfbfa] text-[#292929] hover:border-[#ff8c00]';
                  if (!submitted && isSelected) {
                    classes = 'border-[#ff8c00] bg-[#fff4e6] text-[#9e4c00] font-semibold';
                  } else if (submitted && isRightOpt) {
                    classes = 'border-[#2d8a5b] bg-[#ebf7f0] text-[#165e3a] font-semibold';
                  } else if (submitted && isSelected && !isRightOpt) {
                    classes = 'border-[#d65745] bg-[#fdf0ee] text-[#9b2c1d]';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-left text-sm transition-colors ${classes} ${
                        submitted ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span className="font-mono text-xs shrink-0 mt-0.5 opacity-75">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {submitted ? (
                <div className="rounded-xl bg-[#faf8f5] border border-[#ece7e1] p-3.5 text-sm text-[#404040] leading-relaxed">
                  <strong className="text-[#292929]">Explanation:</strong> {q.explanation}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      {/* Submit button */}
      {!submitted ? (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-xs text-[#737373]">
            {answeredCount < questions.length
              ? `Answer ${questions.length - answeredCount} more question(s) to unlock submission.`
              : 'All questions answered. Ready to grade!'}
          </p>
          <button
            type="button"
            disabled={answeredCount < questions.length}
            onClick={handleSubmit}
            className="px-6 py-2.5 text-sm font-semibold text-white orange-gradient-btn rounded-lg shadow-sm disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            Submit Quiz Answers
          </button>
        </div>
      ) : null}

      {/* Past Attempts */}
      {attempts.length > 0 ? (
        <section className="rounded-2xl bg-white border border-[#ece7e1] p-6 space-y-3">
          <h2 className="text-base font-bold text-[#292929]">Recent Quiz History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#ece7e1] text-xs text-[#737373]">
                  <th className="py-2 pr-4 font-medium">Track</th>
                  <th className="py-2 pr-4 font-medium">Score</th>
                  <th className="py-2 pr-4 font-medium">Percentage</th>
                  <th className="py-2 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3eee8] font-mono tabular-nums text-xs">
                {attempts.slice(0, 5).map((attempt) => (
                  <tr key={attempt.id}>
                    <td className="py-2.5 pr-4 font-sans font-medium text-[#292929] uppercase">
                      {attempt.track}
                    </td>
                    <td className="py-2.5 pr-4 text-[#292929]">
                      {attempt.score} / {attempt.total}
                    </td>
                    <td className="py-2.5 pr-4 text-[#e87500] font-semibold">{attempt.percentage}%</td>
                    <td className="py-2.5 text-[#737373]">
                      {new Date(attempt.submittedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
