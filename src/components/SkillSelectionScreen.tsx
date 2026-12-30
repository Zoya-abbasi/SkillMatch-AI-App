import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Search, Trash2, X } from 'lucide-react';
import {
  ALL_SKILLS,
  SKILL_CATEGORIES,
  SKILL_DEFINITIONS,
  type SkillCategory,
  type SkillName,
} from '../data/skills';
import { SkillIcon } from './SkillIcon';

interface SkillSelectionScreenProps {
  selectedSkills: ReadonlySet<SkillName>;
  onToggleSkill: (skill: SkillName) => void;
  onClearAll: () => void;
  onPredict: () => void;
  onBack: () => void;
  isSubmitting: boolean;
}

export function SkillSelectionScreen({
  selectedSkills,
  onToggleSkill,
  onClearAll,
  onPredict,
  onBack,
  isSubmitting,
}: SkillSelectionScreenProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | SkillCategory>(
    'All'
  );

  const normalizedQuery = query.trim().toLowerCase();

  const groupedSkills = useMemo(() => {
    return SKILL_CATEGORIES.filter(
      (cat) => activeCategory === 'All' || activeCategory === cat
    )
      .map((category) => {
        const items = SKILL_DEFINITIONS.filter((skill) => {
          if (skill.category !== category) return false;
          if (!normalizedQuery) return true;
          return (
            skill.name.toLowerCase().includes(normalizedQuery) ||
            skill.category.toLowerCase().includes(normalizedQuery) ||
            skill.description.toLowerCase().includes(normalizedQuery)
          );
        });
        return { category, items };
      })
      .filter((group) => group.items.length > 0);
  }, [activeCategory, normalizedQuery]);

  const selectedCount = selectedSkills.size;
  const totalCount = ALL_SKILLS.length;

  return (
    <section className="mx-auto max-w-6xl px-4 pt-8 pb-32 sm:px-6 sm:pt-10 lg:px-8">
      {/* Intro & Back */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="mb-8"
      >
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-md px-1 py-0.5 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Select your skills
            </h1>
            <p className="mt-2 max-w-xl text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Choose every skill you feel comfortable working with. At least one
              is required to run a prediction.
            </p>
          </div>

          <div className="flex items-center gap-4 text-sm shrink-0">
            <span className="tabular-nums font-medium text-slate-700 dark:text-slate-200">
              {selectedCount} of {totalCount} selected
            </span>
            <button
              type="button"
              onClick={onClearAll}
              disabled={selectedCount === 0}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-400 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 disabled:opacity-40 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear all</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Search & category filters */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills..."
            aria-label="Search skills"
            className="w-full rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 py-2.5 pl-10 pr-9 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 backdrop-blur-md focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          role="tablist"
          aria-label="Filter skills by category"
        >
          {(['All', ...SKILL_CATEGORIES] as const).map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-sm shadow-violet-600/20'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/70'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Skill groups */}
      <AnimatePresence mode="popLayout">
        {groupedSkills.length === 0 ? (
          <motion.div
            key="empty-search"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="glass-panel rounded-2xl p-10 text-center"
          >
            <p className="text-base font-medium text-slate-800 dark:text-slate-100">
              No skills match "{query}"
            </p>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Try another keyword or clear your filters to see all 20 skills.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('All');
              }}
              className="mt-5 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-sm font-medium text-white dark:text-slate-900 hover:opacity-90 transition-opacity cursor-pointer"
            >
              Reset filters
            </button>
          </motion.div>
        ) : (
          <div className="space-y-10">
            {groupedSkills.map(({ category, items }, groupIndex) => {
              const selectedInGroup = items.filter((i) =>
                selectedSkills.has(i.name)
              ).length;

              return (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{
                    duration: 0.3,
                    delay: groupIndex * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <div className="mb-4 flex items-baseline justify-between border-b border-slate-200/80 dark:border-slate-800/80 pb-2.5">
                    <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                      {category}
                    </h2>
                    <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                      {selectedInGroup} / {items.length} selected
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {items.map((skill) => {
                      const isSelected = selectedSkills.has(skill.name);
                      return (
                        <motion.button
                          key={skill.name}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => onToggleSkill(skill.name)}
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.985 }}
                          className={`group relative flex items-start gap-3.5 rounded-xl p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer ${
                            isSelected
                              ? 'bg-gradient-to-br from-violet-600/15 via-indigo-500/10 to-cyan-500/15 dark:from-violet-600/25 dark:via-indigo-500/15 dark:to-cyan-500/20 border border-violet-500/70 dark:border-cyan-400/60 shadow-md shadow-violet-600/10 dark:shadow-violet-950/50 backdrop-blur-md'
                              : 'glass-panel hover:border-violet-400/50 dark:hover:border-slate-600/90'
                          }`}
                        >
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors ${
                              isSelected
                                ? 'bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-sm'
                                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 group-hover:text-violet-600 dark:group-hover:text-cyan-300'
                            }`}
                          >
                            <SkillIcon skill={skill.name} className="h-5 w-5" />
                          </div>

                          <div className="min-w-0 flex-1 pr-5">
                            <p
                              className={`text-sm font-semibold leading-snug ${
                                isSelected
                                  ? 'text-slate-900 dark:text-white'
                                  : 'text-slate-800 dark:text-slate-100'
                              }`}
                            >
                              {skill.name}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                              {skill.description}
                            </p>
                          </div>

                          <span
                            className={`absolute right-3.5 top-3.5 flex h-5 w-5 items-center justify-center rounded-full border transition-all ${
                              isSelected
                                ? 'border-transparent bg-gradient-to-br from-violet-600 to-cyan-500 text-white'
                                : 'border-slate-300 dark:border-slate-700 bg-transparent text-transparent group-hover:border-violet-400/60'
                            }`}
                            aria-hidden="true"
                          >
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {/* Sticky action bar (compact for mobile 15% cap) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#050814]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="min-w-0">
            <p className="tabular-nums text-sm font-semibold text-slate-900 dark:text-white truncate">
              {selectedCount === 0
                ? 'No skills selected'
                : `${selectedCount} ${selectedCount === 1 ? 'skill' : 'skills'} selected`}
            </p>
            <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400">
              {selectedCount === 0
                ? 'Choose at least 1 skill to unlock prediction.'
                : 'Ready to predict your strongest career match.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onPredict}
            disabled={selectedCount === 0 || isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 sm:px-7 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-600/25 transition-all hover:shadow-lg hover:shadow-violet-600/35 disabled:opacity-45 disabled:shadow-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Predict My Career</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
