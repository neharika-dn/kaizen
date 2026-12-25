import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  Calendar as CalendarIcon,
  Check,
  CheckSquare,
  Flame,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { THEME_LIST, THEMES } from '../themes/themes';
import { ThemeBackdrop, ThemeLoader } from './ThemeDecorations';
import { ThemeAmbientMotion } from './ThemeAmbientMotion';
import { ThemePageHeader } from './ThemePageHeader';
import { DailyGlowCard } from './DailyGlowCard';
import type { Task, ThemeId } from '../types/kaizen';

interface LiveThemePreviewModalProps {
  themeId: ThemeId | null;
  activeThemeId?: ThemeId;
  onChangePreviewTheme: (id: ThemeId) => void;
  onSelectTheme: (id: ThemeId) => void;
  onClose: () => void;
}

const SAMPLE_TASKS: Task[] = [
  {
    id: 'preview-1',
    user_id: 'preview',
    module_id: null,
    goal_id: null,
    title: 'Morning planning & coffee ritual',
    description: '',
    category: 'Routine',
    due_date: '2026-12-17',
    start_time: '08:30',
    end_time: '09:00',
    estimated_minutes: 30,
    priority: 'medium',
    status: 'completed',
    completed_at: '2026-12-17T08:55:00Z',
    recurrence: 'daily',
    subtasks: [],
    notes: '',
    sort_order: 0,
    reminder_at: null,
  },
  {
    id: 'preview-2',
    user_id: 'preview',
    module_id: null,
    goal_id: null,
    title: 'Deep work sprint: Portfolio & Capstone',
    description: '',
    category: 'Career',
    due_date: '2026-12-17',
    start_time: '10:00',
    end_time: '11:30',
    estimated_minutes: 90,
    priority: 'high',
    status: 'completed',
    completed_at: '2026-12-17T11:30:00Z',
    recurrence: 'none',
    subtasks: [],
    notes: '',
    sort_order: 1,
    reminder_at: null,
  },
  {
    id: 'preview-3',
    user_id: 'preview',
    module_id: null,
    goal_id: null,
    title: 'Evening reading & Tomorrow’s Blueprint',
    description: '',
    category: 'Reading',
    due_date: '2026-12-17',
    start_time: '19:30',
    end_time: '20:15',
    estimated_minutes: 45,
    priority: 'medium',
    status: 'pending',
    completed_at: null,
    recurrence: 'daily',
    subtasks: [],
    notes: '',
    sort_order: 2,
    reminder_at: null,
  },
];

