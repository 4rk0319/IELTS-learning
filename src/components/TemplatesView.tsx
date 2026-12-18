import { RotateCcw, Save } from 'lucide-react';
import { useState } from 'react';
import type { PromptTemplateEntry } from '../types/ielts';

interface TemplatesViewProps {
  templates: Record<string, PromptTemplateEntry>;
  defaultTemplates: Record<string, PromptTemplateEntry>;
  onSaveTemplate: (id: string, nextTemplateText: string) => void;
  onResetAll: () => void;
}

export function TemplatesView({
  templates,
  defaultTemplates,
  onSaveTemplate,
  onResetAll,
}: TemplatesViewProps) {
  const entries = Object.values(templates);
  const [selectedId, setSelectedId] = useState(entries[0]?.id || 'writing_evaluate');
  const current = templates[selectedId] || entries[0];
  const [draft, setDraft] = useState(current?.template || '');
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setDraft(templates[id]?.template || '');
    setSavedNotice(false);
  };

  const handleSave = () => {
    if (!current) return;
    onSaveTemplate(current.id, draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleResetSingle = () => {
    if (!current || !defaultTemplates[current.id]) return;
    const orig = defaultTemplates[current.id].template;
    setDraft(orig);
    onSaveTemplate(current.id, orig);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            マスタープロンプト・テンプレート管理
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            ソースコードから分離管理されているJSONテンプレートを直接チューニングできます（変更はブラウザに保存されます）
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onResetAll();
            if (current && defaultTemplates[current.id]) {
              setDraft(defaultTemplates[current.id].template);
            }
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>全テンプレートを初期状態に戻す</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {entries.map((entry) => {
            const active = entry.id === current?.id;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => handleSelect(entry.id)}
                className={`w-full p-4 text-left transition-colors ${
                  active ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-mono-tabular text-slate-500 mb-0.5">
                  {entry.skill.toUpperCase()} · {entry.id}
                </div>
                <div className="text-sm font-semibold text-slate-900">{entry.label}</div>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{entry.description}</p>
              </button>
            );
          })}
        </div>

        {current && (
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">{current.label}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{current.description}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetSingle}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  初期値に戻す
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg transition-colors"
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{savedNotice ? '保存しました' : 'テンプレートを保存'}</span>
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="template-source-editor" className="block text-xs font-medium text-slate-600 mb-1.5">
                プロンプト本体（{`{{target_score}}`}, {`{{word_count}}`} などの動的変数をそのまま使用可能）
              </label>
              <textarea
                id="template-source-editor"
                rows={16}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="w-full p-3.5 text-xs sm:text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-900 leading-relaxed focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
