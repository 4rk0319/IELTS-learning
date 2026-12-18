import { useEffect, useMemo, useState } from 'react';
import { ExamTimerBar } from './components/ExamTimerBar';
import { GuideView } from './components/GuideView';
import { HistoryView } from './components/HistoryView';
import { ListeningWorkspace } from './components/ListeningWorkspace';
import { PromptBuilderBar } from './components/PromptBuilderBar';
import { PromptPreviewPanel } from './components/PromptPreviewPanel';
import { ReadingWorkspace } from './components/ReadingWorkspace';
import { SpeakingWorkspace } from './components/SpeakingWorkspace';
import { TemplatesView } from './components/TemplatesView';
import { TopNav, type ActivePage } from './components/TopNav';
import { VocabularyWorkspace } from './components/VocabularyWorkspace';
import { WritingWorkspace } from './components/WritingWorkspace';
import {
  LISTENING_TOPIC_PRESETS,
  READING_TOPIC_PRESETS,
  SAMPLE_WRITING_PROMPTS,
  SPEAKING_TOPIC_PRESETS,
  VOCAB_TOPIC_PRESETS,
} from './data/samplePresets';
import templatesJson from './prompts/templates.json';
import type { BuilderConfig, PromptTemplateEntry, StudyHistoryItem } from './types/ielts';
import { checkBackendHealth, postJsonApi } from './utils/apiClient';
import { buildPrompt, type UserInputsState } from './utils/promptEngine';

const DEFAULT_TEMPLATES = templatesJson as Record<string, PromptTemplateEntry>;
const HISTORY_STORAGE_KEY = 'ielts_prompt_studio_history_v1';
const TEMPLATES_STORAGE_KEY = 'ielts_prompt_studio_templates_v1';

const INITIAL_CONFIG: BuilderConfig = {
  skill: 'writing',
  aiModel: 'gemini',
  targetBand: '7.5',
  writingTask: 'task2',
  writingCategory: 'opinion',
  writingMode: 'evaluate',
  speakingPart: 'part2',
  examinerStrictness: 'strict',
  speakingTopic: SPEAKING_TOPIC_PRESETS.part2[0].topic,
  readingTrack: 'academic',
  readingFormat: 'tfng',
  readingTopic: READING_TOPIC_PRESETS.academic[0].topic,
  listeningPart: 'part3',
  accentMix: 'mixed',
  listeningTopic: LISTENING_TOPIC_PRESETS.part3[0].topic,
  vocabFocus: 'collocations',
  vocabTopic: VOCAB_TOPIC_PRESETS.collocations[0].topic,
};

function loadStoredTemplates(): Record<string, PromptTemplateEntry> {
  try {
    const raw = localStorage.getItem(TEMPLATES_STORAGE_KEY);
    if (!raw) return DEFAULT_TEMPLATES;
    const overrides = JSON.parse(raw) as Record<string, string>;
    const merged: Record<string, PromptTemplateEntry> = {};
    for (const [key, entry] of Object.entries(DEFAULT_TEMPLATES)) {
      merged[key] = {
        ...entry,
        template: typeof overrides[key] === 'string' ? overrides[key] : entry.template,
      };
    }
    return merged;
  } catch {
    return DEFAULT_TEMPLATES;
  }
}

