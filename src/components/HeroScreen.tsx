import { motion } from 'framer-motion';
import { ArrowRight, Brain, Code2, Globe, Shield } from 'lucide-react';

interface HeroScreenProps {
  onStart: () => void;
}

const ORBIT_NODES = [
  { label: 'Programming', icon: Code2, x: 50, y: 12, delay: 0 },
  { label: 'Data & AI', icon: Brain, x: 88, y: 48, delay: 0.3 },
  { label: 'Web', icon: Globe, x: 50, y: 86, delay: 0.6 },
  { label: 'Systems', icon: Shield, x: 12, y: 48, delay: 0.9 },
];

export function HeroScreen({ onStart }: HeroScreenProps) {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-6xl items-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="grid w-full items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left copy */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 text-center lg:text-left"
        >
          <p className="mb-4 text-sm font-medium tracking-wide text-violet-600 dark:text-cyan-400">
            Skill-based career guidance
          </p>

          <h1
            className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl"
            style={{ textWrap: 'balance' }}
          >
            Discover the career your{' '}
            <span className="bg-gradient-to-r from-violet-600 via-indigo-500 to-cyan-500 dark:from-violet-400 dark:via-indigo-300 dark:to-cyan-300 bg-clip-text text-transparent">
              skills point to
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg lg:mx-0">
            Select the technologies and foundations you know across programming,
            web, data, and systems to see how closely your profile aligns with
            eight tech careers.
          </p>

          <div className="mt-9 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
            <motion.button
              type="button"
              onClick={onStart}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-violet-600/25 transition-all hover:shadow-xl hover:shadow-violet-600/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f6fb] dark:focus-visible:ring-offset-[#050814] whitespace-nowrap cursor-pointer"
            >
              <span>Analyze My Skills</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </motion.button>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400 lg:justify-start">
            <span className="tabular-nums">20 technical skills</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="tabular-nums">8 career paths</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span>Skill gap guidance</span>
          </div>
        </motion.div>

        {/* Right animated visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 flex items-center justify-center"
        >
          <div className="relative aspect-square w-full max-w-[380px] sm:max-w-[420px]">
            {/* Outer soft halo */}
            <div className="absolute inset-8 rounded-full bg-gradient-to-tr from-violet-600/20 via-indigo-500/15 to-cyan-400/25 blur-3xl" />

            {/* Concentric SVG constellation */}
            <svg
              viewBox="0 0 400 400"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.65" />
                </linearGradient>
                <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.15" />
                  <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.35" />
                </linearGradient>
              </defs>

              {/* Dashed outer orbit */}
              <motion.g
                animate={{ rotate: 360 }}
                transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '200px 200px' }}
              >
                <circle
                  cx="200"
                  cy="200"
                  r="152"
                  fill="none"
                  stroke="url(#ringGrad)"
                  strokeWidth="1"
                  strokeDasharray="6 10"
                  opacity="0.6"
                />
                <circle cx="200" cy="48" r="3" fill="#8b5cf6" />
                <circle cx="352" cy="200" r="3" fill="#06b6d4" />
                <circle cx="200" cy="352" r="3" fill="#6366f1" />
                <circle cx="48" cy="200" r="3" fill="#22d3ee" />
              </motion.g>

              {/* Counter-rotating inner ring */}
              <motion.g
                animate={{ rotate: -360 }}
                transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '200px 200px' }}
              >
                <circle
                  cx="200"
                  cy="200"
                  r="102"
                  fill="none"
                  stroke="url(#ringGrad)"
                  strokeWidth="1.2"
                  strokeDasharray="40 24"
                  opacity="0.7"
                />
              </motion.g>

              {/* Radial connecting rays */}
              <line x1="200" y1="200" x2="200" y2="50" stroke="url(#lineGrad)" strokeWidth="1.5" />
              <line x1="200" y1="200" x2="350" y2="200" stroke="url(#lineGrad)" strokeWidth="1.5" />
              <line x1="200" y1="200" x2="200" y2="350" stroke="url(#lineGrad)" strokeWidth="1.5" />
              <line x1="200" y1="200" x2="50" y2="200" stroke="url(#lineGrad)" strokeWidth="1.5" />

              {/* Subtle diagonal secondary links */}
              <circle
                cx="200"
                cy="200"
                r="62"
                fill="none"
                stroke="currentColor"
                className="text-slate-300/60 dark:text-slate-700/60"
                strokeWidth="1"
              />

              {/* Pulsing signal ring */}
              <motion.circle
                cx="200"
                cy="200"
                r="42"
                fill="none"
                stroke="url(#ringGrad)"
                strokeWidth="1.5"
                animate={{ scale: [1, 1.85], opacity: [0.65, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeOut' }}
                style={{ transformOrigin: '200px 200px' }}
              />
            </svg>

            {/* Center prism */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="glass-panel glow-accent flex h-24 w-24 sm:h-28 sm:w-28 flex-col items-center justify-center rounded-2xl"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-md shadow-violet-600/30">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-6 w-6"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 3l2.6 5.4L20 11l-5.4 2.6L12 19l-2.6-5.4L4 11l5.4-2.6L12 3z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <span className="mt-2 font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Career Fit
                </span>
              </motion.div>
            </div>

            {/* Domain orbit nodes */}
            {ORBIT_NODES.map(({ label, icon: Icon, x, y, delay }) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1, y: [0, -5, 0] }}
                transition={{
                  opacity: { duration: 0.4, delay: 0.3 + delay * 0.4 },
                  scale: { duration: 0.4, delay: 0.3 + delay * 0.4 },
                  y: {
                    duration: 4.2,
                    delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  },
                }}
                style={{ left: `${x}%`, top: `${y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <div className="glass-panel flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap">
                  <Icon
                    className="h-3.5 w-3.5 text-violet-600 dark:text-cyan-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
