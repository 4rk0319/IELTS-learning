export type SkillId = 'writing' | 'listening' | 'reading' | 'speaking' | 'vocabulary';

export type TargetAiModel = 'gemini' | 'chatgpt' | 'claude';

export type WritingTaskType = 'task1_academic' | 'task1_general' | 'task2';
export type WritingTask2Category = 'opinion' | 'discussion' | 'problem_solution' | 'advantages_disadvantages' | 'double_question';
export type WritingMode = 'evaluate' | 'model_answer' | 'brainstorm';

export type SpeakingPart = 'part1' | 'part2' | 'part3';
export type ExaminerStrictness = 'standard' | 'strict' | 'supportive';

export type ReadingTrack = 'academic' | 'general';
export type ReadingQuestionFormat = 'tfng' | 'multiple_choice' | 'gap_fill' | 'matching_headings';

export type ListeningPart = 'part1' | 'part2' | 'part3' | 'part4';
export type AccentMix = 'mixed' | 'british' | 'australian' | 'north_american' | 'random';

export type VocabularyFocus = 'collocations' | 'paraphrasing' | 'topic_lexis' | 'cohesive_devices';

export interface BuilderConfig {
  skill: SkillId;
  aiModel: TargetAiModel;
  targetBand: string;
  // Writing
  writingTask: WritingTaskType;
  writingCategory: WritingTask2Category;
  writingMode: WritingMode;
  // Speaking
  speakingPart: SpeakingPart;
  examinerStrictness: ExaminerStrictness;
  speakingTopic: string;
  // Reading
  readingTrack: ReadingTrack;
  readingFormat: ReadingQuestionFormat;
  readingTopic: string;
  // Listening
  listeningPart: ListeningPart;
  accentMix: AccentMix;
  listeningTopic: string;
  // Vocabulary
  vocabFocus: VocabularyFocus;
  vocabTopic: string;
}

export interface PromptTemplateEntry {
  id: string;
  skill: SkillId;
  label: string;
  description: string;
  template: string;
}

export interface ObjectiveQuestion {
  id: number;
  type: 'multiple_choice' | 'gap_fill' | 'tfng';
  prompt: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanation: string;
  evidenceQuote: string;
  wordLimitNote?: string;
}

export interface ListeningTurn {
  speaker: string;
  role: string;
  accent: 'British' | 'Australian' | 'North American' | 'Canadian';
  voiceStyle: string;
  text: string;
}

export interface ListeningTestPayload {
  title: string;
  partLabel: string;
  contextBrief: string;
  accentSummary: string;
  turns: ListeningTurn[];
  questions: ObjectiveQuestion[];
}

export interface ReadingPassagePayload {
  title: string;
  trackLabel: string;
  topic: string;
  paragraphs: { label: string; text: string }[];
  questions: ObjectiveQuestion[];
}

export interface SpeakingTurn {
  role: 'examiner' | 'candidate';
  text: string;
  timestamp: string;
}

export interface StudyHistoryItem {
  id: string;
  createdAt: string;
  skill: SkillId;
  title: string;
  targetBand: string;
  summary: string;
  promptUsed: string;
  outputContent: string;
}
