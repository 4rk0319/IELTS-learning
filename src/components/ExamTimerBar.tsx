import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { useEffect, useState } from 'react';

const PRESETS = [
  { id: 'w1', label: 'Writing T1 (20分)', seconds: 20 * 60 },
  { id: 'w2', label: 'Writing T2 (40分)', seconds: 40 * 60 },
  { id: 'rd', label: 'Reading 1パッセージ (20分)', seconds: 20 * 60 },
  { id: 'sp_prep', label: 'Speaking 準備 (1分)', seconds: 60 },
  { id: 'sp_talk', label: 'Speaking 本番 (2分)', seconds: 120 },
];

export function ExamTimerBar() {
  const [selectedPreset, setSelectedPreset] = useState('w2');
  const [remaining, setRemaining] = useState(40 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const handlePresetChange = (presetId: string) => {
    const found = PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setRunning(false);
    setSelectedPreset(presetId);
    setRemaining(found.seconds);
  };

  const handleReset = () => {
    const found = PRESETS.find((p) => p.id === selectedPreset);
    setRunning(false);
    setRemaining(found ? found.seconds : 40 * 60);
  };

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <aside
      aria-label="試験タイマーツール"
      className="bg-white border-t border-slate-200 mt-10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Timer className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <span>試験タイマー</span>
          </span>

          <label htmlFor="exam-timer-preset" className="sr-only">
            タイマープリセット選択
          </label>
          <select
            id="exam-timer-preset"
            value={selectedPreset}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-800"
          >
            {PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span
            data-testid="exam-timer-display"
            className={`font-mono-tabular text-lg font-semibold ${
              remaining === 0
                ? 'text-red-700'
                : remaining <= 60 && running
                  ? 'text-amber-700'
                  : 'text-slate-900'
            }`}
          >
            {formatted}
          </span>

          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            aria-label={running ? 'タイマーを一時停止' : 'タイマーを開始'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
          >
            {running ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{running ? '一時停止' : '開始'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="タイマーをリセット"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>リセット</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
