import { AlertTriangle, CheckCircle2, ExternalLink, FileText, Play, RotateCcw } from 'lucide-react';
import { SAMPLE_WRITING_PROMPTS, WRITING_TOPIC_PRESETS } from '../data/samplePresets';
import type { BuilderConfig } from '../types/ielts';
import { buildExternalAiUrls, type WordCountEvaluation } from '../utils/promptEngine';
import { MarkdownOutput } from './MarkdownOutput';

interface WritingWorkspaceProps {
  config: BuilderConfig;
  question: string;
  essay: string;
  wordEval: WordCountEvaluation;
  output: string;
  error: string;
  isLoading: boolean;
  saved: boolean;
  backendAvailable?: boolean;
  effectivePrompt?: string;
  onCopyPrompt?: () => void;
  onChangeQuestion: (val: string) => void;
  onChangeEssay: (val: string) => void;
  onLoadSample: (sampleId: string) => void;
  onExecute: () => void;
  onSaveHistory: () => void;
}

export function WritingWorkspace({
  config,
  question,
  essay,
  wordEval,
  output,
  error,
  isLoading,
  saved,
  backendAvailable = true,
  effectivePrompt = '',
  onCopyPrompt,
  onChangeQuestion,
  onChangeEssay,
  onLoadSample,
  onExecute,
  onSaveHistory,
}: WritingWorkspaceProps) {
  const showEssayInput = config.writingMode === 'evaluate';
  const { chatgptUrl, claudeUrl } = buildExternalAiUrls(effectivePrompt);

  const matchingPresets = WRITING_TOPIC_PRESETS.filter((preset) =>
    config.writingTask === 'task2'
      ? preset.task === 'task2' && preset.category === config.writingCategory
      : preset.task === config.writingTask
  );

  const modeActionLabel =
    config.writingMode === 'evaluate'
      ? '厳格添削・スコア算出を実行'
      : config.writingMode === 'model_answer'
        ? `Band ${config.targetBand} 模範解答を生成`
        : 'アイデア・論理構成を生成';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left column: Problem & Essay Input */}
      <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Writing ワークベンチ
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              正確な語数計測を行い、公式4基準プロンプトへ自動反映します
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SAMPLE_WRITING_PROMPTS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => onLoadSample(sample.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{sample.task === 'task2' ? 'サンプル Task 2' : 'サンプル Task 1'}</span>
              </button>
            ))}
            {(question || essay) && (
              <button
                type="button"
                onClick={() => {
                  onChangeQuestion('');
                  onChangeEssay('');
                }}
                aria-label="入力内容をクリア"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>クリア</span>
              </button>
            )}
          </div>
        </div>

        {/* Task/Category tailored prompt presets */}
        {matchingPresets.length > 0 && (
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-600">
              選択中の形式・設問タイプ向けお題プリセット
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Writing お題プリセット">
              {matchingPresets.map((preset) => {
                const active = question.trim() === preset.question.trim();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      onChangeQuestion(preset.question);
                      if (preset.sampleEssay && !essay.trim()) {
                        onChangeEssay(preset.sampleEssay);
                      }
                    }}
                    title={preset.title}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-blue-900 text-white border-blue-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="writing-question-input" className="block text-sm font-medium text-slate-800">
            問題文（Prompt / Question）
          </label>
          <textarea
            id="writing-question-input"
            rows={4}
            value={question}
            onChange={(e) => onChangeQuestion(e.target.value)}
            placeholder="上のお題プリセットを選択するか、問題文を直接入力・貼り付けてください..."
            className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 leading-relaxed focus:outline-none focus:border-blue-700"
          />
        </div>

        {showEssayInput && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="writing-essay-input" className="text-sm font-medium text-slate-800">
                あなたの回答（エッセイ）
              </label>

              <div
                data-testid="writing-word-count"
                className={`inline-flex items-center gap-1.5 text-xs font-medium font-mono-tabular ${
                  wordEval.count === 0
                    ? 'text-slate-500'
                    : wordEval.meetsMinimum
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                }`}
              >
                {wordEval.count > 0 &&
                  (wordEval.meetsMinimum ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ))}
                <span>
                  {wordEval.count}語 / 最低{wordEval.minRequired}語 · {wordEval.statusLabel}
                </span>
              </div>
            </div>

            <textarea
              id="writing-essay-input"
              rows={12}
              value={essay}
              onChange={(e) => onChangeEssay(e.target.value)}
              placeholder="ここに英文エッセイを入力または貼り付けてください（システムが語数を自動カウントし、AIの誤判定を防ぎます）"
              className="w-full p-3.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 leading-relaxed focus:outline-none focus:border-blue-700"
            />
          </div>
        )}

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs text-slate-500">
            推奨語数目安: {wordEval.recommended}
          </span>

          {backendAvailable ? (
            <button
              type="button"
              disabled={isLoading || !question.trim() || (showEssayInput && !essay.trim())}
              onClick={onExecute}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>{isLoading ? '添削・分析中...' : modeActionLabel}</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={chatgptUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onCopyPrompt}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
              >
                <span>コピーしてChatGPTで実行</span>
                <ExternalLink className="w-3.5 h-3.5 text-blue-200" aria-hidden="true" />
              </a>
              <a
                href={claudeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onCopyPrompt}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <span>コピーしてClaudeで実行</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Right column: AI Evaluation / Model Output */}
      <div className="lg:col-span-6 space-y-4">
        {error && (
          <div role="alert" className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
            {error}
          </div>
        )}

        {isLoading && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 animate-pulse">
            <div className="h-5 w-48 bg-slate-200 rounded" />
            <div className="h-4 w-full bg-slate-100 rounded" />
            <div className="h-4 w-5/6 bg-slate-100 rounded" />
            <div className="h-24 w-full bg-slate-100 rounded" />
          </div>
        )}

        {!isLoading && output ? (
          <MarkdownOutput
            title="AI 試験官フィードバック"
            content={output}
            onSaveHistory={onSaveHistory}
            saved={saved}
          />
        ) : (
          !isLoading && (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
              <h3 className="font-display text-base font-semibold text-slate-900">
                添削・分析結果がここに表示されます
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                左側の入力欄に問題文とエッセイを入力（または「サンプル Task 2」を読み込み）して実行すると、公式4基準（TR / CC / LR / GRA）の採点表とリライト例が出力されます。
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
