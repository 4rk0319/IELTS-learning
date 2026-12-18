import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { ai, audioAi, extractGeminiError } from './src/server/geminiClient.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

// Allow GitHub Pages or configured external frontend origins to call /api/* when hosted as split backend
app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  const configuredOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const isAllowedOrigin =
    Boolean(origin) &&
    (configuredOrigins.includes(origin!) ||
      /^https:\/\/[a-z0-9-]+\.github\.io$/i.test(origin!) ||
      /^http:\/\/localhost:\d+$/.test(origin!));

  if (isAllowedOrigin && origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// 1. General IELTS Prompt Execution (Writing evaluation, model answer, brainstorm, vocabulary)
app.post('/api/ai/execute', async (req, res) => {
  try {
    const { prompt, systemInstruction } = req.body as {
      prompt?: string;
      systemInstruction?: string;
    };

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      res.status(400).json({ error: 'プロンプトが空です。内容を入力してください。' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY が未設定です。Settings > Secrets パネルでキーを設定してください。外部AI連携（コピーして開く）もそのまま利用できます。',
      });
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction:
        systemInstruction ||
        'You are a strict, authoritative Ex-IELTS Examiner. Follow the user prompt constraints precisely, avoid inflated praise, and use clean Markdown formatting.',
      store: false,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: 'AIからの応答テキストが空でした。再試行してください。' });
      return;
    }

    res.json({ output: text });
  } catch (err) {
    const formatted = extractGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 1b. Multi-turn Built-in AI Chat Route
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { messages, aiStyle } = req.body as {
      messages?: Array<{ role: 'user' | 'assistant'; text: string }>;
      aiStyle?: string;
    };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'メッセージが空です。' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY が未設定です。Settings > Secrets パネルでキーを設定するか、上の「コピーしてClaudeへ / ChatGPTへ」から外部AIをご利用ください。',
      });
      return;
    }

    const formattedTranscript =
      messages.length === 1
        ? messages[0].text
        : messages
            .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}:\n${m.text}`)
            .join('\n\n---\n\n') + '\n\n---\n\nAssistant:';

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: formattedTranscript,
      system_instruction: `You are an expert IELTS Academic Coach & Ex-Examiner inside a built-in AI workspace (${aiStyle || 'balanced'} mode). Respond directly to the latest user instruction in clean Markdown, keeping prior turns in context.`,
      store: false,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: 'AIからの応答が空でした。再試行してください。' });
      return;
    }

    res.json({ output: text });
  } catch (err) {
    const formatted = extractGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 2. Structured Listening Script + Questions Generator
app.post('/api/ai/listening-script', async (req, res) => {
  try {
    const { part, accentMix, topic, targetBand } = req.body as {
      part?: string;
      accentMix?: string;
      topic?: string;
      targetBand?: string;
    };

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY が未設定です。Settings > Secrets パネルで設定するか、サンプル問題を読み込んでお試しください。',
      });
      return;
    }

    const isDialogue = part === 'part1' || part === 'part3';
    const promptText = `Create an authentic IELTS Listening ${part || 'part3'} practice set at Band ${targetBand || '7.5'} difficulty on the topic: "${topic || 'Marine Biology Research Project'}".
