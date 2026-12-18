import { BookmarkCheck, BookmarkPlus, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownOutputProps {
  title: string;
  content: string;
  onSaveHistory?: () => void;
  saved?: boolean;
}

export function MarkdownOutput({ title, content, onSaveHistory, saved = false }: MarkdownOutputProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-base font-semibold text-slate-900">{title}</h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{copied ? 'コピー済み' : '出力をコピー'}</span>
          </button>

          {onSaveHistory && (
            <button
              type="button"
              onClick={onSaveHistory}
              disabled={saved}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:text-emerald-700 rounded-lg transition-colors whitespace-nowrap"
            >
              {saved ? (
                <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{saved ? '履歴に保存済み' : '履歴に保存'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6 ielts-markdown text-sm sm:text-[15px] leading-relaxed">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
      </div>
    </div>
  );
}
