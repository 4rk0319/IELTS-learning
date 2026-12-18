import {
  LISTENING_TOPIC_PRESETS,
  READING_TOPIC_PRESETS,
  SPEAKING_TOPIC_PRESETS,
  VOCAB_TOPIC_PRESETS,
  type TopicPresetItem,
} from '../data/samplePresets';
import type {
  AccentMix,
  BuilderConfig,
  ExaminerStrictness,
  ListeningPart,
  ReadingQuestionFormat,
  ReadingTrack,
  SkillId,
  SpeakingPart,
  TargetAiModel,
  VocabularyFocus,
  WritingMode,
  WritingTask2Category,
  WritingTaskType,
} from '../types/ielts';

interface PromptBuilderBarProps {
  config: BuilderConfig;
  onChange: (next: Partial<BuilderConfig>) => void;
}

const SKILLS: { id: SkillId; label: string }[] = [
  { id: 'writing', label: 'Writing' },
  { id: 'listening', label: 'Listening' },
  { id: 'reading', label: 'Reading' },
  { id: 'speaking', label: 'Speaking' },
  { id: 'vocabulary', label: '単語・表現' },
];

const BAND_SCORES = [
  '4.0',
  '4.5',
  '5.0',
  '5.5',
  '6.0',
  '6.5',
  '7.0',
  '7.5',
  '8.0',
  '8.5',
  '9.0',
];

function shouldAutoSwitchTopic(currentTopic: string, allPresets: TopicPresetItem[]): boolean {
  const trimmed = currentTopic.trim();
  if (!trimmed) return true;
  return allPresets.some((p) => p.topic === trimmed);
}

interface TopicPresetButtonsProps {
  label: string;
  presets: TopicPresetItem[];
  activeTopic: string;
  onSelect: (topic: string) => void;
}

