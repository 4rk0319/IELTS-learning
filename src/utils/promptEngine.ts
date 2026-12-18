import type {
  AccentMix,
  BuilderConfig,
  ExaminerStrictness,
  ListeningPart,
  ObjectiveQuestion,
  PromptTemplateEntry,
  ReadingQuestionFormat,
  ReadingTrack,
  TargetAiModel,
  VocabularyFocus,
  WritingMode,
  WritingTask2Category,
  WritingTaskType,
} from '../types/ielts';

export interface UserInputsState {
  writingQuestion: string;
  writingEssay: string;
  speakingUserResponse: string;
  vocabUserSentence: string;
}

export interface WordCountEvaluation {
  count: number;
  minRequired: number;
  recommended: string;
  meetsMinimum: boolean;
  deficit: number;
  statusLabel: string;
}

export interface GradedQuestionResult {
  questionId: number;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
}

export interface GradingSummary {
  total: number;
  correctCount: number;
  percentage: number;
  estimatedBand: string;
  results: GradedQuestionResult[];
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  const tokens = trimmed.match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g);
  return tokens ? tokens.length : 0;
}

export function evaluateWordCountStatus(
  wordCount: number,
  writingTask: WritingTaskType
): WordCountEvaluation {
  const minRequired = writingTask === 'task2' ? 250 : 150;
  const recommended = writingTask === 'task2' ? '265〜290語' : '165〜190語';
  const meetsMinimum = wordCount >= minRequired;
  const deficit = meetsMinimum ? 0 : minRequired - wordCount;

  let statusLabel = '';
  if (wordCount === 0) {
    statusLabel = `未入力（最低${minRequired}語が必要）`;
  } else if (meetsMinimum) {
    statusLabel = `規定語数クリア（+${wordCount - minRequired}語）`;
  } else {
    statusLabel = `語数不足（あと${deficit}語必要・減点リスク）`;
  }

  return {
    count: wordCount,
    minRequired,
    recommended,
    meetsMinimum,
    deficit,
    statusLabel,
  };
}

export function getTemplateIdForConfig(config: BuilderConfig): string {
  switch (config.skill) {
    case 'writing':
      if (config.writingMode === 'model_answer') return 'writing_model_answer';
      if (config.writingMode === 'brainstorm') return 'writing_brainstorm';
      return 'writing_evaluate';
    case 'listening':
      return 'listening_exam';
    case 'reading':
      return 'reading_practice';
    case 'speaking':
      return 'speaking_examiner';
    case 'vocabulary':
      return 'vocabulary_builder';
  }
}

const MODEL_ADAPTER_NOTES: Record<TargetAiModel, string> = {
  gemini: '思考プロセスを整理しつつ、採点基準と構造化出力を厳格に遵守してください。',
  chatgpt: '指示されたMarkdown構成を崩さず、客観的かつ容赦のない添削基準を適用してください。',
  claude: 'XML的構造理解を活かし、各セクションを漏れなく論理的・網羅的に出力してください。',
};

export function getBandGuidanceNote(targetBand: string): string {
  const score = Number.parseFloat(targetBand);
  if (!Number.isFinite(score)) return '';
  if (score <= 5.5) {
    return `（※学習者は基礎〜中級レベル Band ${targetBand} 目標のため、難解な学術語彙を無理に詰め込む指導は避け、基本時制・単複・冠詞・明確な段落構成の定着を最優先に分かりやすくフィードバックしてください）`;
  }
  if (score <= 7.0) {
    return `（※Band ${targetBand} 到達に向けて、設問への直接的な応答・自然な接続詞・中上級コロケーションと複文の安定した運用を重点指導してください）`;
  }
  return `（※高得点 Band ${targetBand} 目標のため、精緻なパラフレーズ・少ない誤用・説得力のある論理展開を厳格に求めてください）`;
}

export function buildExternalAiUrls(promptText: string): {
  chatgptUrl: string;
  claudeUrl: string;
  prefilledInUrl: boolean;
} {
  const encoded = encodeURIComponent(promptText);
  // Keep query string within safe browser/service URL limits (~1800 encoded chars)
  const canPrefill = encoded.length > 0 && encoded.length <= 1800;
  return {
    chatgptUrl: canPrefill ? `https://chatgpt.com/?q=${encoded}` : 'https://chatgpt.com/',
    claudeUrl: canPrefill ? `https://claude.ai/new?q=${encoded}` : 'https://claude.ai/new',
    prefilledInUrl: canPrefill,
  };
}

