import { motion } from 'framer-motion';

export function AnimatedBackground() {
  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Subtle architectural grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-80 dark:opacity-100" />

      {/* Radial vignette so edges fall cleanly into canvas */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(244,246,251,0.85)_78%,#f4f6fb_100%)] dark:bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(5,8,20,0.72)_70%,#050814_100%)]" />

      {/* Ambient violet orb */}
      <motion.div
        className="absolute -top-40 -left-32 w-[36rem] h-[36rem] rounded-full opacity-25 dark:opacity-30 blur-[120px] bg-violet-600 will-change-transform"
        animate={{
          x: [0, 48, -24, 0],
          y: [0, 32, 56, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Ambient cyan orb */}
      <motion.div
        className="absolute top-[22%] -right-40 w-[34rem] h-[34rem] rounded-full opacity-20 dark:opacity-25 blur-[120px] bg-cyan-500 will-change-transform"
        animate={{
          x: [0, -52, 18, 0],
          y: [0, 44, -24, 0],
          scale: [1, 0.95, 1.08, 1],
        }}
        transition={{
          duration: 26,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Lower indigo glow */}
      <motion.div
        className="absolute -bottom-48 left-[28%] w-[38rem] h-[28rem] rounded-full opacity-15 dark:opacity-20 blur-[130px] bg-indigo-500 will-change-transform"
        animate={{
          x: [0, 36, -40, 0],
          y: [0, -28, 18, 0],
        }}
        transition={{
          duration: 28,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  );
}
