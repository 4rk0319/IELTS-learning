import { ExternalLink, FileText, Play, Sparkles } from 'lucide-react';
import { VOCAB_TOPIC_PRESETS } from '../data/samplePresets';
import type { BuilderConfig, VocabularyFocus } from '../types/ielts';
import { buildExternalAiUrls } from '../utils/promptEngine';
import { MarkdownOutput } from './MarkdownOutput';

interface VocabularyWorkspaceProps {
  config: BuilderConfig;
  userSentence: string;
  output: string;
  error: string;
  isLoading: boolean;
  saved: boolean;
  backendAvailable?: boolean;
  effectivePrompt?: string;
  onCopyPrompt?: () => void;
  onChangeUserSentence: (val: string) => void;
  onSelectTopic: (topic: string) => void;
  onExecute: () => void;
  onSaveHistory: () => void;
}

const FOCUS_TITLES: Record<VocabularyFocus, string> = {
  collocations: 'コロケーション強化向けトピック',
  paraphrasing: 'パラフレーズ練習向けトピック',
  topic_lexis: 'トピック特化語彙向けテーマ',
  cohesive_devices: '論理接続・談話構成向けテーマ',
};

export function VocabularyWorkspace({
  config,
  userSentence,
  output,
  error,
  isLoading,
  saved,
  backendAvailable = true,
  effectivePrompt = '',
  onCopyPrompt,
  onChangeUserSentence,
  onSelectTopic,
  onExecute,
  onSaveHistory,
}: VocabularyWorkspaceProps) {
  const focusPresets = VOCAB_TOPIC_PRESETS[config.vocabFocus];
  const matchedPreset = focusPresets.find((p) => p.topic === config.vocabTopic) ?? focusPresets[0];
  const { chatgptUrl, claudeUrl } = buildExternalAiUrls(effectivePrompt);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            単語・アカデミック表現強化
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            基礎表現から Band {config.targetBand} レベルのコロケーション・パラフレーズへ変換します
          </p>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-600">
            {FOCUS_TITLES[config.vocabFocus]}（ワンクリック選択）
          </span>
          <div className="flex flex-wrap gap-2" role="group" aria-label={FOCUS_TITLES[config.vocabFocus]}>
            {focusPresets.map((preset) => {
              const active = config.vocabTopic === preset.topic;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onSelectTopic(preset.topic);
                    const isExistingSample = Object.values(VOCAB_TOPIC_PRESETS)
                      .flat()
                      .some((item) => item.sampleSentence === userSentence.trim());
                    if (!userSentence.trim() || isExistingSample) {
                      onChangeUserSentence(preset.sampleSentence);
                    }
                  }}
                  title={preset.topic}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border text-left transition-colors ${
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

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="vocab-sentence-input" className="block text-sm font-medium text-slate-800">
              言い換え・添削したい自作英文（任意）
            </label>
            {matchedPreset && (
              <button
                type="button"
                onClick={() => onChangeUserSentence(matchedPreset.sampleSentence)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
              >
                <FileText className="w-3 h-3" aria-hidden="true" />
                <span>サンプル文を挿入</span>
              </button>
            )}
          </div>
          <textarea
            id="vocab-sentence-input"
            rows={4}
            value={userSentence}
            onChange={(e) => onChangeUserSentence(e.target.value)}
            placeholder="例: Many people think air pollution is a very big problem in big cities today."
            className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 leading-relaxed focus:outline-none focus:border-blue-700"
          />
        </div>

        {backendAvailable ? (
          <button
            type="button"
            disabled={isLoading}
            onClick={onExecute}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>{isLoading ? '教材を生成中...' : `Band ${config.targetBand} 表現トレーニングを生成`}</span>
          </button>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <a
              href={chatgptUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onCopyPrompt}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <span>コピーしてChatGPTで生成</span>
              <ExternalLink className="w-3.5 h-3.5 text-blue-200" aria-hidden="true" />
            </a>
            <a
              href={claudeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onCopyPrompt}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <span>コピーしてClaudeで生成</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>

      <div className="lg:col-span-7 space-y-4">
        {error && (
          <div role="alert" className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
            {error}
          </div>
        )}

        {isLoading && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 animate-pulse">
            <div className="h-5 w-48 bg-slate-200 rounded" />
            <div className="h-24 w-full bg-slate-100 rounded" />
          </div>
        )}

        {!isLoading && output ? (
          <MarkdownOutput
            title={`語彙・コロケーション教材 (${config.vocabTopic})`}
            content={output}
            onSaveHistory={onSaveHistory}
            saved={saved}
          />
        ) : (
          !isLoading && (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
              <Sparkles className="w-6 h-6 text-blue-900 mx-auto" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                パラフレーズ対比表とコロケーション集を生成します
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                トピックを選択し、必要に応じて自分の英文を入力して実行ボタンを押してください。
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