function loadStoredHistory(): StudyHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('workspace');
  const [config, setConfig] = useState<BuilderConfig>(INITIAL_CONFIG);
  const [templates, setTemplates] = useState<Record<string, PromptTemplateEntry>>(loadStoredTemplates);
  const [history, setHistory] = useState<StudyHistoryItem[]>(loadStoredHistory);

  const [inputs, setInputs] = useState<UserInputsState>({
    writingQuestion: '',
    writingEssay: '',
    speakingUserResponse: '',
    vocabUserSentence: '',
  });

  const [customPrompt, setCustomPrompt] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Writing / Vocab AI execution state
  const [writingOutput, setWritingOutput] = useState('');
  const [writingError, setWritingError] = useState('');
  const [writingLoading, setWritingLoading] = useState(false);
  const [writingSaved, setWritingSaved] = useState(false);

  const [vocabOutput, setVocabOutput] = useState('');
  const [vocabError, setVocabError] = useState('');
  const [vocabLoading, setVocabLoading] = useState(false);
  const [vocabSaved, setVocabSaved] = useState(false);
  const [backendAvailable, setBackendAvailable] = useState(true);

  useEffect(() => {
    checkBackendHealth().then(setBackendAvailable);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const { templateId, promptText, wordEval } = useMemo(
    () => buildPrompt(config, inputs, templates),
    [config, inputs, templates]
  );

  const activeTemplate = templates[templateId];
  const effectivePrompt = customPrompt ?? promptText;

  const handleConfigChange = (patch: Partial<BuilderConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
    if (patch.skill !== undefined || patch.writingMode !== undefined) {
      setCustomPrompt(null);
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(effectivePrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const addHistoryItem = (item: Omit<StudyHistoryItem, 'id' | 'createdAt'>) => {
    const newItem: StudyHistoryItem = {
      ...item,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toLocaleString('ja-JP', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setHistory((prev) => [newItem, ...prev]);
  };

  const handleExecuteWriting = async () => {
    setWritingLoading(true);
    setWritingError('');
    setWritingSaved(false);
    const result = await postJsonApi<{ output?: string }>(
      '/api/ai/execute',
      { prompt: effectivePrompt },
      'AIの実行中にエラーが発生しました。'
    );
    setWritingLoading(false);
    if (!result.ok) {
      setWritingError(result.error);
      return;
    }
    setWritingOutput(result.data.output || '');
  };

  const handleExecuteVocab = async () => {
    setVocabLoading(true);
    setVocabError('');
    setVocabSaved(false);
    const result = await postJsonApi<{ output?: string }>(
      '/api/ai/execute',
      { prompt: effectivePrompt },
      '語彙教材の生成に失敗しました。'
    );
    setVocabLoading(false);
    if (!result.ok) {
      setVocabError(result.error);
      return;
    }
    setVocabOutput(result.data.output || '');
  };

  const handleSaveTemplate = (id: string, nextTemplateText: string) => {
    setTemplates((prev) => {
      const updated = {
        ...prev,
        [id]: { ...prev[id], template: nextTemplateText },
      };
      try {
        const overrides: Record<string, string> = {};
        for (const [k, v] of Object.entries(updated)) {
          if (v.template !== DEFAULT_TEMPLATES[k]?.template) {
            overrides[k] = v.template;
          }
        }
        localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(overrides));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const handleResetAllTemplates = () => {
    setTemplates(DEFAULT_TEMPLATES);
    try {
      localStorage.removeItem(TEMPLATES_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleLoadWritingSample = (sampleId: string) => {
    const sample = SAMPLE_WRITING_PROMPTS.find((s) => s.id === sampleId);
    if (!sample) return;
    setConfig((prev) => ({
      ...prev,
      writingTask: sample.task,
      writingCategory: sample.category,
    }));
    setInputs((prev) => ({
      ...prev,
      writingQuestion: sample.question,
      writingEssay: sample.sampleEssay,
    }));
    setWritingError('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopNav
        activePage={activePage}
        onNavigate={setActivePage}
        onCopyPrompt={handleCopyPrompt}
        copied={copied}
        historyCount={history.length}
      />

      {activePage === 'workspace' && (
        <PromptBuilderBar config={config} onChange={handleConfigChange} />
      )}

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {activePage === 'workspace' && (
          <>
            <PromptPreviewPanel
              templateLabel={activeTemplate?.label || 'マスタープロンプト'}
              targetBand={config.targetBand}
              aiModelLabel={config.aiModel}
              generatedPrompt={promptText}
              customPrompt={customPrompt}
              onChangeCustomPrompt={setCustomPrompt}
              onCopyPrompt={handleCopyPrompt}
              copied={copied}
              onExecuteAi={
                config.skill === 'writing'
                  ? handleExecuteWriting
                  : config.skill === 'vocabulary'
                    ? handleExecuteVocab
                    : undefined
              }
              isExecuting={config.skill === 'writing' ? writingLoading : vocabLoading}
              backendAvailable={backendAvailable}
            />

            {config.skill === 'writing' && (
              <WritingWorkspace
                config={config}
                question={inputs.writingQuestion}
                essay={inputs.writingEssay}
                wordEval={wordEval}
                output={writingOutput}
                error={writingError}
                isLoading={writingLoading}
                saved={writingSaved}
                backendAvailable={backendAvailable}
                effectivePrompt={effectivePrompt}
                onCopyPrompt={handleCopyPrompt}
                onChangeQuestion={(val) => setInputs((prev) => ({ ...prev, writingQuestion: val }))}
                onChangeEssay={(val) => setInputs((prev) => ({ ...prev, writingEssay: val }))}
                onLoadSample={handleLoadWritingSample}
                onExecute={handleExecuteWriting}
                onSaveHistory={() => {
                  addHistoryItem({
                    skill: 'writing',
                    title: inputs.writingQuestion.slice(0, 60) || 'Writing 添削',
                    targetBand: config.targetBand,
                    summary: `${config.writingTask.toUpperCase()} · ${wordEval.count}語`,
                    promptUsed: effectivePrompt,
                    outputContent: writingOutput,
                  });
                  setWritingSaved(true);
                }}
              />
            )}

            {config.skill === 'listening' && (
              <ListeningWorkspace
                config={config}
                onSaveResultSummary={(title, summary, outputMarkdown) => {
                  addHistoryItem({
                    skill: 'listening',
                    title,
                    targetBand: config.targetBand,
                    summary,
                    promptUsed: effectivePrompt,
                    outputContent: outputMarkdown,
                  });
                }}
              />
            )}

            {config.skill === 'reading' && (
              <ReadingWorkspace
                config={config}
                onSaveResultSummary={(title, summary, outputMarkdown) => {
                  addHistoryItem({
                    skill: 'reading',
                    title,
                    targetBand: config.targetBand,
                    summary,
                    promptUsed: effectivePrompt,
                    outputContent: outputMarkdown,
                  });
                }}
              />
            )}

            {config.skill === 'speaking' && (
              <SpeakingWorkspace
                config={config}
                userInput={inputs.speakingUserResponse}
                onChangeUserInput={(val) =>
                  setInputs((prev) => ({ ...prev, speakingUserResponse: val }))
                }
                onSaveResultSummary={(title, summary, outputMarkdown) => {
                  addHistoryItem({
                    skill: 'speaking',
                    title,
                    targetBand: config.targetBand,
                    summary,
                    promptUsed: effectivePrompt,
                    outputContent: outputMarkdown,
                  });
                }}
              />
            )}

            {config.skill === 'vocabulary' && (
              <VocabularyWorkspace
                config={config}
                userSentence={inputs.vocabUserSentence}
                output={vocabOutput}
                error={vocabError}
                isLoading={vocabLoading}
                saved={vocabSaved}
                backendAvailable={backendAvailable}
                effectivePrompt={effectivePrompt}
                onCopyPrompt={handleCopyPrompt}
                onChangeUserSentence={(val) =>
                  setInputs((prev) => ({ ...prev, vocabUserSentence: val }))
                }
                onSelectTopic={(topic) => handleConfigChange({ vocabTopic: topic })}
                onExecute={handleExecuteVocab}
                onSaveHistory={() => {
                  addHistoryItem({
                    skill: 'vocabulary',
                    title: `語彙強化: ${config.vocabTopic}`,
                    targetBand: config.targetBand,
                    summary: config.vocabFocus,
                    promptUsed: effectivePrompt,
                    outputContent: vocabOutput,
                  });
                  setVocabSaved(true);
                }}
              />
            )}
          </>
        )}

        {activePage === 'templates' && (
          <TemplatesView
            templates={templates}
            defaultTemplates={DEFAULT_TEMPLATES}
            onSaveTemplate={handleSaveTemplate}
            onResetAll={handleResetAllTemplates}
          />
        )}

        {activePage === 'history' && (
          <HistoryView
            items={history}
            onDelete={(id) => setHistory((prev) => prev.filter((item) => item.id !== id))}
            onClearAll={() => setHistory([])}
            onGoToWorkspace={() => setActivePage('workspace')}
          />
        )}

        {activePage === 'guide' && <GuideView />}
      </main>

      <ExamTimerBar />
    </div>
  );
}
