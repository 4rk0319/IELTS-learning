import { Award, FileText, Mic, MicOff, Play, RotateCcw, Send, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SPEAKING_TOPIC_PRESETS } from '../data/samplePresets';
import type { BuilderConfig, SpeakingTurn } from '../types/ielts';
import { MarkdownOutput } from './MarkdownOutput';

interface SpeakingWorkspaceProps {
  config: BuilderConfig;
  userInput: string;
  onChangeUserInput: (val: string) => void;
  onSaveResultSummary: (title: string, summary: string, outputMarkdown: string) => void;
}

function resolveSpeakingPresetQuestion(part: BuilderConfig['speakingPart'], topic: string): string {
  const presets = SPEAKING_TOPIC_PRESETS[part];
  const matched = presets.find((p) => p.topic === topic);
  return (matched ?? presets[0]).cueOrQuestion;
}

export function SpeakingWorkspace({
  config,
  userInput,
  onChangeUserInput,
  onSaveResultSummary,
}: SpeakingWorkspaceProps) {
  const [turns, setTurns] = useState<SpeakingTurn[]>([
    {
      role: 'examiner',
      text: resolveSpeakingPresetQuestion(config.speakingPart, config.speakingTopic),
      timestamp: '00:00',
    },
  ]);
  const [evaluation, setEvaluation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [error, setError] = useState('');
  const [prepSeconds, setPrepSeconds] = useState<number | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    setTurns((prev) => {
      if (prev.length === 1 && prev[0].role === 'examiner' && prev[0].timestamp === '00:00') {
        const nextPrompt = resolveSpeakingPresetQuestion(config.speakingPart, config.speakingTopic);
        if (prev[0].text === nextPrompt) return prev;
        return [{ role: 'examiner', text: nextPrompt, timestamp: '00:00' }];
      }
      return prev;
    });
  }, [config.speakingPart, config.speakingTopic]);

  useEffect(() => {
    if (prepSeconds === null || prepSeconds <= 0) return;
    const id = window.setInterval(() => {
      setPrepSeconds((s) => (s !== null && s > 1 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [prepSeconds]);

  const speakExaminerText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-GB';
    window.speechSynthesis.speak(utter);
  };

  const handleLoadSample = () => {
    const sample = resolveSpeakingPresetQuestion(config.speakingPart, config.speakingTopic);
    setTurns([{ role: 'examiner', text: sample, timestamp: '00:00' }]);
    setEvaluation('');
    setError('');
  };

  const handleStartAiInterview = async () => {
    setIsLoading(true);
    setError('');
    setEvaluation('');
    try {
      const res = await fetch('/api/ai/speaking-turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          part: config.speakingPart,
          strictness: config.examinerStrictness,
          topic: config.speakingTopic,
          targetBand: config.targetBand,
          history: [],
          action: 'next_question',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '面接の開始に失敗しました。');
        return;
      }
      setTurns([
        {
          role: 'examiner',
          text: data.output,
          timestamp: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setError('サーバーとの通信に失敗しました。');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendCandidateTurn = async () => {
    if (!userInput.trim()) return;
    const candidateTurn: SpeakingTurn = {
      role: 'candidate',
      text: userInput.trim(),
      timestamp: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
    };
    const nextHistory = [...turns, candidateTurn];
    setTurns(nextHistory);
    onChangeUserInput('');
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/ai/speaking-turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          part: config.speakingPart,
          strictness: config.examinerStrictness,
          topic: config.speakingTopic,
          targetBand: config.targetBand,
          history: nextHistory,
          action: 'next_question',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '試験官の応答生成に失敗しました。');
        return;
      }
      setTurns((prev) => [
        ...prev,
        {
          role: 'examiner',
          text: data.output,
          timestamp: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setError('サーバーとの通信に失敗しました。');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEvaluateInterview = async () => {
    const hasCandidateTurn = turns.some((t) => t.role === 'candidate') || userInput.trim().length > 0;
    if (!hasCandidateTurn) {
      setError('採点を行うには、少なくとも1回回答を入力または録音してください。');
      return;
    }

    const finalHistory = userInput.trim()
      ? [
          ...turns,
          {
            role: 'candidate' as const,
            text: userInput.trim(),
            timestamp: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
          },
        ]
      : turns;

    if (userInput.trim()) {
      setTurns(finalHistory);
      onChangeUserInput('');
    }

    setIsEvaluating(true);
    setError('');
    try {
      const res = await fetch('/api/ai/speaking-turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          part: config.speakingPart,
          strictness: config.examinerStrictness,
          topic: config.speakingTopic,
          targetBand: config.targetBand,
          history: finalHistory,
          action: 'evaluate_all',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '総合評価の生成に失敗しました。');
        return;
      }
      setEvaluation(data.output);
    } catch {
      setError('評価リクエスト中にエラーが発生しました。');
    } finally {
      setIsEvaluating(false);
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (audioBlob.size === 0) return;

        setIsTranscribing(true);
        try {
          const reader = new FileReader();
          reader.onloadend = async () => {
            const dataUrl = reader.result as string;
            const base64 = dataUrl.split(',')[1] || '';
            const res = await fetch('/api/ai/transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audioBase64: base64,
                mimeType: recorder.mimeType || 'audio/webm',
              }),
            });
            const data = await res.json();
            if (!res.ok) {
              setError(data.error || '音声文字起こしに失敗しました。');
            } else if (data.transcript) {
              onChangeUserInput(userInput ? `${userInput} ${data.transcript}` : data.transcript);
            }
            setIsTranscribing(false);
          };
          reader.readAsDataURL(audioBlob);
        } catch {
          setError('音声の変換中にエラーが発生しました。');
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setError('マイクへのアクセスが許可されていないか利用できません。テキスト入力でも回答できます。');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Interview Room */}
      <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Speaking 面接シミュレーター
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {config.speakingPart.toUpperCase()} · トピック: {config.speakingTopic || 'General'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>サンプル質問</span>
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={handleStartAiInterview}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>新しい質問を開始</span>
            </button>
          </div>
        </div>

        {/* Part 2 Cue Card Quick Timer */}
        {config.speakingPart === 'part2' && (
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-700">
              Part 2 本番タイマー（準備 1分 / スピーチ 2分）
            </span>
            <div className="flex items-center gap-2">
              {prepSeconds !== null && (
                <span className="font-mono-tabular text-sm font-semibold text-blue-900 mr-1">
                  {String(Math.floor(prepSeconds / 60)).padStart(2, '0')}:
                  {String(prepSeconds % 60).padStart(2, '0')}
                </span>
              )}
              <button
                type="button"
                onClick={() => setPrepSeconds(60)}
                className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-100 rounded-md"
              >
                準備 1:00
              </button>
              <button
                type="button"
                onClick={() => setPrepSeconds(120)}
                className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-100 rounded-md"
              >
                発話 2:00
              </button>
              {prepSeconds !== null && (
                <button
                  type="button"
                  onClick={() => setPrepSeconds(null)}
                  aria-label="Part 2 タイマーを閉じる"
                  className="p-1 text-slate-500 hover:text-slate-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}

        {error && (
          <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
            {error}
          </div>
        )}

        {/* Dialogue Log */}
        <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
          {turns.map((turn, idx) => (
            <div
              key={`${turn.role}-${idx}`}
              className={`p-3.5 rounded-lg border ${
                turn.role === 'examiner'
                  ? 'bg-slate-50 border-slate-200'
                  : 'bg-blue-50/40 border-blue-200/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-semibold text-slate-900">
                  {turn.role === 'examiner' ? 'Examiner（試験官）' : 'Candidate（あなた）'}
                </span>
                <div className="flex items-center gap-2">
                  {turn.role === 'examiner' && (
                    <button
                      type="button"
                      onClick={() => speakExaminerText(turn.text)}
                      aria-label="試験官の質問を音声で再生"
                      className="inline-flex items-center gap-1 text-xs text-blue-800 hover:underline"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>読み上げ</span>
                    </button>
                  )}
                  <span className="text-[11px] font-mono-tabular text-slate-400">{turn.timestamp}</span>
                </div>
              </div>
              <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">{turn.text}</p>
            </div>
          ))}
        </div>

        {/* Response Composer */}
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="speaking-response-input" className="text-xs font-medium text-slate-700">
              あなたの回答（音声録音またはテキスト入力）
            </label>
            <button
              type="button"
              disabled={isTranscribing}
              onClick={toggleRecording}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                isRecording
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isRecording ? <MicOff className="w-3.5 h-3.5" aria-hidden="true" /> : <Mic className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>
                {isTranscribing ? '文字起こし中...' : isRecording ? '録音を停止して文字起こし' : 'マイクで録音回答'}
              </span>
            </button>
          </div>

          <textarea
            id="speaking-response-input"
            rows={3}
            value={userInput}
            onChange={(e) => onChangeUserInput(e.target.value)}
            placeholder="英語で回答を入力するか、上の録音ボタンから発話を文字起こししてください..."
            className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 leading-relaxed focus:outline-none focus:border-blue-700"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={isEvaluating}
              onClick={handleEvaluateInterview}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Award className="w-4 h-4 text-blue-900" aria-hidden="true" />
              <span>{isEvaluating ? '総合評価を生成中...' : '面接を終了して4基準採点'}</span>
            </button>

            <button
              type="button"
              disabled={isLoading || !userInput.trim()}
              onClick={handleSendCandidateTurn}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isLoading ? '試験官応答待ち...' : '回答を送信（次の質問へ）'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right: Band Evaluation Output */}
      <div className="lg:col-span-6 space-y-4">
        {evaluation ? (
          <MarkdownOutput
            title="Speaking 総合評価・表現アップグレード"
            content={evaluation}
            onSaveHistory={() =>
              onSaveResultSummary(
                `Speaking (${config.speakingPart.toUpperCase()}): ${config.speakingTopic}`,
                `Target Band ${config.targetBand} 面接評価`,
                evaluation
              )
            }
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              面接後のバンドスコア評価がここに表示されます
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              試験官の質問に1〜3ターン回答した後、「面接を終了して4基準採点」を押すと、FC・LR・GRA・Pronunciation の4観点評価と自然な言い換え表現を提案します。
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
