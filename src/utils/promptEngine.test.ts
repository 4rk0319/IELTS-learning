import test from 'node:test';
import assert from 'node:assert/strict';
import templatesJson from '../prompts/templates.json';
import type { BuilderConfig, ObjectiveQuestion, PromptTemplateEntry } from '../types/ielts';
import {
  LISTENING_TOPIC_PRESETS,
  READING_TOPIC_PRESETS,
  SPEAKING_TOPIC_PRESETS,
  VOCAB_TOPIC_PRESETS,
  WRITING_TOPIC_PRESETS,
} from '../data/samplePresets';
import { parseApiResponse, resolveApiUrl } from './apiClient';
import {
  buildExternalAiUrls,
  buildPrompt,
  countWords,
  evaluateWordCountStatus,
  getBandGuidanceNote,
  gradeObjectiveQuestions,
  wrapPcmInWav,
} from './promptEngine';

const templates = templatesJson as Record<string, PromptTemplateEntry>;

const baseConfig: BuilderConfig = {
  skill: 'writing',
  aiModel: 'gemini',
  targetBand: '7.5',
  writingTask: 'task2',
  writingCategory: 'opinion',
  writingMode: 'evaluate',
  speakingPart: 'part2',
  examinerStrictness: 'strict',
  speakingTopic: 'Urban Parks',
  readingTrack: 'academic',
  readingFormat: 'tfng',
  readingTopic: 'Urban Microclimates',
  listeningPart: 'part3',
  accentMix: 'mixed',
  listeningTopic: 'Marine Biology Fieldwork',
  vocabFocus: 'collocations',
  vocabTopic: 'Environment',
};

test('countWords handles hyphenated words, contractions, and punctuation accurately', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('   \n\t  '), 0);
  assert.equal(countWords("Well-being shouldn't be overlooked in 21st-century cities."), 7);
});

test('evaluateWordCountStatus enforces 250 words for Task 2 and 150 words for Task 1', () => {
  const shortTask2 = evaluateWordCountStatus(243, 'task2');
  assert.equal(shortTask2.minRequired, 250);
  assert.equal(shortTask2.meetsMinimum, false);
  assert.equal(shortTask2.deficit, 7);

  const okTask1 = evaluateWordCountStatus(155, 'task1_academic');
  assert.equal(okTask1.minRequired, 150);
  assert.equal(okTask1.meetsMinimum, true);
  assert.equal(okTask1.deficit, 0);
});

test('buildPrompt injects system-measured word count and supports lower bands (4.0-5.5)', () => {
  const sampleEssay = Array.from({ length: 255 }, (_, i) => `word${i}`).join(' ');
  const { templateId, promptText, wordEval } = buildPrompt(
    { ...baseConfig, targetBand: '4.5' },
    {
      writingQuestion: 'Some people think public libraries are obsolete.',
      writingEssay: sampleEssay,
      speakingUserResponse: '',
      vocabUserSentence: '',
    },
    templates
  );

  assert.equal(templateId, 'writing_evaluate');
  assert.equal(wordEval.count, 255);
  assert.match(promptText, /システム計測語数: 255語/);
  assert.match(promptText, /Band 4\.5/);
  assert.match(getBandGuidanceNote('4.5'), /基礎〜中級レベル/);
  assert.equal(/\{\{[a-zA-Z0-9_]+\}\}/.test(promptText), false);
});

test('buildPrompt resolves listening, reading, speaking, and vocabulary templates cleanly', () => {
  const skills: BuilderConfig['skill'][] = ['listening', 'reading', 'speaking', 'vocabulary'];
  for (const skill of skills) {
    const { promptText } = buildPrompt(
      { ...baseConfig, skill },
      {
        writingQuestion: '',
        writingEssay: '',
        speakingUserResponse: 'I strongly believe parks improve mental health.',
        vocabUserSentence: 'Pollution is a big problem.',
      },
      templates
    );
    assert.ok(promptText.length > 100);
    assert.equal(/\{\{[a-zA-Z0-9_]+\}\}/.test(promptText), false);
  }
});

test('gradeObjectiveQuestions covers full Band 4.0 to 9.0 range and normalizes answers', () => {
  const questions: ObjectiveQuestion[] = [
    {
      id: 1,
      type: 'tfng',
      prompt: 'The author claims urban roofs cool cities.',
      correctAnswer: 'TRUE',
      explanation: 'Paragraph A directly states this.',
      evidenceQuote: 'Green roofs lower ambient temperatures.',
    },
    {
      id: 2,
      type: 'gap_fill',
      prompt: 'The study lasted ______ months.',
      correctAnswer: '18',
      acceptedAnswers: ['eighteen'],
      explanation: 'Mentioned in line 4.',
      evidenceQuote: 'over an eighteen-month trial',
    },
  ];

  const perfect = gradeObjectiveQuestions(questions, {
    1: ' true ',
    2: 'Eighteen.',
  });
  assert.equal(perfect.correctCount, 2);
  assert.equal(perfect.percentage, 100);
  assert.equal(perfect.estimatedBand, '9.0');

  const zero = gradeObjectiveQuestions(questions, {
    1: 'FALSE',
    2: 'wrong',
  });
  assert.equal(zero.correctCount, 0);
  assert.equal(zero.estimatedBand, '4.0');
});

