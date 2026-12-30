import { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { format, addDays, startOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Calendar as CalendarIcon,
  Check,
  Clock,
  Eye,
  EyeOff,
  Flame,
  NotebookPen,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
} from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { THEMES } from '../themes/themes';
import { CardOrnament, ThemeProgressBar } from '../components/ThemeOrnaments';
import { DailyGlowCard } from '../components/DailyGlowCard';
import { TaskCheckbox } from '../components/TaskCheckbox';
import { DEFAULT_DASHBOARD_LAYOUT } from '../data/defaults';
import type { AppOutletContext } from '../components/AppShell';
import type { DashboardWidgetConfig } from '../types/kaizen';

const WIDGET_LABELS: Record<DashboardWidgetConfig['id'], string> = {
  'daily-glow': 'Daily Glow Progress',
  'priority-tasks': 'Priority Tasks',
  'upcoming-tasks': 'Today & Upcoming Tasks',
  'weekly-overview': 'Weekly Workload Overview',
  'habit-progress': 'Habit Progress',
  'monthly-preview': 'Monthly Calendar Preview',
  'upcoming-deadlines': 'Upcoming Deadlines',
  'goals-overview': 'Goals Overview',
  'recent-notes': 'Recent Notes',
  'productivity-insights': 'Productivity Insights',
};

export function DashboardPage() {
  const { openQuickAdd, openTaskDrawer } = useOutletContext<AppOutletContext>();
  const {
    profile,
    activeTheme,
    tasks,
    calendarEvents,
    habits,
    habitLogs,
    goals,
    notes,
    focusSessions,
    toggleTaskComplete,
    toggleHabitLog,
    updateProfile,
  } = useWorkspace();
  const themeDef = THEMES[activeTheme];
  const decorationsDisabled = profile?.decorative_effects_enabled === false;
  const reduced = useReducedMotion();
  const [customizing, setCustomizing] = useState(false);

  const now = new Date();
  const todayStr = format(now, 'yyyy-MM-dd');
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const layout = profile?.dashboard_layout?.widgets?.length
    ? profile.dashboard_layout
    : DEFAULT_DASHBOARD_LAYOUT;

  const sortedWidgets = useMemo(
    () => [...layout.widgets].sort((a, b) => a.order - b.order),
    [layout.widgets]
  );

  const todayTasks = useMemo(
    () => tasks.filter((t) => t.due_date === todayStr),
    [tasks, todayStr]
  );

  const priorityTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.status === 'pending' && (t.priority === 'urgent' || t.priority === 'high'))
        .slice(0, 5),
    [tasks]
  );

  const upcomingTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.status === 'pending')
        .sort((a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999'))
        .slice(0, 6),
    [tasks]
  );

  const weekStart = startOfWeek(now, {
    weekStartsOn: profile?.week_start_day === 'sunday' ? 0 : 1,
  });
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  const monthDays = useMemo(
    () => eachDayOfInterval({ start: startOfMonth(now), end: endOfMonth(now) }),
    [now]
  );

  const activeHabits = useMemo(() => habits.filter((h) => !h.archived), [habits]);

  const upcomingDeadlines = useMemo(() => {
    const eventDeadlines = calendarEvents
      .filter((e) => e.is_deadline && e.event_date >= todayStr)
      .map((e) => ({ id: e.id, title: e.title, date: e.event_date, kind: 'Event' as const }));
    const taskDeadlines = tasks
      .filter((t) => t.status === 'pending' && t.due_date && t.due_date >= todayStr)
      .map((t) => ({ id: t.id, title: t.title, date: t.due_date!, kind: 'Task' as const }));
    return [...eventDeadlines, ...taskDeadlines]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);
  }, [calendarEvents, tasks, todayStr]);

  const totalCompletedAllTime = tasks.filter((t) => t.status === 'completed').length;
  const totalFocusMinutes = focusSessions.reduce((acc, s) => acc + (s.completed_minutes || 0), 0);
  const overallCompletionRate =
    tasks.length > 0 ? Math.round((totalCompletedAllTime / tasks.length) * 100) : 0;

  const toggleWidgetVisibility = (id: DashboardWidgetConfig['id']) => {
    const next = sortedWidgets.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w));
    updateProfile({ dashboard_layout: { ...layout, widgets: next } }, false);
  };

  const moveWidget = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sortedWidgets.length) return;
    const copy = [...sortedWidgets];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    const reordered = copy.map((w, idx) => ({ ...w, order: idx }));
    updateProfile({ dashboard_layout: { ...layout, widgets: reordered } }, false);
  };

  const renderWidget = (w: DashboardWidgetConfig) => {
    if (!w.visible) return null;

    switch (w.id) {
      case 'daily-glow':
        return (
          <div key={w.id} className="lg:col-span-2">
            <DailyGlowCard
              todayTasks={todayTasks}
              dailyTarget={profile?.daily_task_target ?? 5}
            />
          </div>
        );

      case 'priority-tasks':
        return (
          <div key={w.id} className="kz-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="kz-font-display text-lg font-semibold">Priority Focus</h3>
              <Link to="/tasks" className="text-xs text-[var(--kz-accent)] hover:underline">
                View all
              </Link>
            </div>
            {priorityTasks.length === 0 ? (
              <p className="text-xs text-[var(--kz-text-muted)] py-4">
                No urgent or high-priority pending tasks. You&apos;re clear!
              </p>
            ) : (
              <div className="space-y-2">
                {priorityTasks.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => openTaskDrawer(t.id)}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--kz-bg-elevated)] hover:bg-[var(--kz-surface-hover)] cursor-pointer transition"
                  >
                    <TaskCheckbox
                      checked={t.status === 'completed'}
                      onToggle={() => toggleTaskComplete(t.id)}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{t.title}</p>
                      <p className="text-[11px] text-[var(--kz-text-muted)]">
                        {t.due_date || 'Unscheduled'} · {t.category}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-rose-500/15 text-rose-400">
                      {t.priority}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'upcoming-tasks':
        return (
          <div key={w.id} className="kz-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="kz-font-display text-lg font-semibold">Upcoming Tasks</h3>
              <button
                type="button"
                onClick={() => openQuickAdd(todayStr)}
                className="text-xs text-[var(--kz-accent)] inline-flex items-center gap-1 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {upcomingTasks.length === 0 ? (
              <p className="text-xs text-[var(--kz-text-muted)] py-4">
                No pending tasks yet. Click Quick Add to schedule your day.
              </p>
            ) : (
              <div className="space-y-2">
                {upcomingTasks.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => openTaskDrawer(t.id)}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-[var(--kz-border)] hover:bg-[var(--kz-surface-hover)] cursor-pointer transition"
                  >
                    <TaskCheckbox
                      checked={t.status === 'completed'}
                      onToggle={() => toggleTaskComplete(t.id)}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{t.title}</p>
                      <p className="text-[11px] text-[var(--kz-text-muted)]">
                        {t.due_date || 'No date'}
                        {t.start_time ? ` · ${t.start_time}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'weekly-overview':
        return (
          <div key={w.id} className="kz-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="kz-font-display text-lg font-semibold">Weekly Overview</h3>
              <Link to="/planner" className="text-xs text-[var(--kz-accent)] hover:underline">
                Open Planner
              </Link>
            </div>
            <div className="grid grid-cols-7 gap-1.5 pt-1">
              {weekDays.map((day) => {
                const dStr = format(day, 'yyyy-MM-dd');
                const dayTasks = tasks.filter((t) => t.due_date === dStr);
                const done = dayTasks.filter((t) => t.status === 'completed').length;
                const isToday = dStr === todayStr;
                return (
                  <div
                    key={dStr}
                    className={`p-2 rounded-xl text-center border ${
                      isToday
                        ? 'border-[var(--kz-accent)] bg-[var(--kz-accent-soft)]'
                        : 'border-[var(--kz-border)] bg-[var(--kz-bg-elevated)]'
                    }`}
                  >
                    <div className="text-[10px] uppercase text-[var(--kz-text-muted)]">
                      {format(day, 'EEE')}
                    </div>
                    <div className="text-sm font-semibold mt-0.5">{format(day, 'd')}</div>
                    <div className="text-[10px] text-[var(--kz-text-muted)] mt-1">
                      {done}/{dayTasks.length}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'habit-progress':
        return (
          <div key={w.id} className="kz-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="kz-font-display text-lg font-semibold flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[var(--kz-accent)]" /> Today&apos;s Habits
              </h3>
              <Link to="/habits" className="text-xs text-[var(--kz-accent)] hover:underline">
                Manage
              </Link>
            </div>
            {activeHabits.length === 0 ? (
              <p className="text-xs text-[var(--kz-text-muted)] py-3">
                No habits configured yet. Add daily routines in Habits.
              </p>
            ) : (
              <div className="space-y-2">
                {activeHabits.slice(0, 5).map((h) => {
                  const done = habitLogs.some(
                    (l) => l.habit_id === h.id && l.log_date === todayStr && l.completed
                  );
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => toggleHabitLog(h.id, todayStr)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        done
                          ? 'border-[var(--kz-accent)] bg-[var(--kz-accent-soft)]'
                          : 'border-[var(--kz-border)] hover:bg-[var(--kz-surface-hover)]'
                      }`}
                    >
                      <span className="text-sm font-medium">{h.title}</span>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                          done
                            ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                            : 'border border-[var(--kz-border-strong)]'
                        }`}
                      >
                        {done && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );

      case 'monthly-preview':
        return (
          <div key={w.id} className="kz-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="kz-font-display text-lg font-semibold flex items-center gap-1.5">
                <CalendarIcon className="w-4 h-4 text-[var(--kz-accent)]" />
                {format(now, 'MMMM yyyy')}
              </h3>
              <Link to="/calendar" className="text-xs text-[var(--kz-accent)] hover:underline">
                Full Calendar
              </Link>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                <span key={i} className="text-[var(--kz-text-muted)] font-medium py-1">
                  {d}
                </span>
              ))}
              {Array.from({
                length: (monthDays[0].getDay() + 6) % 7,
              }).map((_, i) => (
                <span key={`pad-${i}`} />
              ))}
              {monthDays.map((day) => {
                const dStr = format(day, 'yyyy-MM-dd');
                const hasItems =
                  tasks.some((t) => t.due_date === dStr) ||
                  calendarEvents.some((e) => e.event_date === dStr);
                const today = isSameDay(day, now);
                return (
                  <Link
                    key={dStr}
                    to="/calendar"
                    className={`py-1 rounded-lg relative ${
                      today
                        ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)] font-bold'
                        : 'hover:bg-[var(--kz-surface-hover)]'
                    }`}
                  >
                    {format(day, 'd')}
                    {hasItems && !today && (
                      <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--kz-accent)]" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        );

      case 'upcoming-deadlines':
        return (
          <div key={w.id} className="kz-card p-5 space-y-3">
            <h3 className="kz-font-display text-lg font-semibold flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[var(--kz-accent)]" /> Upcoming Deadlines
            </h3>
            {upcomingDeadlines.length === 0 ? (
              <p className="text-xs text-[var(--kz-text-muted)] py-3">No upcoming deadlines.</p>
            ) : (
              <div className="space-y-2">
                {upcomingDeadlines.map((d) => (
                  <div
                    key={`${d.kind}-${d.id}`}
                    className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[var(--kz-bg-elevated)]"
                  >
                    <span className="font-medium truncate pr-2">{d.title}</span>
                    <span className="text-[var(--kz-text-muted)] shrink-0">{d.date}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'goals-overview':
        return (
          <div key={w.id} className="kz-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="kz-font-display text-lg font-semibold flex items-center gap-1.5">
                <Target className="w-4 h-4 text-[var(--kz-accent)]" /> Goals
              </h3>
              <Link to="/goals" className="text-xs text-[var(--kz-accent)] hover:underline">
                View all
              </Link>
            </div>
            {goals.length === 0 ? (
              <p className="text-xs text-[var(--kz-text-muted)] py-3">
                Set your short-term and long-term goals in Goals.
              </p>
            ) : (
              <div className="space-y-2.5">
                {goals.slice(0, 3).map((g) => (
                  <div key={g.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium truncate">{g.title}</span>
                      <span className="text-[var(--kz-text-muted)]">{g.progress}%</span>
                    </div>
                    <ThemeProgressBar percent={g.progress} compact />
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'recent-notes':
        return (
          <div key={w.id} className="kz-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="kz-font-display text-lg font-semibold flex items-center gap-1.5">
                <NotebookPen className="w-4 h-4 text-[var(--kz-accent)]" /> Recent Notes
              </h3>
              <Link to="/notes" className="text-xs text-[var(--kz-accent)] hover:underline">
                Brain Dump
              </Link>
            </div>
            {notes.length === 0 ? (
              <p className="text-xs text-[var(--kz-text-muted)] py-3">
                Capture quick thoughts or study notes anytime.
              </p>
            ) : (
              <div className="space-y-2">
                {notes.slice(0, 3).map((n) => (
                  <Link
                    key={n.id}
                    to="/notes"
                    className="block p-2.5 rounded-xl bg-[var(--kz-bg-elevated)] hover:bg-[var(--kz-surface-hover)]"
                  >
                    <p className="text-xs font-semibold truncate">{n.title || 'Quick Note'}</p>
                    <p className="text-[11px] text-[var(--kz-text-muted)] line-clamp-2 mt-0.5">
                      {n.content}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        );

      case 'productivity-insights':
        return (
          <div key={w.id} className="kz-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="kz-font-display text-lg font-semibold flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[var(--kz-accent)]" /> Insights
              </h3>
              <Link to="/analytics" className="text-xs text-[var(--kz-accent)] hover:underline">
                Analytics
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-[var(--kz-bg-elevated)]">
                <div className="kz-font-display text-lg font-bold">{totalCompletedAllTime}</div>
                <div className="text-[10px] text-[var(--kz-text-muted)]">Completed</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--kz-bg-elevated)]">
                <div className="kz-font-display text-lg font-bold">{overallCompletionRate}%</div>
                <div className="text-[10px] text-[var(--kz-text-muted)]">Completion</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--kz-bg-elevated)]">
                <div className="kz-font-display text-lg font-bold">{totalFocusMinutes}m</div>
                <div className="text-[10px] text-[var(--kz-text-muted)]">Focus Time</div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Immersive Welcome Sanctuary Banner */}
      <section className="kz-card p-6 sm:p-7 relative overflow-hidden">
        <CardOrnament theme={activeTheme} disabled={decorationsDisabled} />
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[var(--kz-accent)] font-semibold">
              <span>{themeDef.completionGlyphs[0]}</span>
              <span>
                {format(now, 'EEEE, MMMM d, yyyy')} · {themeDef.name}
              </span>
            </div>
            <h1 className="kz-font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold leading-tight">
              {greeting}, {profile?.display_name || 'Friend'}
            </h1>
            <p className="kz-font-accent text-lg text-[var(--kz-text-muted)]">
              {themeDef.completionMessages.poetic[0]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/ai"
              className="kz-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Tomorrow&apos;s Blueprint
            </Link>
            <Link
              to="/focus"
              className="px-3.5 py-2 rounded-xl border border-[var(--kz-border)] bg-[var(--kz-bg-elevated)] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[var(--kz-surface-hover)]"
            >
              <Timer className="w-3.5 h-3.5 text-[var(--kz-accent)]" />
              Focus Mode
            </Link>
            <button
              type="button"
              onClick={() => setCustomizing((c) => !c)}
              className="px-3.5 py-2 rounded-xl border border-[var(--kz-border)] bg-[var(--kz-bg-elevated)] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[var(--kz-surface-hover)] cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {customizing ? 'Done Customising' : 'Customise Dashboard'}
            </button>
          </div>
        </div>
      </section>

      {/* Dashboard Customiser Panel */}
      {customizing && (
        <div className="kz-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-sm">Dashboard Layout &amp; Widgets</h2>
              <p className="text-xs text-[var(--kz-text-muted)]">
                Reorder or hide widgets — changes autosave immediately.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {(['balanced', 'compact', 'editorial'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    updateProfile(
                      { dashboard_layout: { ...layout, layoutMode: mode } },
                      false
                    )
                  }
                  className={`px-3 py-1 rounded-lg text-xs capitalize cursor-pointer ${
                    layout.layoutMode === mode
                      ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                      : 'border border-[var(--kz-border)]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {sortedWidgets.map((w, idx) => (
              <div
                key={w.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--kz-bg-elevated)] border border-[var(--kz-border)] text-xs"
              >
                <span className={!w.visible ? 'opacity-50 line-through' : 'font-medium'}>
                  {WIDGET_LABELS[w.id]}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveWidget(idx, -1)}
                    className="p-1 rounded hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                    title="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveWidget(idx, 1)}
                    className="p-1 rounded hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                    title="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWidgetVisibility(w.id)}
                    className="p-1 rounded hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                    title={w.visible ? 'Hide widget' : 'Show widget'}
                  >
                    {w.visible ? (
                      <Eye className="w-3.5 h-3.5 text-[var(--kz-accent)]" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 opacity-60" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Widget Grid */}
      <div
        className={`grid gap-5 ${
          layout.layoutMode === 'compact'
            ? 'md:grid-cols-2 xl:grid-cols-3'
            : layout.layoutMode === 'editorial'
              ? 'lg:grid-cols-2'
              : 'md:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {sortedWidgets.map((w) => renderWidget(w))}
      </div>
    </motion.div>
  );
}