export function LiveThemePreviewModal({
  themeId,
  activeThemeId,
  onChangePreviewTheme,
  onSelectTheme,
  onClose,
}: LiveThemePreviewModalProps) {
  const [screen, setScreen] = useState<'dashboard' | 'planner' | 'achievements' | 'loader'>(
    'dashboard'
  );
  const [demoDone, setDemoDone] = useState<Record<string, boolean>>({
    'preview-1': true,
    'preview-2': true,
    'preview-3': false,
  });

  if (!themeId) return null;

  const currentIdx = THEME_LIST.findIndex((t) => t.id === themeId);
  const prevTheme = THEME_LIST[(currentIdx - 1 + THEME_LIST.length) % THEME_LIST.length];
  const nextTheme = THEME_LIST[(currentIdx + 1) % THEME_LIST.length];
  const def = THEMES[themeId];

  const dynamicSampleTasks = SAMPLE_TASKS.map((t) => ({
    ...t,
    status: (demoDone[t.id] ? 'completed' : 'pending') as Task['status'],
  }));

  const sidebarItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: Home },
    { id: 'planner' as const, label: 'Planner & Habits', icon: LayoutGrid },
    { id: 'achievements' as const, label: 'Badges & Vision', icon: Award },
    { id: 'loader' as const, label: 'Loading Screen', icon: Sparkles },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-5"
      >
        <motion.div
          initial={{ scale: 0.96, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.96, y: 12 }}
          data-theme={themeId}
          className="kz-theme-root w-full max-w-6xl h-[92vh] rounded-2xl border border-[var(--kz-border-strong)] shadow-2xl overflow-hidden flex flex-col relative"
        >
          <ThemeBackdrop theme={themeId} contained />
          <ThemeAmbientMotion theme={themeId} contained />

          {/* Preview Control Bar */}
          <div className="relative z-20 px-4 sm:px-6 py-3 border-b border-[var(--kz-border)] bg-[var(--kz-surface)] backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded-xl border border-[var(--kz-border)] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[var(--kz-surface-hover)] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Gallery
              </button>
              <div className="hidden md:flex items-center gap-2 ml-2">
                <span className="text-xs font-mono opacity-60">{def.number}</span>
                <span className="kz-font-display text-base font-bold">{def.name}</span>
                <span className="text-xs text-[var(--kz-text-muted)]">· {def.tagline}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangePreviewTheme(prevTheme.id)}
                className="px-3 py-1.5 rounded-xl border border-[var(--kz-border)] text-xs font-medium inline-flex items-center gap-1 hover:bg-[var(--kz-surface-hover)] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Previous
              </button>
              <button
                type="button"
                onClick={() => onChangePreviewTheme(nextTheme.id)}
                className="px-3 py-1.5 rounded-xl border border-[var(--kz-border)] text-xs font-medium inline-flex items-center gap-1 hover:bg-[var(--kz-surface-hover)] cursor-pointer"
              >
                Next <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onSelectTheme(themeId)}
                className="kz-btn-primary px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                {activeThemeId === themeId ? 'Currently Active' : 'Select This Theme'}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="p-1.5 rounded-lg hover:bg-[var(--kz-surface-hover)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Realistic Workspace Preview Body */}
          <div className="relative z-10 flex-1 flex min-h-0 overflow-hidden">
            {/* Authentic Sidebar */}
            <aside className="hidden sm:flex flex-col w-56 shrink-0 border-r border-[var(--kz-border)] bg-[var(--kz-surface)] p-3 justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-2 pt-1">
                  <div className="w-7 h-7 rounded-lg bg-[var(--kz-accent)] text-[var(--kz-accent-text)] flex items-center justify-center font-bold kz-font-display text-sm">
                    K
                  </div>
                  <span className="kz-font-display font-bold text-base">KaiZen</span>
                </div>

                <div className="space-y-1">
                  <p className="px-2 text-[10px] uppercase tracking-wider text-[var(--kz-text-muted)]">
                    Preview Screens
                  </p>
                  {sidebarItems.map((item) => {
                    const Icon = item.icon;
                    const active = screen === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setScreen(item.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
                          active
                            ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                            : 'text-[var(--kz-text-muted)] hover:bg-[var(--kz-surface-hover)]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {item.label}
                      </button>
                    );
                  })}

                  <div className="pt-2 border-t border-[var(--kz-border)] space-y-1 opacity-75">
                    {[
                      { label: 'Tasks', icon: CheckSquare },
                      { label: 'Calendar', icon: CalendarIcon },
                      { label: 'Habits', icon: Flame },
                      { label: 'Vision Board', icon: ImageIcon },
                      { label: 'Analytics', icon: BarChart3 },
                    ].map((m) => {
                      const I = m.icon;
                      return (
                        <div
                          key={m.label}
                          className="flex items-center gap-2.5 px-3 py-1.5 text-xs text-[var(--kz-text-muted)]"
                        >
                          <I className="w-3.5 h-3.5" />
                          {m.label}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[var(--kz-accent-soft)] border border-[var(--kz-border)] text-[11px] flex items-center justify-between">
                <span className="font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[var(--kz-accent)]" /> Level 4
                </span>
                <span className="font-mono opacity-80">340 XP</span>
              </div>
            </aside>

            {/* Preview Content Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
              {/* Mobile screen tabs */}
              <div className="flex sm:hidden gap-1.5">
                {sidebarItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setScreen(item.id)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      screen === item.id
                        ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                        : 'border border-[var(--kz-border)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <ThemePageHeader
                title="Good morning, Alex"
                subtitle={def.completionMessages.poetic[0]}
                eyebrow={`Live Interactive Preview · ${def.name}`}
                themeOverride={themeId}
                rightSlot={
                  <button
                    type="button"
                    className="kz-btn-primary px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Quick Add Task
                  </button>
                }
              />

              {screen === 'dashboard' && (
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <DailyGlowCard
                      todayTasks={dynamicSampleTasks}
                      dailyTarget={5}
                      compact
                      themeOverride={themeId}
                    />
                  </div>

                  {/* Interactive Task Cards */}
                  <div className="kz-card p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="kz-font-display text-base font-semibold">
                        Today&apos;s Tasks (Try clicking!)
                      </h3>
                      <span className="text-[11px] text-[var(--kz-accent)]">
                        {def.completionEffectLabel}
                      </span>
                    </div>
                    {dynamicSampleTasks.map((t) => {
                      const done = t.status === 'completed';
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            setDemoDone((prev) => ({ ...prev, [t.id]: !prev[t.id] }))
                          }
                          className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-[var(--kz-bg-elevated)] hover:bg-[var(--kz-surface-hover)] text-left cursor-pointer transition"
                        >
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center border-2 text-xs shrink-0 ${
                              done
                                ? 'bg-[var(--kz-accent)] border-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                                : 'border-[var(--kz-border-strong)]'
                            }`}
                          >
                            {done && <Check className="w-3 h-3" />}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs font-semibold ${done ? 'line-through opacity-60' : ''}`}>
                              {t.title}
                            </p>
                            <p className="text-[10px] text-[var(--kz-text-muted)]">
                              {t.start_time} – {t.end_time} · {t.category}
                            </p>
                          </div>
                          <span className="text-xs text-[var(--kz-accent)]">
                            {def.completionGlyphs[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Calendar & Habit Preview */}
                  <div className="space-y-4">
                    <div className="kz-card p-4 space-y-2">
                      <h3 className="kz-font-display text-base font-semibold">Calendar Preview</h3>
                      <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
                        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                          <span key={i} className="text-[var(--kz-text-muted)]">
                            {d}
                          </span>
                        ))}
                        {Array.from({ length: 14 }, (_, i) => i + 10).map((day) => (
                          <span
                            key={day}
                            className={`py-1 rounded-lg ${
                              day === 17
                                ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)] font-bold'
                                : 'bg-[var(--kz-bg-elevated)]'
                            }`}
                          >
                            {day}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="kz-card p-4 space-y-2">
                      <h3 className="kz-font-display text-base font-semibold">Habit Tracker</h3>
                      {['Morning Hydration', '20m Reading', 'Language Study'].map((h, i) => (
                        <div
                          key={h}
                          className="flex items-center justify-between text-xs p-2 rounded-lg bg-[var(--kz-bg-elevated)]"
                        >
                          <span>{h}</span>
                          <span className="text-[var(--kz-accent)] font-semibold">
                            {i < 2 ? '✓ Done' : 'Today'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {screen === 'planner' && (
                <div className="grid sm:grid-cols-3 gap-4">
                  {['Thursday 17', 'Friday 18', 'Saturday 19'].map((day, idx) => (
                    <div key={day} className="kz-card p-4 space-y-2.5">
                      <div className="flex items-center justify-between border-b border-[var(--kz-border)] pb-2">
                        <span className="kz-font-display font-semibold text-sm">{day}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--kz-accent-soft)] text-[var(--kz-accent)]">
                          {idx === 0 ? 'Today' : 'Planned'}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[var(--kz-bg-elevated)] text-xs space-y-1">
                        <p className="font-semibold">Deep Study Session</p>
                        <p className="text-[10px] text-[var(--kz-text-muted)]">09:30 – 11:00</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[var(--kz-bg-elevated)] text-xs space-y-1">
                        <p className="font-semibold">Creative Module Update</p>
                        <p className="text-[10px] text-[var(--kz-text-muted)]">14:00 – 15:00</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {screen === 'achievements' && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="kz-card p-5 space-y-3">
                    <h3 className="kz-font-display text-lg font-semibold">
                      {def.badgeStyleLabel}s
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      {[
                        { title: 'First Steps', xp: '+25 XP' },
                        { title: 'Daily Glow', xp: '+60 XP' },
                        { title: 'Focus Mode', xp: '+40 XP' },
                        { title: 'Goal Getter', xp: '+100 XP' },
                      ].map((b) => (
                        <div
                          key={b.title}
                          className="p-3 rounded-xl border border-[var(--kz-accent)] bg-[var(--kz-accent-soft)]"
                        >
                          <div className="text-base text-[var(--kz-accent)]">
                            {def.completionGlyphs[0]}
                          </div>
                          <div className="text-xs font-semibold mt-1">{b.title}</div>
                          <div className="text-[10px] font-mono text-[var(--kz-text-muted)]">
                            {b.xp}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="kz-card p-5 space-y-3">
                    <h3 className="kz-font-display text-lg font-semibold">Theme Palette &amp; Type</h3>
                    <p className="text-xs text-[var(--kz-text-muted)]">{def.description}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {def.palette.map((hex) => (
                        <div key={hex} className="flex items-center gap-1.5 text-[11px] font-mono">
                          <span
                            className="w-5 h-5 rounded-lg border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                          {hex}
                        </div>
                      ))}
                    </div>
                    <p className="kz-font-accent text-lg text-[var(--kz-accent)] pt-2">
                      {def.completionMessages.poetic[0]}
                    </p>
                  </div>
                </div>
              )}

              {screen === 'loader' && (
                <div className="kz-card p-4 overflow-hidden">
                  <ThemeLoader theme={themeId} fullScreen={false} initialPercent={65} />
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
