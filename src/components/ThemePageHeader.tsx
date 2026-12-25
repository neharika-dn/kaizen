import { motion, useReducedMotion } from 'framer-motion';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { THEMES } from '../themes/themes';
import { CardOrnament } from './ThemeOrnaments';
import type { ThemeId } from '../types/kaizen';

interface ThemePageHeaderProps {
  title: string;
  subtitle: string;
  eyebrow?: string;
  rightSlot?: React.ReactNode;
  themeOverride?: ThemeId;
}

/**
 * Illustrated theme-aware masthead rendered at the top of every KaiZen page so
 * Calendar, Notes, Vision Board, Planner, Habits, AI, Analytics, and Settings
 * all inherit the rich world-building aesthetic.
 */
export function ThemePageHeader({
  title,
  subtitle,
  eyebrow,
  rightSlot,
  themeOverride,
}: ThemePageHeaderProps) {
  const { activeTheme, profile } = useWorkspace();
  const theme = themeOverride ?? activeTheme;
  const def = THEMES[theme] ?? THEMES['editorial-studio'];
  const decorationsDisabled = profile?.decorative_effects_enabled === false;
  const reduced = useReducedMotion();

  return (
    <motion.header
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="kz-card p-5 sm:p-6 relative overflow-hidden"
    >
      <CardOrnament theme={theme} disabled={decorationsDisabled} />

      {/* Ornamental top filigree bar */}
      {!decorationsDisabled && (
        <div className="flex items-center gap-2 mb-2.5 text-[11px] uppercase tracking-[0.22em] text-[var(--kz-accent)] font-semibold relative z-10">
          <span>{def.completionGlyphs[0]}</span>
          <span>{eyebrow ?? `${def.name} · Workspace`}</span>
          <span className="h-[1px] flex-1 bg-gradient-to-r from-[var(--kz-border-strong)] to-transparent max-w-[140px]" />
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 relative z-10">
        <div className="space-y-1">
          <h1 className="kz-font-display text-3xl sm:text-4xl font-bold tracking-tight">
            {title}
          </h1>
          <p className="text-sm text-[var(--kz-text-muted)] max-w-2xl">{subtitle}</p>
        </div>
        {rightSlot && <div className="flex flex-wrap items-center gap-2 shrink-0">{rightSlot}</div>}
      </div>
    </motion.header>
  );
}
