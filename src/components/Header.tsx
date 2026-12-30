import { Moon, Settings, Sun } from 'lucide-react';

export type ApiStatus = 'checking' | 'online' | 'offline';

interface HeaderProps {
  apiStatus: ApiStatus;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onLogoClick: () => void;
}

export function Header({
  apiStatus,
  theme,
  onToggleTheme,
  onOpenSettings,
  onLogoClick,
}: HeaderProps) {
  const statusLabel =
    apiStatus === 'online'
      ? 'Online'
      : apiStatus === 'offline'
      ? 'Offline'
      : 'Checking';

  const dotColor =
    apiStatus === 'online'
      ? 'bg-emerald-500 dark:bg-emerald-400'
      : apiStatus === 'offline'
      ? 'bg-rose-500 dark:bg-rose-400'
      : 'bg-amber-400';

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-slate-200/70 dark:border-slate-800/70 bg-white/70 dark:bg-[#050814]/70 backdrop-blur-xl transition-colors">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand mark */}
        <button
          type="button"
          onClick={onLogoClick}
          className="group flex items-center gap-2.5 rounded-lg py-1 pr-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="SkillMatch AI Home"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-sm shadow-violet-500/25">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <circle cx="6" cy="12" r="2" fill="currentColor" />
              <circle cx="12" cy="6" r="2" fill="currentColor" />
              <circle cx="18" cy="12" r="2" fill="currentColor" />
              <circle cx="12" cy="18" r="2" fill="currentColor" />
              <path
                d="M7.5 10.5L10.5 7.5M13.5 7.5L16.5 10.5M16.5 13.5L13.5 16.5M10.5 16.5L7.5 13.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            SkillMatch{' '}
            <span className="bg-gradient-to-r from-violet-600 to-cyan-500 dark:from-violet-400 dark:to-cyan-400 bg-clip-text text-transparent">
              AI
            </span>
          </span>
        </button>

        {/* Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex items-center gap-2 rounded-lg border border-slate-200/80 dark:border-slate-700/70 bg-white/70 dark:bg-slate-900/60 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-violet-400/60 dark:hover:border-violet-400/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={`MCP status: ${statusLabel}. Click to open settings.`}
            title={`MCP Status: ${statusLabel}`}
          >
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${dotColor} ${
                apiStatus === 'checking' ? 'animate-pulse' : ''
              }`}
              aria-hidden="true"
            />
            <span>{statusLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200/80 dark:border-slate-700/70 bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 hover:border-violet-400/60 dark:hover:border-violet-400/50 hover:text-violet-600 dark:hover:text-cyan-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 shrink-0 cursor-pointer"
            aria-label="Open MCP settings"
            title="MCP Settings"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200/80 dark:border-slate-700/70 bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 hover:border-violet-400/60 dark:hover:border-violet-400/50 hover:text-violet-600 dark:hover:text-cyan-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 shrink-0 cursor-pointer"
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
