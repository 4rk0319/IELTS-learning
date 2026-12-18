import { Check, Copy } from 'lucide-react';

export type ActivePage = 'workspace' | 'templates' | 'history' | 'guide';

interface TopNavProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onCopyPrompt: () => void;
  copied: boolean;
  historyCount: number;
}

export function TopNav({
  activePage,
  onNavigate,
  onCopyPrompt,
  copied,
  historyCount,
}: TopNavProps) {
  const navItems: { id: ActivePage; label: string }[] = [
    { id: 'workspace', label: 'Workspace' },
    { id: 'templates', label: 'Templates' },
    { id: 'history', label: historyCount > 0 ? `History (${historyCount})` : 'History' },
    { id: 'guide', label: 'Band Guide' },
  ];

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark (single-line, no subtitle or badge) */}
        <button
          type="button"
          onClick={() => onNavigate('workspace')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          IELTS Prompt Studio
        </button>

        {/* Zone 2: 4 single-line navigation links */}
        <nav aria-label="メインナビゲーション" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`text-sm font-medium py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  isActive
                    ? 'border-blue-800 text-slate-900'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onCopyPrompt}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
            <span>{copied ? 'コピー完了' : 'プロンプトをコピー'}</span>
          </button>
        </div>
      </div>

      {/* Mobile single-row sub-nav */}
      <nav
        aria-label="モバイルナビゲーション"
        className="md:hidden flex items-center gap-4 px-4 py-2 border-t border-slate-100 overflow-x-auto"
      >
        {navItems.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`text-xs font-medium py-1 border-b-2 whitespace-nowrap shrink-0 ${
                isActive ? 'border-blue-800 text-slate-900' : 'border-transparent text-slate-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