function TopicPresetButtons({ label, presets, activeTopic, onSelect }: TopicPresetButtonsProps) {
  return (
    <div className="w-full pt-1 flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      <span className="text-[11px] font-medium text-slate-500 mr-1 whitespace-nowrap">
        {label}:
      </span>
      {presets.map((preset) => {
        const active = activeTopic === preset.topic;
        return (
          <button
            key={preset.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(preset.topic)}
            title={preset.topic}
            className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              active
                ? 'bg-blue-900 text-white border-blue-900'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
            }`}
          >
            {preset.label}
          </button>
        );
      })}
    </div>
  );
}

export function PromptBuilderBar({ config, onChange }: PromptBuilderBarProps) {
  const listeningPresets = LISTENING_TOPIC_PRESETS[config.listeningPart];
  const readingPresets = READING_TOPIC_PRESETS[config.readingTrack];
  const speakingPresets = SPEAKING_TOPIC_PRESETS[config.speakingPart];
  const vocabPresets = VOCAB_TOPIC_PRESETS[config.vocabFocus];

  const handleListeningPartChange = (nextPart: ListeningPart) => {
    const allListening = Object.values(LISTENING_TOPIC_PRESETS).flat();
    const nextPresets = LISTENING_TOPIC_PRESETS[nextPart];
    const nextTopic = shouldAutoSwitchTopic(config.listeningTopic, allListening)
      ? nextPresets[0].topic
      : config.listeningTopic;
    onChange({ listeningPart: nextPart, listeningTopic: nextTopic });
  };

  const handleReadingTrackChange = (nextTrack: ReadingTrack) => {
    const allReading = Object.values(READING_TOPIC_PRESETS).flat();
    const nextPresets = READING_TOPIC_PRESETS[nextTrack];
    const nextTopic = shouldAutoSwitchTopic(config.readingTopic, allReading)
      ? nextPresets[0].topic
      : config.readingTopic;
    onChange({ readingTrack: nextTrack, readingTopic: nextTopic });
  };

  const handleSpeakingPartChange = (nextPart: SpeakingPart) => {
    const allSpeaking = Object.values(SPEAKING_TOPIC_PRESETS).flat();
    const nextPresets = SPEAKING_TOPIC_PRESETS[nextPart];
    const nextTopic = shouldAutoSwitchTopic(config.speakingTopic, allSpeaking)
      ? nextPresets[0].topic
      : config.speakingTopic;
    onChange({ speakingPart: nextPart, speakingTopic: nextTopic });
  };

  const handleVocabFocusChange = (nextFocus: VocabularyFocus) => {
    const allVocab = Object.values(VOCAB_TOPIC_PRESETS).flat();
    const nextPresets = VOCAB_TOPIC_PRESETS[nextFocus];
    const nextTopic = shouldAutoSwitchTopic(config.vocabTopic, allVocab)
      ? nextPresets[0].topic
      : config.vocabTopic;
    onChange({ vocabFocus: nextFocus, vocabTopic: nextTopic });
  };

  return (
    <section
      aria-label="条件指定・プロンプトビルダー"
      className="bg-white border-b border-slate-200"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4">
        {/* Row 1: Skill selector + Model + Target Band */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div
            role="tablist"
            aria-label="IELTS 技能選択"
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-full lg:w-auto overflow-x-auto"
          >
            {SKILLS.map((skill) => {
              const active = config.skill === skill.id;
              return (
                <button
                  key={skill.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChange({ skill: skill.id })}
                  className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {skill.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 w-full lg:w-auto">
            <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
              <label htmlFor="builder-ai-model" className="text-xs font-medium text-slate-600 whitespace-nowrap">
                出力AI最適化
              </label>
              <select
                id="builder-ai-model"
                value={config.aiModel}
                onChange={(e) => onChange({ aiModel: e.target.value as TargetAiModel })}
                className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700 flex-1 sm:flex-initial"
              >
                <option value="gemini">Gemini（スタジオ直接実行）</option>
                <option value="chatgpt">ChatGPT (GPT-4o) 向け</option>
                <option value="claude">Claude 3.5 Sonnet 向け</option>
              </select>
            </div>

            <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
              <label htmlFor="builder-target-band" className="text-xs font-medium text-slate-600 whitespace-nowrap">
                目標スコア
              </label>
              <select
                id="builder-target-band"
                value={config.targetBand}
                onChange={(e) => onChange({ targetBand: e.target.value })}
                className="h-9 px-3 text-sm font-mono-tabular bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700 flex-1 sm:flex-initial"
              >
                {BAND_SCORES.map((score) => (
                  <option key={score} value={score}>
                    Band {score}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Row 2: Dynamic skill-specific controls */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-end gap-3 sm:gap-4">
          {config.skill === 'writing' && (
            <>
              <div className="flex flex-col gap-1 w-full sm:w-auto sm:min-w-[190px]">
                <label htmlFor="w-task" className="text-xs font-medium text-slate-600">
                  タスク形式
                </label>
                <select
                  id="w-task"
                  value={config.writingTask}
                  onChange={(e) => onChange({ writingTask: e.target.value as WritingTaskType })}
                  className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                >
                  <option value="task2">Task 2 (エッセイ / 250語+)</option>
                  <option value="task1_academic">Task 1 Academic (図表 / 150語+)</option>
                  <option value="task1_general">Task 1 General (手紙 / 150語+)</option>
                </select>
              </div>

              {config.writingTask === 'task2' && (
                <div className="flex flex-col gap-1 w-full sm:w-auto sm:min-w-[200px]">
                  <label htmlFor="w-cat" className="text-xs font-medium text-slate-600">
                    設問タイプ
                  </label>
                  <select
                    id="w-cat"
                    value={config.writingCategory}
                    onChange={(e) => onChange({ writingCategory: e.target.value as WritingTask2Category })}
                    className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  >
                    <option value="opinion">Opinion (Agree/Disagree)</option>
                    <option value="discussion">Discussion (Both Views)</option>
                    <option value="problem_solution">Problem & Solution</option>
                    <option value="advantages_disadvantages">Advantages & Disadvantages</option>
                    <option value="double_question">Two-part Questions</option>
                  </select>
                </div>
              )}

              <div className="flex flex-col gap-1 w-full sm:w-auto sm:min-w-[180px]">
                <label htmlFor="w-mode" className="text-xs font-medium text-slate-600">
                  実行モード
                </label>
                <select
                  id="w-mode"
                  value={config.writingMode}
                  onChange={(e) => onChange({ writingMode: e.target.value as WritingMode })}
                  className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                >
                  <option value="evaluate">厳格添削・スコア算出</option>
                  <option value="model_answer">模範解答・構成生成</option>
                  <option value="brainstorm">アイデア出し・論点整理</option>
                </select>
              </div>
            </>
          )}

          {config.skill === 'listening' && (
            <>
              <div className="flex flex-col gap-1 min-w-[210px]">
                <label htmlFor="l-part" className="text-xs font-medium text-slate-600">
                  Listening パート
                </label>
                <select
                  id="l-part"
                  value={config.listeningPart}
                  onChange={(e) => handleListeningPartChange(e.target.value as ListeningPart)}
                  className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                >
                  <option value="part1">Part 1 (日常会話・2名)</option>
                  <option value="part2">Part 2 (日常モノローグ)</option>
                  <option value="part3">Part 3 (学術討論・2名)</option>
                  <option value="part4">Part 4 (大学講義モノローグ)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1 min-w-[220px]">
                <label htmlFor="l-accent" className="text-xs font-medium text-slate-600">
                  アクセント設定
                </label>
                <select
                  id="l-accent"
                  value={config.accentMix}
                  onChange={(e) => onChange({ accentMix: e.target.value as AccentMix })}
                  className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                >
                  <option value="mixed">混合（英・豪・北米）</option>
                  <option value="british">イギリス英語 (British RP)</option>
                  <option value="australian">オーストラリア英語 (Australian)</option>
                  <option value="north_american">北米英語 (US / Canadian)</option>
                  <option value="random">ランダム多アクセント混在</option>
                </select>
              </div>

              <div className="flex flex-col gap-1 flex-1 min-w-[220px]">
                <label htmlFor="l-topic" className="text-xs font-medium text-slate-600">
                  トピック・場面指定
                </label>
                <input
                  id="l-topic"
                  type="text"
                  value={config.listeningTopic}
                  onChange={(e) => onChange({ listeningTopic: e.target.value })}
                  placeholder="自由入力、または下のパート別プリセットを選択"
                  className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                />
              </div>

              <TopicPresetButtons
                label={`${config.listeningPart.toUpperCase()} 推奨プリセット`}
                presets={listeningPresets}
                activeTopic={config.listeningTopic}
                onSelect={(topic) => onChange({ listeningTopic: topic })}
              />
            </>
          )}

          {config.skill === 'reading' && (
            <>
              <div className="flex flex-col gap-1 min-w-[170px]">
                <label htmlFor="r-track" className="text-xs font-medium text-slate-600">
                  モジュール
                </label>
                <select
                  id="r-track"
                  value={config.readingTrack}
                  onChange={(e) => handleReadingTrackChange(e.target.value as ReadingTrack)}
                  className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                >
                  <option value="academic">Academic</option>
                  <option value="general">General Training</option>
                </select>
              </div>

              <div className="flex flex-col gap-1 min-w-[230px]">
                <label htmlFor="r-format" className="text-xs font-medium text-slate-600">
                  重点問題形式
                </label>
                <select
                  id="r-format"
                  value={config.readingFormat}
                  onChange={(e) => onChange({ readingFormat: e.target.value as ReadingQuestionFormat })}
                  className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                >
                  <option value="tfng">True / False / Not Given</option>
                  <option value="multiple_choice">Multiple Choice（四肢択一）</option>
                  <option value="gap_fill">Summary / 空欄補充</option>
                  <option value="matching_headings">Matching Headings（見出し一致）</option>
                </select>
              </div>

              <div className="flex flex-col gap-1 flex-1 min-w-[220px]">
                <label htmlFor="r-topic" className="text-xs font-medium text-slate-600">
                  トピック分野
                </label>
                <input
                  id="r-topic"
                  type="text"
                  value={config.readingTopic}
                  onChange={(e) => onChange({ readingTopic: e.target.value })}
                  placeholder="自由入力、または下のモジュール別プリセットを選択"
                  className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                />
              </div>

              <TopicPresetButtons
                label={config.readingTrack === 'academic' ? 'Academic 推奨プリセット' : 'General Training 推奨プリセット'}
                presets={readingPresets}
                activeTopic={config.readingTopic}
                onSelect={(topic) => onChange({ readingTopic: topic })}
              />
            </>
          )}

          {config.skill === 'speaking' && (
            <>
              <div className="flex flex-col gap-1 min-w-[200px]">
                <label htmlFor="s-part" className="text-xs font-medium text-slate-600">
                  Speaking パート
                </label>
                <select
                  id="s-part"
                  value={config.speakingPart}
                  onChange={(e) => handleSpeakingPartChange(e.target.value as SpeakingPart)}
                  className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                >
                  <option value="part1">Part 1（日常Q&A）</option>
                  <option value="part2">Part 2（Cue Card 2分スピーチ）</option>
                  <option value="part3">Part 3（抽象ディスカッション）</option>
                </select>
              </div>

              <div className="flex flex-col gap-1 min-w-[200px]">
                <label htmlFor="s-strict" className="text-xs font-medium text-slate-600">
                  試験官の厳しさ
                </label>
                <select
                  id="s-strict"
                  value={config.examinerStrictness}
                  onChange={(e) => onChange({ examinerStrictness: e.target.value as ExaminerStrictness })}
                  className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                >
                  <option value="standard">標準（公式試験官基準）</option>
                  <option value="strict">厳格（深掘り＆厳正採点）</option>
                  <option value="supportive">サポート重視（ヒント付き）</option>
                </select>
              </div>

              <div className="flex flex-col gap-1 flex-1 min-w-[220px]">
                <label htmlFor="s-topic" className="text-xs font-medium text-slate-600">
                  面接トピック
                </label>
                <input
                  id="s-topic"
                  type="text"
                  value={config.speakingTopic}
                  onChange={(e) => onChange({ speakingTopic: e.target.value })}
                  placeholder="自由入力、または下のパート別プリセットを選択"
                  className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                />
              </div>

              <TopicPresetButtons
                label={`${config.speakingPart.toUpperCase()} 推奨プリセット`}
                presets={speakingPresets}
                activeTopic={config.speakingTopic}
                onSelect={(topic) => onChange({ speakingTopic: topic })}
              />
            </>
          )}

          {config.skill === 'vocabulary' && (
            <>
              <div className="flex flex-col gap-1 min-w-[230px]">
                <label htmlFor="v-focus" className="text-xs font-medium text-slate-600">
                  強化フォーカス
                </label>
                <select
                  id="v-focus"
                  value={config.vocabFocus}
                  onChange={(e) => handleVocabFocusChange(e.target.value as VocabularyFocus)}
                  className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                >
                  <option value="collocations">アカデミック・コロケーション</option>
                  <option value="paraphrasing">高バンド向けパラフレーズ</option>
                  <option value="topic_lexis">トピック特化語彙</option>
                  <option value="cohesive_devices">論理接続表現・談話標識</option>
                </select>
              </div>

              <div className="flex flex-col gap-1 flex-1 min-w-[240px]">
                <label htmlFor="v-topic" className="text-xs font-medium text-slate-600">
                  対象トピック
                </label>
                <input
                  id="v-topic"
                  type="text"
                  value={config.vocabTopic}
                  onChange={(e) => onChange({ vocabTopic: e.target.value })}
                  placeholder="自由入力、または下のフォーカス別プリセットを選択"
                  className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                />
              </div>

              <TopicPresetButtons
                label="フォーカス別プリセット"
                presets={vocabPresets}
                activeTopic={config.vocabTopic}
                onSelect={(topic) => onChange({ vocabTopic: topic })}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
