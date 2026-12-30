import { motion } from 'framer-motion';
import { AlertTriangle, ArrowLeft, RefreshCw, Settings } from 'lucide-react';

interface ErrorStateProps {
  message: string;
  mcpServerUrl: string;
  onRetry: () => void;
  onBack: () => void;
  onOpenSettings: () => void;
}

export function ErrorState({
  message,
  mcpServerUrl,
  onRetry,
  onBack,
  onOpenSettings,
}: ErrorStateProps) {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-xl items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel w-full rounded-2xl p-8 text-center"
        role="alert"
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>

        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Prediction unavailable
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {message}
        </p>

        <p className="mt-4 break-all rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 px-3 py-2 font-mono text-xs text-slate-600 dark:text-slate-400">
          {mcpServerUrl || 'MCP Server URL not configured'}
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-600/20 hover:shadow-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 px-5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 hover:border-violet-400/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Edit skills</span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
