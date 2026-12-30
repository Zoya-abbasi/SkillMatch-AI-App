import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const PHASES = [
  'Encoding your selected skills',
  'Scoring career probability profiles',
  'Preparing your career match report',
];

interface LoadingScreenProps {
  skillCount: number;
}

export function LoadingScreen({ skillCount }: LoadingScreenProps) {
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhaseIndex((prev) => (prev + 1) % PHASES.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="relative mb-10 flex h-44 w-44 items-center justify-center">
        {/* Glow */}
        <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-violet-600/30 to-cyan-400/30 blur-2xl" />

        {/* Outer rotating arc */}
        <motion.svg
          viewBox="0 0 180 180"
          className="absolute inset-0 h-full w-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="loadGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
          <circle
            cx="90"
            cy="90"
            r="80"
            fill="none"
            stroke="url(#loadGrad1)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="130 375"
          />
        </motion.svg>

        {/* Inner counter-rotating arc */}
        <motion.svg
          viewBox="0 0 180 180"
          className="absolute inset-0 h-full w-full"
          animate={{ rotate: -360 }}
          transition={{ duration: 2.3, repeat: Infinity, ease: 'linear' }}
          aria-hidden="true"
        >
          <circle
            cx="90"
            cy="90"
            r="60"
            fill="none"
            stroke="currentColor"
            className="text-cyan-500/70 dark:text-cyan-400/70"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="75 305"
          />
        </motion.svg>

        {/* Core pulse */}
        <motion.div
          animate={{ scale: [0.94, 1.06, 0.94], opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="glass-panel flex h-20 w-20 items-center justify-center rounded-2xl"
        >
          <span className="font-display text-2xl font-bold tabular-nums bg-gradient-to-br from-violet-600 to-cyan-500 dark:from-violet-400 dark:to-cyan-300 bg-clip-text text-transparent">
            {skillCount}
          </span>
        </motion.div>
      </div>

      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
        Analyzing your skills
      </h1>

      <div className="mt-3 h-6 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={phaseIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="text-sm sm:text-base text-slate-600 dark:text-slate-300"
          >
            {PHASES[phaseIndex]}
          </motion.p>
        </AnimatePresence>
      </div>
    </section>
  );
}
