import { BookOpen, CheckCircle2, FileText, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { useState } from 'react';
import { SAMPLE_READING_PASSAGE } from '../data/samplePresets';
import type { BuilderConfig, ReadingPassagePayload } from '../types/ielts';
import { gradeObjectiveQuestions, type GradingSummary } from '../utils/promptEngine';

interface ReadingWorkspaceProps {
  config: BuilderConfig;
  onSaveResultSummary: (title: string, summary: string, outputMarkdown: string) => void;
}

export function ReadingWorkspace({ config, onSaveResultSummary }: ReadingWorkspaceProps) {
  const [passage, setPassage] = useState<ReadingPassagePayload>(SAMPLE_READING_PASSAGE);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [grading, setGrading] = useState<GradingSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/ai/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          track: config.readingTrack,
          format: config.readingFormat,
          topic: config.readingTopic,
          targetBand: config.targetBand,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'パッセージ生成に失敗しました。');
        return;
      }
      setPassage(data as ReadingPassagePayload);
      setUserAnswers({});
      setGrading(null);
    } catch {
      setError('サーバー通信中にエラーが発生しました。');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGrade = () => {
    const summary = gradeObjectiveQuestions(passage.questions, userAnswers);
    setGrading(summary);

    const md = [
      `## Reading 演習結果: ${passage.title}`,
      `- 正解数: ${summary.correctCount} / ${summary.total} (${summary.percentage}%)`,
      `- 推定バンド換算: Band ${summary.estimatedBand}`,
      '',
      ...passage.questions.map((q) => {
        const res = summary.results.find((r) => r.questionId === q.id);
        return `### Q${q.id}: ${q.prompt}\n- あなたの回答: ${res?.userAnswer || '未回答'}\n- 正解: **${q.correctAnswer}**\n- 根拠引用: "${q.evidenceQuote}"\n- 解説: ${q.explanation}`;
      }),
    ].join('\n');

    onSaveResultSummary(
      `Reading: ${passage.title}`,
      `${summary.correctCount}/${summary.total}問正解 (Band ${summary.estimatedBand})`,
      md
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>{passage.trackLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{passage.topic}</span>
          </div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            {passage.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPassage(SAMPLE_READING_PASSAGE);
              setUserAnswers({});
              setGrading(null);
              setError('');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>サンプルを読み込む</span>
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={handleGenerate}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isLoading ? 'パッセージ生成中...' : 'AIで新パッセージを生成'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Reading Passage */}
        <article className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <BookOpen className="w-4 h-4 text-blue-900" aria-hidden="true" />
            <span>Reading Passage</span>
          </div>

          <div className="space-y-5 max-w-[70ch]">
            {passage.paragraphs.map((p) => (
              <div key={p.label} className="flex items-start gap-3.5">
                <span className="font-mono-tabular text-xs font-semibold text-blue-900 pt-1 shrink-0 w-5">
                  {p.label}
                </span>
                <p className="text-[15px] text-slate-800 leading-[1.75]">{p.text}</p>
              </div>
            ))}
          </div>
        </article>

        {/* Right: Interactive Questions */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-slate-900">
              設問（全{passage.questions.length}問）
            </h3>
            {grading && (
              <span
                data-testid="reading-score-summary"
                className="text-sm font-semibold font-mono-tabular text-blue-900"
              >
                {grading.correctCount}/{grading.total} 正解 · Band {grading.estimatedBand}
              </span>
            )}
          </div>

          <div className="space-y-5">
            {passage.questions.map((q) => {
              const res = grading?.results.find((r) => r.questionId === q.id);
              const isOptionType = q.type === 'tfng' || q.type === 'multiple_choice';
              const options = q.options && q.options.length > 0 ? q.options : q.type === 'tfng' ? ['TRUE', 'FALSE', 'NOT GIVEN'] : [];

              return (
                <div key={q.id} className="pb-5 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold font-mono-tabular text-slate-500">
                      Question {q.id}
                    </span>
                    {q.wordLimitNote && (
                      <span className="text-xs font-mono-tabular text-slate-500">
                        {q.wordLimitNote}
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-medium text-slate-900 leading-relaxed">{q.prompt}</p>

                  {isOptionType && options.length > 0 ? (
                    <div className={q.type === 'tfng' ? 'grid grid-cols-3 gap-2 pt-1' : 'space-y-2 pt-1'}>
                      {options.map((opt) => {
                        const selected = userAnswers[q.id] === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setUserAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                            className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
                              q.type === 'tfng' ? 'text-center' : ''
                            } ${
                              selected
                                ? 'bg-blue-900 text-white border-blue-900'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div>
                      <label htmlFor={`reading-gap-${q.id}`} className="sr-only">
                        Question {q.id} 回答入力
                      </label>
                      <input
                        id={`reading-gap-${q.id}`}
                        type="text"
                        value={userAnswers[q.id] ?? ''}
                        onChange={(e) => setUserAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder="本文から抜粋..."
                        className="w-full h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                      />
                    </div>
                  )}

                  {res && (
                    <div className="pt-2 space-y-1.5 text-xs">
                      <div
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          res.isCorrect ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {res.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        )}
                        <span>{res.isCorrect ? '正解' : `不正解（正解: ${q.correctAnswer}）`}</span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{q.explanation}</p>
                      <p className="text-slate-500 italic">Evidence: &ldquo;{q.evidenceQuote}&rdquo;</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            {grading ? (
              <button
                type="button"
                onClick={() => {
                  setUserAnswers({});
                  setGrading(null);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>リセット</span>
              </button>
            ) : (
              <span className="text-xs text-slate-500">パラフレーズに注意して解答</span>
            )}

            <button
              type="button"
              onClick={handleGrade}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              採点して解説を見る
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