const WRITING_TASK_LABELS: Record<WritingTaskType, string> = {
  task1_academic: 'Task 1 (Academic 図表・プロセス描写)',
  task1_general: 'Task 1 (General 目的別レター)',
  task2: 'Task 2 (Academic/General エッセイ)',
};

const WRITING_CATEGORY_LABELS: Record<WritingTask2Category, string> = {
  opinion: 'Opinion (Agree/Disagree)',
  discussion: 'Discussion (Both Views & Opinion)',
  problem_solution: 'Problem & Solution / Causes',
  advantages_disadvantages: 'Advantages & Disadvantages',
  double_question: 'Two-part / Direct Questions',
};

const ACCENT_MIX_LABELS: Record<AccentMix, string> = {
  mixed: '混合（British + Australian + North American）',
  british: 'British English（RP / 地域バリエーション）中心',
  australian: 'Australian English 中心',
  north_american: 'North American（US / Canadian）中心',
  random: 'ランダム多アクセント混在（本番再現）',
};

const LISTENING_PART_LABELS: Record<ListeningPart, string> = {
  part1: 'Part 1（日常場面の2人対話・予約/手続き等）',
  part2: 'Part 2（日常場面のモノローグ・施設案内等）',
  part3: 'Part 3（学術場面の複数人ディスカッション）',
  part4: 'Part 4（大学講義モノローグ・専門トピック）',
};

const READING_TRACK_LABELS: Record<ReadingTrack, string> = {
  academic: 'Academic Module',
  general: 'General Training Module',
};

const READING_FORMAT_LABELS: Record<ReadingQuestionFormat, string> = {
  tfng: 'True / False / Not Given',
  multiple_choice: 'Multiple Choice（四肢択一）',
  gap_fill: 'Summary / Sentence Completion（空欄補充）',
  matching_headings: 'Matching Headings（段落見出し一致）',
};

const SPEAKING_PART_LABELS: Record<'part1' | 'part2' | 'part3', string> = {
  part1: 'Part 1（導入・日常トピックのQ&A）',
  part2: 'Part 2（Cue Card 1分準備 + 2分間スピーチ）',
  part3: 'Part 3（抽象的・社会的ディスカッション）',
};

const EXAMINER_STRICTNESS_LABELS: Record<ExaminerStrictness, string> = {
  standard: '標準的なIELTS公式試験官（礼儀正しいが中立・厳正）',
  strict: '厳格・ハイレベル志向の試験官（深掘り質問が多め・減点にシビア）',
  supportive: '学習者サポート重視（丁寧な誘導と具体的改善ヒント付き）',
};

const VOCAB_FOCUS_LABELS: Record<VocabularyFocus, string> = {
  collocations: '自然なアカデミック・コロケーション',
  paraphrasing: '高バンド向けパラフレーズ（言い換え）技術',
  topic_lexis: 'トピック固有の精密語彙（Less common lexical items）',
  cohesive_devices: '論理接続表現・談話標識（Coherence & Cohesion）',
};

