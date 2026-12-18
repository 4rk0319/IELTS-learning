import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Info,
  MessageSquare,
  Play,
  RotateCcw,
  Send,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { postJsonApi } from '../utils/apiClient';
import { buildExternalAiUrls } from '../utils/promptEngine';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface PromptPreviewPanelProps {
  templateLabel: string;
  targetBand: string;
  aiModelLabel?: string;
  generatedPrompt: string;
  customPrompt: string | null;
  onChangeCustomPrompt: (val: string | null) => void;
  onCopyPrompt: () => void;
  copied: boolean;
  onExecuteAi?: () => void;
  isExecuting?: boolean;
  executeLabel?: string;
  backendAvailable?: boolean;
}

export function PromptPreviewPanel({
  templateLabel,
  targetBand,
  aiModelLabel = 'gemini',
  generatedPrompt,
  customPrompt,
  onChangeCustomPrompt,
  onCopyPrompt,
  copied,
  onExecuteAi,
  isExecuting = false,
  executeLabel = 'このプロンプトをAIで実行',
  backendAvailable = true,
}: PromptPreviewPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [followUpInput, setFollowUpInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');

  const activePrompt = customPrompt ?? generatedPrompt;
  const isModified = customPrompt !== null && customPrompt !== generatedPrompt;

  const { chatgptUrl, claudeUrl, prefilledInUrl } = useMemo(
    () => buildExternalAiUrls(activePrompt),
    [activePrompt]
  );

  const sendToBuiltInChat = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || chatLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextMessages = [...chatMessages, userMsg];
    setChatMessages(nextMessages);
    setChatError('');
    setChatLoading(true);

    const result = await postJsonApi<{ output?: string }>(
      '/api/ai/chat',
      {
        messages: nextMessages.map((m) => ({ role: m.role, text: m.text })),
        aiStyle: aiModelLabel,
      },
      'ビルトインAIとの通信に失敗しました。'
    );
    setChatLoading(false);
    if (!result.ok) {
      setChatError(result.error);
      return;
    }
    setChatMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: result.data.output || '',
      },
    ]);
  };

  return (
    <section
      aria-label="生成プロンプトプレビューと実行"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-blue-800 transition-colors focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">{templateLabel}</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 font-mono-tabular">
            <span aria-hidden="true">·</span>
            <span>Band {targetBand}</span>
            <span aria-hidden="true">·</span>
            <span>{activePrompt.length.toLocaleString()}文字</span>
            {isModified && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-700 font-medium">手動編集済み</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCopyPrompt}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{copied ? 'コピー済み' : 'コピー'}</span>
          </button>

          {backendAvailable && (
            <button
              type="button"
              aria-expanded={chatOpen}
              onClick={() => setChatOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                chatOpen
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ビルトインAIチャット</span>
            </button>
          )}

          <a
            href={chatgptUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onCopyPrompt}
            title={prefilledInUrl ? 'プロンプトを事前入力してChatGPTを開きます' : '長文のためクリップボードにコピーしてChatGPTを開きます'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              !backendAvailable
                ? 'bg-blue-900 text-white border-blue-900 hover:bg-blue-800'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span>{prefilledInUrl ? 'ChatGPTへ自動入力' : 'コピーしてChatGPTへ'}</span>
            <ExternalLink className={`w-3.5 h-3.5 ${!backendAvailable ? 'text-blue-200' : 'text-slate-400'}`} aria-hidden="true" />
          </a>

          <a
            href={claudeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onCopyPrompt}
            title={prefilledInUrl ? 'プロンプトを事前入力してClaudeを開きます' : '長文のためクリップボードにコピーしてClaudeを開きます'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <span>{prefilledInUrl ? 'Claudeへ自動入力' : 'コピーしてClaudeへ'}</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </a>

          {backendAvailable && onExecuteAi && (
            <button
              type="button"
              disabled={isExecuting}
              onClick={onExecuteAi}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isExecuting ? 'AI実行中...' : executeLabel}</span>
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="p-4 sm:p-5 border-t border-slate-200 space-y-3 bg-white">
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="prompt-editor-textarea" className="text-xs font-medium text-slate-600">
              自動生成されたIELTS特化プロンプト（必要に応じて直接微調整できます）
            </label>
            {isModified && (
              <button
                type="button"
                onClick={() => onChangeCustomPrompt(null)}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-800 hover:underline whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>テンプレート同期に戻す</span>
              </button>
            )}
          </div>

          <textarea
            id="prompt-editor-textarea"
            value={activePrompt}
            onChange={(e) => onChangeCustomPrompt(e.target.value)}
            rows={10}
            className="w-full p-3 text-xs sm:text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-800 leading-relaxed focus:outline-none focus:border-blue-700"
          />
        </div>
      )}

      {chatOpen && (
        <div className="p-4 sm:p-5 border-t border-slate-200 space-y-4 bg-white">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-start gap-2 text-xs text-slate-600 max-w-3xl leading-relaxed">
              <Info className="w-4 h-4 text-blue-800 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                Claude.ai や ChatGPT の公式Web画面は提供元のセキュリティ制限（X-Frame-Options / CSP）によりページ内ブラウザ（iframe）へ直接埋め込むことができないため、スタジオ内蔵のマルチターンAIチャットと、プロンプト自動入力URL（?q=）での外部タブ起動を提供しています。
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={chatLoading}
                onClick={() => sendToBuiltInChat(activePrompt)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>現在のプロンプトを送信</span>
              </button>

              {chatMessages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setChatMessages([]);
                    setChatError('');
                  }}
                  aria-label="ビルトインAIチャット履歴をクリア"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>クリア</span>
                </button>
              )}
            </div>
          </div>

          {chatError && (
            <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {chatError}
            </div>
          )}

          {chatMessages.length > 0 && (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-3.5 rounded-lg border ${
                    msg.role === 'user'
                      ? 'bg-slate-50 border-slate-200'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-500 mb-1.5">
                    {msg.role === 'user' ? 'あなた（送信プロンプト / 質問）' : 'ビルトインAI'}
                  </div>
                  {msg.role === 'user' ? (
                    <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-wrap leading-relaxed line-clamp-6">
                      {msg.text}
                    </p>
                  ) : (
                    <div className="ielts-markdown text-sm">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!followUpInput.trim()) return;
              const q = followUpInput;
              setFollowUpInput('');
              sendToBuiltInChat(q);
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <label htmlFor="builtin-ai-followup" className="sr-only">
              ビルトインAIへの追加質問
            </label>
            <input
              id="builtin-ai-followup"
              type="text"
              value={followUpInput}
              onChange={(e) => setFollowUpInput(e.target.value)}
              placeholder="追加質問や書き直し指示を入力（例: Band 5.0向けに表現をもっと優しく書き直して）..."
              className="flex-1 h-10 px-3.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
            />
            <button
              type="submit"
              disabled={chatLoading || !followUpInput.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-4 h-10 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{chatLoading ? '応答中...' : '送信'}</span>
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
