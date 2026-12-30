import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Compass,
  RotateCcw,
} from 'lucide-react';
import {
  CAREER_EXPECTED_SKILLS,
  type SkillName,
} from '../data/skills';
import type { PredictionResponse } from '../services/api';
import { CareerIcon, SkillIcon } from './SkillIcon';

interface ResultsScreenProps {
  result: PredictionResponse;
  selectedSkills: ReadonlySet<SkillName>;
  onTryAgain: () => void;
  onStartOver: () => void;
}

function ConfidenceGauge({ value }: { value: number }) {
  const clamped = Math.min(1, Math.max(0, value));
  const percentage = Math.round(clamped * 100);
  const size = 168;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);

  return (
    <div className="relative flex h-[168px] w-[168px] shrink-0 items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        role="img"
        aria-label={`Model confidence ${percentage} percent`}
      >
        <defs>
          <linearGradient id="confGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="55%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-800"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#confGaugeGrad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-4xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
          {percentage}%
        </span>
        <span className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          Confidence
        </span>
      </div>
    </div>
  );
}

export function ResultsScreen({
  result,
  selectedSkills,
  onTryAgain,
  onStartOver,
}: ResultsScreenProps) {
  const sortedProbabilities = useMemo(() => {
    return Object.entries(result.probabilities)
      .filter(([, value]) => typeof value === 'number' && Number.isFinite(value))
      .map(([career, probability]) => ({
        career,
        probability: Math.min(1, Math.max(0, probability)),
      }))
      .sort((a, b) => b.probability - a.probability);
  }, [result.probabilities]);

  const selectedList = useMemo(
    () => Array.from(selectedSkills),
    [selectedSkills]
  );

  const skillGap = useMemo(() => {
    const expected = CAREER_EXPECTED_SKILLS[result.predicted_career] ?? [];
    return expected.filter((skill) => !selectedSkills.has(skill));
  }, [result.predicted_career, selectedSkills]);

  const maxProbability = sortedProbabilities[0]?.probability || 1;

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Top action bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-violet-600 dark:text-cyan-400">
          Your career prediction
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onStartOver}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 whitespace-nowrap cursor-pointer"
          >
            Start over
          </button>
          <button
            type="button"
            onClick={onTryAgain}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 px-3.5 py-1.5 text-sm font-medium text-slate-800 dark:text-slate-100 hover:border-violet-400/60 dark:hover:border-cyan-400/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        </div>
      </div>

      {/* Hero predicted career card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel glow-accent relative overflow-hidden rounded-2xl p-6 sm:p-10"
      >
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-br from-violet-600/20 to-cyan-400/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col items-center gap-8 md:flex-row md:justify-between">
          <div className="flex-1 text-center md:text-left">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-md shadow-violet-600/25">
              <CareerIcon career={result.predicted_career} className="h-6 w-6" />
            </div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Best match for your current skill profile
            </p>
            <h1
              className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              {result.predicted_career}
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-sm sm:text-base text-slate-600 dark:text-slate-300 md:mx-0">
              Based on the{' '}
              <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                {selectedList.length}
              </span>{' '}
              {selectedList.length === 1 ? 'skill' : 'skills'} you selected, the
              model assigns this path the highest relative match score.
            </p>
          </div>

          <ConfidenceGauge value={result.confidence} />
        </div>
      </motion.div>

      {/* Main grid: Probabilities chart + Side panels */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* All 8 career probabilities */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-7"
        >
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                Career probability breakdown
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Sorted from highest to lowest model probability
              </p>
            </div>
            <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400 shrink-0">
              {sortedProbabilities.length} careers
            </span>
          </div>

          <div className="space-y-4">
            {sortedProbabilities.map(({ career, probability }, index) => {
              const pct = probability * 100;
              const isTop =
                career === result.predicted_career || index === 0;
              const relativeWidth = Math.max(
                probability > 0 ? 1.5 : 0,
                (probability / maxProbability) * 100
              );

              return (
                <div key={career} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span
                      className={`truncate ${
                        isTop
                          ? 'font-semibold text-slate-900 dark:text-white'
                          : 'font-medium text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {career}
                    </span>
                    <span
                      className={`font-mono text-xs sm:text-sm tabular-nums shrink-0 ${
                        isTop
                          ? 'font-semibold text-violet-600 dark:text-cyan-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {pct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800/90">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: 0.75,
                        delay: 0.12 + index * 0.05,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={{
                        width: `${Math.min(100, relativeWidth)}%`,
                        transformOrigin: 'left center',
                      }}
                      className={`h-full rounded-full ${
                        isTop
                          ? 'bg-gradient-to-r from-violet-600 to-cyan-400'
                          : 'bg-slate-400/70 dark:bg-slate-600/80'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Right column: Selected skills + Skill Gap */}
        <div className="flex flex-col gap-8 lg:col-span-5">
          {/* Selected skills */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel rounded-2xl p-6"
          >
            <div className="mb-4 flex items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Your selected skills
              </h2>
              <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                {selectedList.length} total
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {selectedList.map((skill) => (
                <div
                  key={skill}
                  className="flex items-center gap-2.5 rounded-lg border border-slate-200/70 dark:border-slate-800/80 bg-white/50 dark:bg-slate-900/50 px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
                >
                  <SkillIcon
                    skill={skill}
                    className="h-4 w-4 text-violet-600 dark:text-cyan-400 shrink-0"
                  />
                  <span className="truncate">{skill}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Skill Gap */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel rounded-2xl p-6"
          >
            <div className="mb-4">
              <div className="flex items-center gap-2">
                <Compass
                  className="h-4 w-4 text-violet-600 dark:text-cyan-400 shrink-0"
                  aria-hidden="true"
                />
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Skill Gap
                </h2>
              </div>
              <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                General guidance, not model output
              </p>
            </div>

            {skillGap.length === 0 ? (
              <div className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
                <p className="text-sm text-slate-700 dark:text-slate-200">
                  You already selected all the commonly expected core skills for{' '}
                  <span className="font-semibold">
                    {result.predicted_career}
                  </span>
                  .
                </p>
              </div>
            ) : (
              <>
                <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
                  Commonly expected skills for{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {result.predicted_career}
                  </span>{' '}
                  that you haven&apos;t selected yet:
                </p>
                <div className="space-y-2">
                  {skillGap.map((skill) => (
                    <div
                      key={skill}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/70 dark:border-slate-800/80 bg-white/40 dark:bg-slate-900/40 px-3 py-2 text-sm text-slate-800 dark:text-slate-200"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <SkillIcon
                          skill={skill}
                          className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0"
                        />
                        <span className="truncate">{skill}</span>
                      </div>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 text-slate-400 shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="mt-10 flex justify-center">
        <button
          type="button"
          onClick={onTryAgain}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition-all hover:shadow-xl hover:shadow-violet-600/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Try Again</span>
        </button>
      </div>
    </section>
  );
}
