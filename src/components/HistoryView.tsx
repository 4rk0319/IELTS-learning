import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { StudyHistoryItem } from '../types/ielts';
import { MarkdownOutput } from './MarkdownOutput';

interface HistoryViewProps {
  items: StudyHistoryItem[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onGoToWorkspace: () => void;
}

export function HistoryView({
  items,
  onDelete,
  onClearAll,
  onGoToWorkspace,
}: HistoryViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id ?? null);
  const selected = items.find((i) => i.id === selectedId) ?? items[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">学習履歴</h1>
          <p className="text-sm text-slate-600 mt-1">
            保存した添削結果・模擬試験スコア・生成教材を振り返ることができます
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>履歴をすべて削除</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            まだ保存された学習履歴がありません
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Writingの添削やListening・Readingの採点結果で「履歴に保存」を押すと、ここに記録が蓄積されます。
          </p>
          <button
            type="button"
            onClick={onGoToWorkspace}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg transition-colors"
          >
            Workspaceへ戻る
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
            {items.map((item) => {
              const active = item.id === selected?.id;
              return (
                <div
                  key={item.id}
                  className={`p-4 flex items-start justify-between gap-3 ${
                    active ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className="text-left flex-1 min-w-0"
                  >
                    <div className="text-xs text-slate-500 font-mono-tabular">
                      {item.skill.toUpperCase()} · Band {item.targetBand} · {item.createdAt}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5 truncate">{item.summary}</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`${item.title} を履歴から削除`}
                    className="p-1.5 text-slate-400 hover:text-red-700 rounded-md shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-8">
            {selected && (
              <MarkdownOutput
                title={`${selected.title} (${selected.createdAt})`}
                content={selected.outputContent}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