test('buildExternalAiUrls pre-fills short prompts and falls back cleanly for very long prompts', () => {
  const shortUrls = buildExternalAiUrls('Evaluate my IELTS essay for Band 5.0');
  assert.equal(shortUrls.prefilledInUrl, true);
  assert.match(shortUrls.claudeUrl, /^https:\/\/claude\.ai\/new\?q=/);
  assert.match(shortUrls.chatgptUrl, /^https:\/\/chatgpt\.com\/\?q=/);

  const longPrompt = 'word '.repeat(600);
  const longUrls = buildExternalAiUrls(longPrompt);
  assert.equal(longUrls.prefilledInUrl, false);
  assert.equal(longUrls.claudeUrl, 'https://claude.ai/new');
  assert.equal(longUrls.chatgptUrl, 'https://chatgpt.com/');
});

test('wrapPcmInWav prepends a valid 44-byte RIFF/WAVE header', () => {
  const pcm = new Uint8Array([1, 2, 3, 4, 5, 6]);
  const wav = wrapPcmInWav(pcm, 24000, 1, 16);
  assert.equal(wav.byteLength, 50);
  assert.equal(String.fromCharCode(wav[0], wav[1], wav[2], wav[3]), 'RIFF');
  assert.equal(String.fromCharCode(wav[8], wav[9], wav[10], wav[11]), 'WAVE');
});

test('part-specific presets cover every Listening/Reading/Speaking/Vocab/Writing mode cleanly', () => {
  for (const part of ['part1', 'part2', 'part3', 'part4'] as const) {
    assert.ok(LISTENING_TOPIC_PRESETS[part].length >= 4, `Listening ${part} needs >= 4 presets`);
    const { promptText } = buildPrompt(
      { ...baseConfig, skill: 'listening', listeningPart: part, listeningTopic: LISTENING_TOPIC_PRESETS[part][0].topic },
      { writingQuestion: '', writingEssay: '', speakingUserResponse: '', vocabUserSentence: '' },
      templates
    );
    assert.ok(promptText.includes(LISTENING_TOPIC_PRESETS[part][0].topic));
  }

  for (const track of ['academic', 'general'] as const) {
    assert.ok(READING_TOPIC_PRESETS[track].length >= 4, `Reading ${track} needs >= 4 presets`);
    const { promptText } = buildPrompt(
      { ...baseConfig, skill: 'reading', readingTrack: track, readingTopic: READING_TOPIC_PRESETS[track][0].topic },
      { writingQuestion: '', writingEssay: '', speakingUserResponse: '', vocabUserSentence: '' },
      templates
    );
    assert.ok(promptText.includes(READING_TOPIC_PRESETS[track][0].topic));
  }

  for (const part of ['part1', 'part2', 'part3'] as const) {
    assert.ok(SPEAKING_TOPIC_PRESETS[part].length >= 4, `Speaking ${part} needs >= 4 presets`);
    assert.ok(SPEAKING_TOPIC_PRESETS[part].every((item) => item.cueOrQuestion.trim().length > 10));
  }

  for (const focus of ['collocations', 'paraphrasing', 'topic_lexis', 'cohesive_devices'] as const) {
    assert.ok(VOCAB_TOPIC_PRESETS[focus].length >= 4, `Vocab ${focus} needs >= 4 presets`);
    assert.ok(VOCAB_TOPIC_PRESETS[focus].every((item) => item.sampleSentence.trim().length > 10));
  }

  assert.ok(WRITING_TOPIC_PRESETS.filter((p) => p.task === 'task1_academic').length >= 4);
  assert.ok(WRITING_TOPIC_PRESETS.filter((p) => p.task === 'task1_general').length >= 4);
  for (const cat of ['opinion', 'discussion', 'problem_solution', 'advantages_disadvantages', 'double_question'] as const) {
    assert.ok(
      WRITING_TOPIC_PRESETS.filter((p) => p.task === 'task2' && p.category === cat).length >= 2,
      `Writing Task 2 ${cat} needs >= 2 presets`
    );
  }
});

test('parseApiResponse handles static GitHub Pages 404 HTML and valid JSON responses cleanly', async () => {
  const static404 = new Response('<!doctype html><html><body>404 Not Found</body></html>', {
    status: 404,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
  const staticRes = await parseApiResponse<{ output: string }>(static404, 'fallback');
  assert.equal(staticRes.ok, false);
  if (!staticRes.ok) {
    assert.equal(staticRes.isStaticHost, true);
    assert.match(staticRes.error, /GitHub Pages/);
  }

  const okJson = new Response(JSON.stringify({ output: 'Band 7.5 feedback' }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
  const okRes = await parseApiResponse<{ output: string }>(okJson, 'fallback');
  assert.equal(okRes.ok, true);
  if (okRes.ok) {
    assert.equal(okRes.data.output, 'Band 7.5 feedback');
  }

  const errJson = new Response(JSON.stringify({ error: 'GEMINI_API_KEY が未設定です' }), {
    status: 503,
    headers: { 'content-type': 'application/json' },
  });
  const errRes = await parseApiResponse<{ output: string }>(errJson, 'fallback');
  assert.equal(errRes.ok, false);
  if (!errRes.ok) {
    assert.equal(errRes.isStaticHost, false);
    assert.match(errRes.error, /GEMINI_API_KEY/);
  }
});

test('resolveApiUrl joins configured backend base URL cleanly without double slashes', () => {
  assert.equal(resolveApiUrl('/api/health', ''), '/api/health');
  assert.equal(resolveApiUrl('api/ai/execute', 'https://ielts-api.example.com/'), 'https://ielts-api.example.com/api/ai/execute');
});