export function buildPrompt(
  config: BuilderConfig,
  inputs: UserInputsState,
  templates: Record<string, PromptTemplateEntry>
): { templateId: string; promptText: string; wordEval: WordCountEvaluation } {
  const templateId = getTemplateIdForConfig(config);
  const entry = templates[templateId];
  const rawTemplate = entry ? entry.template : '';

  const wordCount = countWords(inputs.writingEssay);
  const wordEval = evaluateWordCountStatus(wordCount, config.writingTask);
  const categoryLabel =
    config.writingTask === 'task2'
      ? WRITING_CATEGORY_LABELS[config.writingCategory]
      : config.writingTask === 'task1_academic'
        ? 'グラフ・表・地図・プロセス図の客観的比較分析'
        : 'Formal / Semi-formal / Informal トーンに応じた手紙構成';

  const replacements: Record<string, string> = {
    model_adapter_note: `${MODEL_ADAPTER_NOTES[config.aiModel]} ${getBandGuidanceNote(config.targetBand)}`,
    target_score: config.targetBand,
    writing_task_label: WRITING_TASK_LABELS[config.writingTask],
    writing_category_label: categoryLabel,
    word_count: String(wordEval.count),
    min_words: String(wordEval.minRequired),
    recommended_words: wordEval.recommended,
    word_count_status: wordEval.statusLabel,
    question_text: inputs.writingQuestion.trim() || '（設問が未入力です。上部の問題文入力欄にトピックを入力してください）',
    user_essay: inputs.writingEssay.trim() || '（エッセイ本文が未入力です。解答を入力するとシステム計測語数とともに自動挿入されます）',
    listening_part_label: LISTENING_PART_LABELS[config.listeningPart],
    accent_mix_label: ACCENT_MIX_LABELS[config.accentMix],
    listening_topic: config.listeningTopic.trim() || 'University Academic Orientation & Research Project',
    reading_track_label: READING_TRACK_LABELS[config.readingTrack],
    reading_format_label: READING_FORMAT_LABELS[config.readingFormat],
    reading_topic: config.readingTopic.trim() || 'Urban Microclimates & Sustainable Architecture',
    speaking_part_label: SPEAKING_PART_LABELS[config.speakingPart],
    examiner_strictness_label: EXAMINER_STRICTNESS_LABELS[config.examinerStrictness],
    speaking_topic: config.speakingTopic.trim() || 'Technology and Human Communication',
    user_speaking_input:
      inputs.speakingUserResponse.trim() ||
      '面接を開始してください。まず試験官として最初の質問（またはPart 2のCue Card）を英語で提示してください。',
    vocab_focus_label: VOCAB_FOCUS_LABELS[config.vocabFocus],
    vocab_topic: config.vocabTopic.trim() || 'Environment, Climate Policy & Urbanisation',
    user_vocab_input:
      inputs.vocabUserSentence.trim() || '（任意の英文が入力された場合、その文をBand ' + config.targetBand + 'レベルにアップグレードしてください）',
  };

  let resolved = rawTemplate;
  for (const [key, value] of Object.entries(replacements)) {
    resolved = resolved.split(`{{${key}}}`).join(value);
  }

  return { templateId, promptText: resolved, wordEval };
}

export function normalizeObjectiveAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:"'’()]/g, '')
    .replace(/\s+/g, ' ');
}

export function gradeObjectiveQuestions(
  questions: ObjectiveQuestion[],
  userAnswers: Record<number, string>
): GradingSummary {
  const results: GradedQuestionResult[] = questions.map((q) => {
    const rawUser = userAnswers[q.id] ?? '';
    const normUser = normalizeObjectiveAnswer(rawUser);
    const validTargets = [q.correctAnswer, ...(q.acceptedAnswers ?? [])].map(normalizeObjectiveAnswer);
    const isCorrect = normUser.length > 0 && validTargets.includes(normUser);
    return {
      questionId: q.id,
      userAnswer: rawUser.trim(),
      correctAnswer: q.correctAnswer,
      isCorrect,
    };
  });

  const total = questions.length;
  const correctCount = results.filter((r) => r.isCorrect).length;
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  let estimatedBand = '4.0';
  if (percentage >= 95) estimatedBand = '9.0';
  else if (percentage >= 88) estimatedBand = '8.5';
  else if (percentage >= 78) estimatedBand = '8.0';
  else if (percentage >= 68) estimatedBand = '7.5';
  else if (percentage >= 58) estimatedBand = '7.0';
  else if (percentage >= 48) estimatedBand = '6.5';
  else if (percentage >= 38) estimatedBand = '6.0';
  else if (percentage >= 28) estimatedBand = '5.5';
  else if (percentage >= 18) estimatedBand = '5.0';
  else if (percentage >= 10) estimatedBand = '4.5';

  return {
    total,
    correctCount,
    percentage,
    estimatedBand,
    results,
  };
}

export function wrapPcmInWav(pcmBytes: Uint8Array, sampleRate = 24000, channels = 1, bitsPerSample = 16): Uint8Array {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = new Uint8Array(44);
  const view = new DataView(header.buffer);

  // "RIFF"
  view.setUint32(0, 0x52494646, false);
  view.setUint32(4, 36 + pcmBytes.byteLength, true);
  // "WAVE"
  view.setUint32(8, 0x57415645, false);
  // "fmt "
  view.setUint32(12, 0x666d7420, false);
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // AudioFormat = PCM
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  // "data"
  view.setUint32(36, 0x64617461, false);
  view.setUint32(40, pcmBytes.byteLength, true);

  const combined = new Uint8Array(44 + pcmBytes.byteLength);
  combined.set(header, 0);
  combined.set(pcmBytes, 44);
  return combined;
}
