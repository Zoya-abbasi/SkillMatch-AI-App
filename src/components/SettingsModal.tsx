import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, RefreshCw, Trash2, X } from 'lucide-react';
import {
  MCP_URL_EXAMPLE,
  isValidHttpUrl,
  normalizeMcpUrl,
  type HealthCheckResult,
} from '../services/api';
import type { ApiStatus } from './Header';

interface SettingsModalProps {
  isOpen: boolean;
  mcpServerUrl: string;
  apiStatus: ApiStatus;
  healthInfo: HealthCheckResult | null;
  onClose: () => void;
  onSaveMcpServerUrl: (nextUrl: string) => void;
  onTestHealth: (url?: string) => Promise<HealthCheckResult>;
}

export function SettingsModal({
  isOpen,
  mcpServerUrl,
  apiStatus,
  healthInfo,
  onClose,
  onSaveMcpServerUrl,
  onTestHealth,
}: SettingsModalProps) {
  const [draftUrl, setDraftUrl] = useState(mcpServerUrl);
  const [error, setError] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [testFeedback, setTestFeedback] = useState<HealthCheckResult | null>(
    null
  );

  useEffect(() => {
    if (isOpen) {
      setDraftUrl(mcpServerUrl);
      setError('');
      setTestFeedback(healthInfo);
    }
  }, [isOpen, mcpServerUrl, healthInfo]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeMcpUrl(draftUrl);
    if (cleaned && !isValidHttpUrl(cleaned)) {
      setError('Please enter a valid https:// or http:// MCP Server URL.');
      return;
    }
    setError('');
    onSaveMcpServerUrl(cleaned);
    onClose();
  };

  const handleTest = async () => {
    const cleaned = normalizeMcpUrl(draftUrl);
    if (!cleaned) {
      setError('Please enter your MCP Server URL before testing.');
      return;
    }
    if (!isValidHttpUrl(cleaned)) {
      setError('Please enter a valid https:// or http:// URL before testing.');
      return;
    }
    setError('');
    setIsTesting(true);
    try {
      const result = await onTestHealth(cleaned);
      setTestFeedback(result);
    } finally {
      setIsTesting(false);
    }
  };

  const handleClear = () => {
    setDraftUrl('');
    setError('');
    setTestFeedback(null);
  };

  const statusText =
    apiStatus === 'online'
      ? 'Online'
      : apiStatus === 'offline'
      ? 'Offline'
      : 'Checking';

  const statusDotClass =
    apiStatus === 'online'
      ? 'bg-emerald-500 dark:bg-emerald-400'
      : apiStatus === 'offline'
      ? 'bg-rose-500 dark:bg-rose-400'
      : 'bg-amber-400 animate-pulse';

  const activeFeedback = testFeedback ?? healthInfo;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel relative z-10 w-full max-w-lg rounded-2xl p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="settings-modal-title"
                  className="font-display text-xl font-bold text-slate-900 dark:text-white"
                >
                  MCP Settings
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Connect your n8n MCP server to run career predictions through
                  the server-side MCP client.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Live MCP status row */}
            <div className="mt-5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm">
                  <span
                    className={`h-2.5 w-2.5 rounded-full shrink-0 ${statusDotClass}`}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-slate-800 dark:text-slate-100">
                    MCP status: {statusText}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleTest}
                  disabled={isTesting}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-violet-600 dark:text-cyan-400 hover:bg-violet-500/10 disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isTesting ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Test</span>
                </button>
              </div>

              {activeFeedback?.online && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Connected · {activeFeedback.toolsCount ?? 0}{' '}
                    {activeFeedback.toolsCount === 1 ? 'tool' : 'tools'} listed
                    {activeFeedback.hasPredictTool
                      ? ' · predict_career found'
                      : ' · predict_career not found'}
                  </span>
                </div>
              )}

              {activeFeedback && !activeFeedback.online && activeFeedback.error && (
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                  {activeFeedback.error}
                </p>
              )}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="mcp-server-url-input"
                  className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  MCP Server URL
                </label>
                <input
                  id="mcp-server-url-input"
                  type="url"
                  value={draftUrl}
                  onChange={(e) => {
                    setDraftUrl(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={MCP_URL_EXAMPLE}
                  className="w-full rounded-xl border border-slate-300/90 dark:border-slate-700 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 transition-colors"
                />
                {error ? (
                  <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                    {error}
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    Example:{' '}
                    <span className="font-mono break-all">
                      {MCP_URL_EXAMPLE}
                    </span>
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={!draftUrl}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-violet-600/25 hover:shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
