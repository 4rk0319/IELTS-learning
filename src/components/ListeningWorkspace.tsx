import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SAMPLE_LISTENING_TEST } from '../data/samplePresets';
import type { BuilderConfig, ListeningTestPayload } from '../types/ielts';
import { gradeObjectiveQuestions, type GradingSummary } from '../utils/promptEngine';

interface ListeningWorkspaceProps {
  config: BuilderConfig;
  onSaveResultSummary: (title: string, summary: string, outputMarkdown: string) => void;
}

type ExamStage = 'preread' | 'listen' | 'review';

const SPEEDS = [0.8, 0.9, 1.0, 1.15, 1.25];

export function ListeningWorkspace({ config, onSaveResultSummary }: ListeningWorkspaceProps) {
  const [testData, setTestData] = useState<ListeningTestPayload>(SAMPLE_LISTENING_TEST);
  const [stage, setStage] = useState<ExamStage>('preread');
  const [prereadSeconds, setPrereadSeconds] = useState(30);
  const [prereadActive, setPrereadActive] = useState(false);

  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioError, setAudioError] = useState('');
  const [scriptError, setScriptError] = useState('');

  const [isPlaying, setIsPlaying] = useState(false);
  const [isSpeechPlaying, setIsSpeechPlaying] = useState(false);
  const [activeTurnIdx, setActiveTurnIdx] = useState<number | null>(null);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showScript, setShowScript] = useState(false);

  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [grading, setGrading] = useState<GradingSummary | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechCancelledRef = useRef(false);

  // Clean up object URL on unmount or audio change
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [audioUrl]);

  // Pre-reading countdown
  useEffect(() => {
    if (!prereadActive) return;
    const id = window.setInterval(() => {
      setPrereadSeconds((prev) => {
        if (prev <= 1) {
          setPrereadActive(false);
          setStage('listen');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [prereadActive]);

  // Sync audio playbackRate
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const resetAttempt = (nextPayload: ListeningTestPayload) => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    speechCancelledRef.current = true;
    setTestData(nextPayload);
    setAudioUrl(null);
    setAudioError('');
    setScriptError('');
    setIsPlaying(false);
    setIsSpeechPlaying(false);
    setActiveTurnIdx(null);
    setCurrentTime(0);
    setDuration(0);
    setUserAnswers({});
    setGrading(null);
    setShowScript(false);
    setStage('preread');
    setPrereadSeconds(30);
    setPrereadActive(false);
  };

  const handleGenerateScript = async () => {
    setIsGeneratingScript(true);
    setScriptError('');
    try {
      const res = await fetch('/api/ai/listening-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          part: config.listeningPart,
          accentMix: config.accentMix,
          topic: config.listeningTopic,
          targetBand: config.targetBand,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setScriptError(data.error || 'スクリプト生成に失敗しました。');
        return;
      }
      resetAttempt(data as ListeningTestPayload);
    } catch {
      setScriptError('サーバー通信に失敗しました。');
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleGenerateAiAudio = async () => {
    setIsGeneratingAudio(true);
    setAudioError('');
    setStage('listen');
    try {
      const res = await fetch('/api/ai/listening-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ turns: testData.turns }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAudioError(data.error || '音声合成に失敗しました。');
        return;
      }

      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
      const nextUrl = URL.createObjectURL(blob);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      setAudioUrl(nextUrl);
      setCurrentTime(0);

      // Auto-start playback once ready
      window.setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.playbackRate = playbackRate;
          audioRef.current.play().catch(() => {});
        }
      }, 100);
    } catch {
      setAudioError('音声データの取得中にエラーが発生しました。');
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const handleBrowserSpeechPlay = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setAudioError('このブラウザは音声合成に対応していません。');
      return;
    }

    if (isSpeechPlaying) {
      speechCancelledRef.current = true;
      window.speechSynthesis.cancel();
      setIsSpeechPlaying(false);
      setActiveTurnIdx(null);
      return;
    }

    setStage('listen');
    setAudioError('');
    window.speechSynthesis.cancel();
    speechCancelledRef.current = false;
    setIsSpeechPlaying(true);

    const voices = window.speechSynthesis.getVoices();
    const pickVoiceForAccent = (accent: string) => {
      const langPrefix =
        accent === 'British' ? 'en-GB' : accent === 'Australian' ? 'en-AU' : accent === 'Canadian' ? 'en-CA' : 'en-US';
      return (
        voices.find((v) => v.lang.startsWith(langPrefix)) ||
        voices.find((v) => v.lang.startsWith('en')) ||
        null
      );
    };

    const speakTurn = (index: number) => {
      if (speechCancelledRef.current || index >= testData.turns.length) {
        setIsSpeechPlaying(false);
        setActiveTurnIdx(null);
        return;
      }

      const turn = testData.turns[index];
      setActiveTurnIdx(index);
      const utter = new SpeechSynthesisUtterance(turn.text);
      const matchedVoice = pickVoiceForAccent(turn.accent);
      if (matchedVoice) {
        utter.voice = matchedVoice;
        utter.lang = matchedVoice.lang;
      } else {
        utter.lang = turn.accent === 'British' ? 'en-GB' : turn.accent === 'Australian' ? 'en-AU' : 'en-US';
      }
      utter.rate = playbackRate;
      utter.onend = () => {
        if (!speechCancelledRef.current) {
          window.setTimeout(() => speakTurn(index + 1), 380);
        }
      };
      utter.onerror = () => {
        setIsSpeechPlaying(false);
        setActiveTurnIdx(null);
      };
      window.speechSynthesis.speak(utter);
    };

    speakTurn(0);
  };

  const toggleAudioPlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      el.playbackRate = playbackRate;
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  };

  const handleGradeAndReveal = () => {
    const summary = gradeObjectiveQuestions(testData.questions, userAnswers);
    setGrading(summary);
    setStage('review');
    setShowScript(true);

    const reviewMarkdown = [
      `## Listening 模擬試験結果: ${testData.title}`,
      `- 正解数: ${summary.correctCount} / ${summary.total} (${summary.percentage}%)`,
      `- 推定バンド換算: Band ${summary.estimatedBand}`,
      '',
      ...testData.questions.map((q) => {
        const res = summary.results.find((r) => r.questionId === q.id);
        return `### Q${q.id}: ${q.prompt}\n- あなたの回答: ${res?.userAnswer || '未回答'}\n- 正解: **${q.correctAnswer}**\n- 根拠: "${q.evidenceQuote}"\n- 解説: ${q.explanation}`;
      }),
    ].join('\n');

    onSaveResultSummary(
      `Listening: ${testData.title}`,
      `${summary.correctCount}/${summary.total}問正解 (Band ${summary.estimatedBand})`,
      reviewMarkdown
    );
  };

  const formatTime = (sec: number) => {
    const s = Math.floor(sec);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Exam Header & Generator Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{testData.partLabel}</span>
              <span aria-hidden="true">·</span>
              <span>話者アクセント: {testData.accentSummary}</span>
            </div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {testData.title}
            </h2>
            <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
              {testData.contextBrief}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => resetAttempt(SAMPLE_LISTENING_TEST)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>サンプル問題を読み込む</span>
            </button>

            <button
              type="button"
              disabled={isGeneratingScript}
              onClick={handleGenerateScript}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isGeneratingScript ? '問題を生成中...' : 'AIで新問題セットを生成'}</span>
            </button>
          </div>
        </div>

        {scriptError && (
          <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs sm:text-sm text-red-800">
            {scriptError}
          </div>
        )}

        {/* 3-Step Exam Progression */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'preread' as const, label: '1. 問題先読み' },
              { id: 'listen' as const, label: '2. 音声再生＆解答' },
              { id: 'review' as const, label: '3. 採点＆スクリプト確認' },
            ].map((step) => {
              const active = stage === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    if (step.id === 'review' && !grading) {
                      handleGradeAndReveal();
                    } else {
                      setStage(step.id);
                    }
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {step.label}
                </button>
              );
            })}
          </div>

          {stage === 'preread' && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-600 font-mono-tabular">
                先読み目安タイマー: {prereadSeconds}秒
              </span>
              <button
                type="button"
                onClick={() => setPrereadActive((p) => !p)}
                className="px-3 py-1 text-xs font-medium text-blue-900 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
              >
                {prereadActive ? 'タイマー停止' : '30秒先読みを開始'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Multi-Accent Audio Player */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Headphones className="w-5 h-5 text-blue-900 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                多アクセント音声プレイヤー
              </h3>
              <p className="text-xs text-slate-500">
                話者ごとに異なる地域アクセント（{testData.accentSummary}）を再現します
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isGeneratingAudio}
              onClick={handleGenerateAiAudio}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isGeneratingAudio ? 'AI音声を合成中...' : audioUrl ? 'AI音声を再合成' : 'AI多アクセント音声を合成'}</span>
            </button>

            <button
              type="button"
              onClick={handleBrowserSpeechPlay}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              {isSpeechPlaying ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{isSpeechPlaying ? '読み上げ停止' : 'ブラウザ音声で即時再生'}</span>
            </button>
          </div>
        </div>

        {audioError && (
          <div role="alert" className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
            {audioError}
          </div>
        )}

        {/* Audio Transport & Speed Controls */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-[240px]">
            {audioUrl ? (
              <>
                <audio
                  ref={audioRef}
                  src={audioUrl}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                  onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={toggleAudioPlay}
                  aria-label={isPlaying ? '音声を一時停止' : '音声を再生'}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-full bg-slate-900 text-white hover:bg-slate-800 shrink-0"
                >
                  {isPlaying ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
                </button>
                <input
                  type="range"
                  aria-label="音声再生位置"
                  min={0}
                  max={duration || 100}
                  step={0.1}
                  value={currentTime}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setCurrentTime(next);
                    if (audioRef.current) audioRef.current.currentTime = next;
                  }}
                  className="flex-1 accent-blue-900"
                />
                <span className="text-xs font-mono-tabular text-slate-600 whitespace-nowrap">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </>
            ) : (
              <span className="text-xs text-slate-500">
                {isSpeechPlaying && activeTurnIdx !== null
                  ? `ブラウザ音声再生中: セリフ ${activeTurnIdx + 1} / ${testData.turns.length} (${testData.turns[activeTurnIdx].speaker} · ${testData.turns[activeTurnIdx].accent})`
                  : '先読みが終わったら「AI多アクセント音声を合成」または「ブラウザ音声で即時再生」を押してください。'}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              <span className="text-[11px] font-medium text-slate-500 px-1.5">速度</span>
              {SPEEDS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackRate(spd)}
                  className={`px-2 py-1 text-xs font-mono-tabular rounded-md transition-colors ${
                    playbackRate === spd ? 'bg-white text-slate-900 font-semibold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowScript((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              {showScript ? <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> : <Eye className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{showScript ? 'スクリプトを隠す' : 'スクリプトを表示'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Questions + Optional Script */}
      <div className={`grid grid-cols-1 ${showScript ? 'lg:grid-cols-12' : ''} gap-6 items-start`}>
        {/* Questions Sheet */}
        <div className={`${showScript ? 'lg:col-span-6' : ''} bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5`}>
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-base font-semibold text-slate-900">
              設問シート（全{testData.questions.length}問）
            </h3>

            {grading && (
              <div
                data-testid="listening-score-summary"
                className="text-sm font-semibold font-mono-tabular text-blue-900"
              >
                {grading.correctCount} / {grading.total} 正解 · 推定 Band {grading.estimatedBand}
              </div>
            )}
          </div>

          <div className="space-y-5">
            {testData.questions.map((q) => {
              const result = grading?.results.find((r) => r.questionId === q.id);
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

                  {q.type === 'multiple_choice' && q.options ? (
                    <div className="space-y-2 pt-1">
                      {q.options.map((opt) => {
                        const checked = userAnswers[q.id] === opt;
                        return (
                          <label
                            key={opt}
                            className={`flex items-center gap-2.5 p-2.5 text-sm border rounded-lg cursor-pointer transition-colors ${
                              checked
                                ? 'border-blue-800 bg-blue-50/50 text-slate-900'
                                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`listening-q-${q.id}`}
                              value={opt}
                              checked={checked}
                              onChange={() => setUserAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                              className="accent-blue-900"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <div>
                      <label htmlFor={`listening-input-${q.id}`} className="sr-only">
                        Question {q.id} 解答入力
                      </label>
                      <input
                        id={`listening-input-${q.id}`}
                        type="text"
                        value={userAnswers[q.id] ?? ''}
                        onChange={(e) => setUserAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder="解答を入力..."
                        className="w-full sm:w-72 h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                      />
                    </div>
                  )}

                  {result && (
                    <div className="pt-2 space-y-1.5 text-xs">
                      <div
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          result.isCorrect ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {result.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {result.isCorrect ? '正解' : `不正解（正解: ${q.correctAnswer}）`}
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{q.explanation}</p>
                      <p className="text-slate-500 italic">Evidence: &ldquo;{q.evidenceQuote}&rdquo;</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            {grading ? (
              <button
                type="button"
                onClick={() => {
                  setUserAnswers({});
                  setGrading(null);
                  setStage('listen');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>もう一度解き直す</span>
              </button>
            ) : (
              <span className="text-xs text-slate-500">
                音声を聴き終えたら採点してスクリプトを確認できます
              </span>
            )}

            <button
              type="button"
              onClick={handleGradeAndReveal}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              解答を確定して採点・スクリプト表示
            </button>
          </div>
        </div>

        {/* Script Panel (only visible when toggled or in Step 3 Review) */}
        {showScript && (
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-slate-900">
              音声スクリプト（話者・アクセントタグ付き）
            </h3>
            <div className="space-y-4">
              {testData.turns.map((turn, idx) => (
                <div
                  key={`${turn.speaker}-${idx}`}
                  className={`pb-3 border-b border-slate-100 last:border-b-0 space-y-1 ${
                    activeTurnIdx === idx ? 'bg-blue-50/50 -mx-2 px-2 py-2 rounded-lg' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900">{turn.speaker}</span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span className="text-blue-800 font-medium">{turn.accent} Accent</span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span className="text-slate-500">{turn.role}</span>
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed">{turn.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