Accent mix requirement: ${accentMix || 'mixed'}.
Speaker rules:
- If ${isDialogue ? 'dialogue (Part 1 or Part 3)' : 'monologue (Part 2 or Part 4)'}, use ${isDialogue ? 'exactly 2 distinct speakers (e.g., Speaker A and Speaker B) with contrasting accents (e.g., British and Australian or Canadian)' : 'exactly 1 speaker with a clear regional accent'}.
- Include realistic IELTS distractors (self-corrections, changed dates/numbers, contrasting opinions) and paraphrasing between script and questions.
- Create 4 authentic IELTS questions (mix of multiple_choice and gap_fill). For gap_fill, keep answers to 1-2 words or a number, and include wordLimitNote like "ONE WORD AND/OR A NUMBER".
- Provide clear Japanese explanations for each answer.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: promptText,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            partLabel: { type: 'string' },
            contextBrief: { type: 'string' },
            accentSummary: { type: 'string' },
            turns: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  speaker: { type: 'string' },
                  role: { type: 'string' },
                  accent: { type: 'string', enum: ['British', 'Australian', 'North American', 'Canadian'] },
                  voiceStyle: { type: 'string' },
                  text: { type: 'string' },
                },
                required: ['speaker', 'role', 'accent', 'voiceStyle', 'text'],
              },
            },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'integer' },
                  type: { type: 'string', enum: ['multiple_choice', 'gap_fill'] },
                  prompt: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  correctAnswer: { type: 'string' },
                  acceptedAnswers: { type: 'array', items: { type: 'string' } },
                  explanation: { type: 'string' },
                  evidenceQuote: { type: 'string' },
                  wordLimitNote: { type: 'string' },
                },
                required: ['id', 'type', 'prompt', 'correctAnswer', 'explanation', 'evidenceQuote'],
              },
            },
          },
          required: ['title', 'partLabel', 'contextBrief', 'accentSummary', 'turns', 'questions'],
        },
      },
    });

    const jsonStr = interaction.output_text?.trim();
    if (!jsonStr) {
      res.status(502).json({ error: 'リスニング問題の生成に失敗しました。' });
      return;
    }

    const parsed = JSON.parse(jsonStr);
    res.json(parsed);
  } catch (err) {
    const formatted = extractGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 3. Multi-Accent Listening Audio Synthesis (Gemini 3.8 Flash TTS on v1beta)
app.post('/api/ai/listening-audio', async (req, res) => {
  try {
    const { turns } = req.body as {
      turns?: Array<{
        speaker: string;
        role: string;
        accent: string;
        voiceStyle: string;
        text: string;
      }>;
    };

    if (!turns || !Array.isArray(turns) || turns.length === 0) {
      res.status(400).json({ error: '音声化するスクリプトがありません。' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY が未設定です。ブラウザ音声（Web Speech API）での再生をお試しください。',
      });
      return;
    }

    const uniqueSpeakers = Array.from(new Set(turns.map((t) => t.speaker))).slice(0, 2);
    const voicePool = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'] as const;

    const accentInstruction = (accent: string, style: string) => {
      if (accent === 'British') return `Natural British RP accent, ${style || 'clear academic tone'}`;
      if (accent === 'Australian') return `Natural Australian accent, ${style || 'conversational university tone'}`;
      if (accent === 'Canadian') return `Natural Canadian English accent, ${style || 'measured clear delivery'}`;
      return `Natural North American accent, ${style || 'articulate clear speech'}`;
    };

    const isMultiSpeaker = uniqueSpeakers.length >= 2;
    const speakerMap = new Map<string, string>();
    uniqueSpeakers.forEach((sp, idx) => {
      speakerMap.set(sp, voicePool[idx % voicePool.length]);
    });

    const inputBlocks = turns.map((turn) => {
      const assignedSpeaker = speakerMap.has(turn.speaker) ? turn.speaker : uniqueSpeakers[0];
      return {
        type: 'text' as const,
        text: isMultiSpeaker ? `${assignedSpeaker}: ${turn.text}` : turn.text,
        annotations: [
          {
            type: 'speech_metadata' as const,
            ...(isMultiSpeaker ? { speaker: assignedSpeaker } : {}),
            style: accentInstruction(turn.accent, turn.voiceStyle),
          },
        ],
      };
    });

    const speechConfig = isMultiSpeaker
      ? {
          speakers: uniqueSpeakers.map((sp, idx) => ({
            speaker: sp,
            voice: voicePool[idx % voicePool.length],
          })),
        }
      : [
          {
            language: turns[0].accent === 'British' ? 'en-GB' : turns[0].accent === 'Australian' ? 'en-AU' : 'en-US',
            voice: voicePool[0],
          },
        ];

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-tts',
      input: inputBlocks,
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: speechConfig,
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: '音声データの生成に失敗しました。' });
      return;
    }

    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    });
  } catch (err) {
    const formatted = extractGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 4. Structured Reading Passage + Questions Generator
app.post('/api/ai/reading', async (req, res) => {
  try {
    const { track, format, topic, targetBand } = req.body as {
      track?: string;
      format?: string;
      topic?: string;
      targetBand?: string;
    };

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY が未設定です。サンプルパッセージを読み込んでお試しください。',
      });
      return;
    }

    const promptText = `Create an authentic IELTS ${track || 'academic'} Reading passage (4 paragraphs labeled A, B, C, D, ~480 words total) on the topic: "${topic || 'Urban Microclimates'}".
Target level: Band ${targetBand || '7.5'}.
Primary question format focus: ${format || 'tfng'}.
Include 5 authentic IELTS questions (if tfng, use options ["TRUE", "FALSE", "NOT GIVEN"]; if multiple_choice, include 4 options; if gap_fill, use ONE WORD ONLY / TWO WORDS).
Provide exact evidenceQuote from the passage and detailed Japanese explanations highlighting paraphrasing.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: promptText,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            trackLabel: { type: 'string' },
            topic: { type: 'string' },
            paragraphs: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  label: { type: 'string' },
                  text: { type: 'string' },
                },
                required: ['label', 'text'],
              },
            },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'integer' },
                  type: { type: 'string', enum: ['tfng', 'multiple_choice', 'gap_fill'] },
                  prompt: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  correctAnswer: { type: 'string' },
                  acceptedAnswers: { type: 'array', items: { type: 'string' } },
                  explanation: { type: 'string' },
                  evidenceQuote: { type: 'string' },
                  wordLimitNote: { type: 'string' },
                },
                required: ['id', 'type', 'prompt', 'correctAnswer', 'explanation', 'evidenceQuote'],
              },
            },
          },
          required: ['title', 'trackLabel', 'topic', 'paragraphs', 'questions'],
        },
      },
    });

    const jsonStr = interaction.output_text?.trim();
    if (!jsonStr) {
      res.status(502).json({ error: 'リーディング問題の生成に失敗しました。' });
      return;
    }

    res.json(JSON.parse(jsonStr));
  } catch (err) {
    const formatted = extractGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 5. Speaking Examiner Multi-turn & Evaluation
app.post('/api/ai/speaking-turn', async (req, res) => {
  try {
    const { part, strictness, topic, targetBand, history, action } = req.body as {
      part?: string;
      strictness?: string;
      topic?: string;
      targetBand?: string;
      history?: Array<{ role: string; text: string }>;
      action?: 'next_question' | 'evaluate_all';
    };

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY が未設定です。Settings > Secrets パネルでキーを設定してください。',
      });
      return;
    }

    const transcriptText = (history || [])
      .map((t) => `${t.role === 'examiner' ? 'Examiner' : 'Candidate'}: ${t.text}`)
      .join('\n');

    const promptText =
      action === 'evaluate_all'
        ? `Evaluate the candidate's IELTS Speaking ${part || 'part2'} performance below.
Examiner strictness: ${strictness || 'standard'}. Target Band: ${targetBand || '7.5'}. Topic: ${topic || 'General'}.
Provide in Japanese (Markdown):
1. Overall Estimated Band & 4-Criterion Table (Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation/Naturalness)
2. Specific sentence upgrades (Candidate's phrase -> Band ${targetBand || '7.5'}+ academic/idiomatic upgrade)
3. Next practice focus.

Transcript:
${transcriptText}`
        : `You are an IELTS Speaking Examiner (attitude: ${strictness || 'standard'}) conducting ${part || 'part2'} on the topic "${topic || 'Technology'}".
Conversation so far:
${transcriptText || '(Start of interview)'}

Respond strictly as the IELTS Examiner in natural spoken English: acknowledge briefly (no teaching or praising mid-test) and ask the next realistic IELTS follow-up question (or present a concise Cue Card if starting Part 2). Keep it to 1-3 sentences.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: promptText,
      store: false,
    });

    res.json({ output: interaction.output_text?.trim() || '' });
  } catch (err) {
    const formatted = extractGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 6. Audio Transcription for Speaking (Gemini 3.5 Transcribe on v1beta)
app.post('/api/ai/transcribe', async (req, res) => {
  try {
    const { audioBase64, mimeType } = req.body as {
      audioBase64?: string;
      mimeType?: string;
    };

    if (!audioBase64) {
      res.status(400).json({ error: '音声データが送信されていません。' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY が未設定のため音声文字起こしを利用できません。',
      });
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: audioBase64,
          mime_type: mimeType || 'audio/webm',
        },
        {
          type: 'text',
          text: 'Transcribe the English spoken response accurately verbatim, including natural pauses or hesitations if clear.',
        },
      ],
      store: false,
    });

    res.json({ transcript: interaction.output_text?.trim() || '' });
  } catch (err) {
    const formatted = extractGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`IELTS Prompt Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
