import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles, CheckCircle2, Flame } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { CardOrnament, ThemeProgressBar } from './ThemeOrnaments';
import type { Task, ThemeId } from '../types/kaizen';

interface DailyGlowCardProps {
  todayTasks: Task[];
  dailyTarget: number;
  compact?: boolean;
  themeOverride?: ThemeId;
}

export function DailyGlowCard({
  todayTasks,
  dailyTarget,
  compact = false,
  themeOverride,
}: DailyGlowCardProps) {
  const { activeTheme, profile } = useWorkspace();
  const theme = themeOverride ?? activeTheme;
  const decorationsDisabled = profile?.decorative_effects_enabled === false;
  const reduced = useReducedMotion();
  const total = todayTasks.length;
  const completed = todayTasks.filter((t) => t.status === 'completed').length;
  const pending = total - completed;
  const pct = total > 0 ? Math.round((completed / total) * 1000) / 10 : 0;
  const clampedPct = Math.min(100, Math.max(0, pct));

  const milestones = [
    { label: 'First Win', reached: completed >= 1 },
    { label: '25%', reached: pct >= 25 },
    { label: '50%', reached: pct >= 50 },
    { label: '75%', reached: pct >= 75 },
    { label: '100% Glow', reached: total > 0 && pct >= 100 },
  ];

  const radius = compact ? 38 : 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clampedPct / 100) * circumference;

  return (
    <div className="kz-card p-5 relative overflow-hidden">
      <CardOrnament theme={theme} disabled={decorationsDisabled} />
      <div className="flex items-start justify-between gap-4 relative z-10">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[var(--kz-accent)]">
            <Sparkles className="w-3.5 h-3.5" />
            Daily Glow
          </div>
          <h3 className="kz-font-display text-xl font-semibold">
            {total === 0
              ? 'Ready to plan your day'
              : pct >= 100
                ? 'Day complete — radiant work!'
                : `${completed} of ${total} tasks completed`}
          </h3>
          <p className="text-xs text-[var(--kz-text-muted)]">
            {total} scheduled · {completed} completed · {pending} remaining · Target: {dailyTarget}/day
          </p>
        </div>

        <div className="relative flex items-center justify-center shrink-0">
          <svg
            width={compact ? 94 : 116}
            height={compact ? 94 : 116}
            className="-rotate-90"
          >
            <circle
              cx={compact ? 47 : 58}
              cy={compact ? 47 : 58}
              r={radius}
              fill="none"
              stroke="var(--kz-accent-soft)"
              strokeWidth="8"
            />
            <motion.circle
              cx={compact ? 47 : 58}
              cy={compact ? 47 : 58}
              r={radius}
              fill="none"
              stroke="var(--kz-accent)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={false}
              animate={{ strokeDashoffset: dashOffset }}
              transition={reduced ? { duration: 0 } : { duration: 0.65, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="kz-font-display text-lg font-bold leading-none">
              {pct.toFixed(pct % 1 === 0 ? 0 : 1)}%
            </span>
            <span className="text-[10px] text-[var(--kz-text-muted)] mt-0.5">done</span>
          </div>
        </div>
      </div>

      {/* Theme-Bedazzled Progress Bar */}
      <div className="mt-4 relative z-10">
        <ThemeProgressBar percent={clampedPct} themeOverride={theme} />
      </div>

      {/* Milestones */}
      <div className="mt-3 flex flex-wrap gap-1.5 relative z-10">
        {milestones.map((m) => (
          <span
            key={m.label}
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border transition ${
              m.reached
                ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)] border-transparent'
                : 'bg-transparent text-[var(--kz-text-muted)] border-[var(--kz-border)]'
            }`}
          >
            {m.reached ? <CheckCircle2 className="w-3 h-3" /> : <Flame className="w-3 h-3 opacity-50" />}
            {m.label}
          </span>
        ))}
      </div>
    </div>
  );
}
