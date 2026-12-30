/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AnimatedBackground } from './components/AnimatedBackground';
import { ErrorState } from './components/ErrorState';
import { Header, type ApiStatus } from './components/Header';
import { HeroScreen } from './components/HeroScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { SettingsModal } from './components/SettingsModal';
import { SkillSelectionScreen } from './components/SkillSelectionScreen';
import type { SkillName } from './data/skills';
import {
  MCP_SERVER_URL_STORAGE_KEY,
  checkMcpHealth,
  normalizeMcpUrl,
  predictCareer,
  type HealthCheckResult,
  type PredictionResponse,
} from './services/api';

type Screen = 'hero' | 'select' | 'loading' | 'results' | 'error';

const THEME_STORAGE_KEY = 'skillmatch_theme';

function loadInitialTheme(): 'dark' | 'light' {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function loadInitialMcpServerUrl(): string {
  try {
    const saved = window.localStorage.getItem(MCP_SERVER_URL_STORAGE_KEY);
    if (saved && saved.trim()) {
      return normalizeMcpUrl(saved);
    }
  } catch {
    // ignore storage errors
  }
  return '';
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('hero');
  const [theme, setTheme] = useState<'dark' | 'light'>(loadInitialTheme);
  const [mcpServerUrl, setMcpServerUrl] = useState<string>(
    loadInitialMcpServerUrl
  );
  const [apiStatus, setApiStatus] = useState<ApiStatus>('offline');
  const [healthInfo, setHealthInfo] = useState<HealthCheckResult | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [selectedSkills, setSelectedSkills] = useState<Set<SkillName>>(
    () => new Set()
  );
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Keep <html> class and localStorage synced with theme
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const runHealthCheck = useCallback(
    async (targetUrl?: string): Promise<HealthCheckResult> => {
      const urlToCheck = normalizeMcpUrl(targetUrl ?? mcpServerUrl);
      if (!urlToCheck) {
        const emptyResult: HealthCheckResult = {
          online: false,
          error: 'Enter your n8n MCP Server URL to connect.',
        };
        setApiStatus('offline');
        setHealthInfo(emptyResult);
        return emptyResult;
      }

      setApiStatus('checking');
      const health = await checkMcpHealth(urlToCheck);
      setApiStatus(health.online ? 'online' : 'offline');
      setHealthInfo(health);
      return health;
    },
    [mcpServerUrl]
  );

  // Check MCP server health on mount and whenever mcpServerUrl changes
  useEffect(() => {
    let active = true;
    const cleaned = normalizeMcpUrl(mcpServerUrl);
    if (!cleaned) {
      setApiStatus('offline');
      setHealthInfo({
        online: false,
        error: 'Enter your n8n MCP Server URL to connect.',
      });
      return;
    }

    setApiStatus('checking');
    checkMcpHealth(cleaned).then((health) => {
      if (active) {
        setApiStatus(health.online ? 'online' : 'offline');
        setHealthInfo(health);
      }
    });

    return () => {
      active = false;
    };
  }, [mcpServerUrl]);

  const handleSaveMcpServerUrl = useCallback((nextUrl: string) => {
    const cleaned = normalizeMcpUrl(nextUrl);
    setMcpServerUrl(cleaned);
    try {
      if (cleaned) {
        window.localStorage.setItem(MCP_SERVER_URL_STORAGE_KEY, cleaned);
      } else {
        window.localStorage.removeItem(MCP_SERVER_URL_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleToggleSkill = useCallback((skill: SkillName) => {
    setSelectedSkills((prev) => {
      const next = new Set(prev);
      if (next.has(skill)) {
        next.delete(skill);
      } else {
        next.add(skill);
      }
      return next;
    });
  }, []);

  const handleClearAll = useCallback(() => {
    setSelectedSkills(new Set());
  }, []);

  const navigateTo = useCallback((next: Screen) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePredict = useCallback(async () => {
    if (selectedSkills.size === 0) return;

    if (!normalizeMcpUrl(mcpServerUrl)) {
      setErrorMessage(
        'Please configure your n8n MCP Server URL in Settings before predicting.'
      );
      navigateTo('error');
      return;
    }

    setErrorMessage('');
    navigateTo('loading');

    const startedAt = Date.now();
    try {
      const prediction = await predictCareer(mcpServerUrl, selectedSkills);
      const elapsed = Date.now() - startedAt;
      const minDisplayMs = 600;
      if (elapsed < minDisplayMs) {
        await new Promise((resolve) =>
          window.setTimeout(resolve, minDisplayMs - elapsed)
        );
      }
      setApiStatus('online');
      setResult(prediction);
      navigateTo('results');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while calling the MCP server.';
      setErrorMessage(message);
      navigateTo('error');
      // Refresh health status after failure
      checkMcpHealth(mcpServerUrl).then((health) => {
        setApiStatus(health.online ? 'online' : 'offline');
        setHealthInfo(health);
      });
    }
  }, [mcpServerUrl, selectedSkills, navigateTo]);

  const handleTryAgain = useCallback(() => {
    navigateTo('select');
  }, [navigateTo]);

  const handleStartOver = useCallback(() => {
    setSelectedSkills(new Set());
    setResult(null);
    setErrorMessage('');
    navigateTo('select');
  }, [navigateTo]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col">
        <AnimatedBackground />

        <Header
          apiStatus={apiStatus}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenSettings={() => setSettingsOpen(true)}
          onLogoClick={() => navigateTo('hero')}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {screen === 'hero' && (
              <motion.div
                key="hero"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <HeroScreen onStart={() => navigateTo('select')} />
              </motion.div>
            )}

            {screen === 'select' && (
              <motion.div
                key="select"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <SkillSelectionScreen
                  selectedSkills={selectedSkills}
                  onToggleSkill={handleToggleSkill}
                  onClearAll={handleClearAll}
                  onPredict={handlePredict}
                  onBack={() => navigateTo('hero')}
                  isSubmitting={false}
                />
              </motion.div>
            )}

            {screen === 'loading' && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <LoadingScreen skillCount={selectedSkills.size} />
              </motion.div>
            )}

            {screen === 'results' && result && (
              <motion.div
                key="results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <ResultsScreen
                  result={result}
                  selectedSkills={selectedSkills}
                  onTryAgain={handleTryAgain}
                  onStartOver={handleStartOver}
                />
              </motion.div>
            )}

            {screen === 'error' && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <ErrorState
                  message={errorMessage}
                  mcpServerUrl={mcpServerUrl}
                  onRetry={handlePredict}
                  onBack={() => navigateTo('select')}
                  onOpenSettings={() => setSettingsOpen(true)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer
          className={`border-t border-slate-200/70 dark:border-slate-800/70 py-5 text-center text-xs text-slate-500 dark:text-slate-400 ${
            screen === 'select' ? 'mb-16' : ''
          }`}
        >
          Educational project. Model trained on synthetic data.
        </footer>

        <SettingsModal
          isOpen={settingsOpen}
          mcpServerUrl={mcpServerUrl}
          apiStatus={apiStatus}
          healthInfo={healthInfo}
          onClose={() => setSettingsOpen(false)}
          onSaveMcpServerUrl={handleSaveMcpServerUrl}
          onTestHealth={runHealthCheck}
        />
      </div>
    </MotionConfig>
  );
}
