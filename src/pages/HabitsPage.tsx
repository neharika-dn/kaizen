import { useMemo, useState } from 'react';
import { addDays, format, startOfWeek, subDays } from 'date-fns';
import { Check, Flame, Plus, Trash2 } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { ThemePageHeader } from '../components/ThemePageHeader';
import { ThemeProgressBar } from '../components/ThemeOrnaments';

function computeHabitStreak(habitId: string, logs: Array<{ habit_id: string; log_date: string; completed: boolean }>) {
  const completedDates = new Set(
    logs.filter((l) => l.habit_id === habitId && l.completed).map((l) => l.log_date)
  );
  let streak = 0;
  let cursor = new Date();
  // Allow streak to continue if today isn't logged yet but yesterday was
  const todayStr = format(cursor, 'yyyy-MM-dd');
  if (!completedDates.has(todayStr)) {
    cursor = subDays(cursor, 1);
  }
  while (completedDates.has(format(cursor, 'yyyy-MM-dd'))) {
    streak += 1;
    cursor = subDays(cursor, 1);
  }
  return streak;
}

export function HabitsPage() {
  const { profile, habits, habitLogs, upsertHabit, deleteHabit, toggleHabitLog } = useWorkspace();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Wellness');
  const [targetPerWeek, setTargetPerWeek] = useState(5);

  const now = new Date();
  const todayStr = format(now, 'yyyy-MM-dd');
  const weekStart = startOfWeek(now, {
    weekStartsOn: profile?.week_start_day === 'sunday' ? 0 : 1,
  });
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  const last30Days = useMemo(
    () => Array.from({ length: 30 }, (_, i) => format(subDays(now, 29 - i), 'yyyy-MM-dd')),
    [now]
  );

  const activeHabits = useMemo(() => habits.filter((h) => !h.archived), [habits]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    upsertHabit({
      title: title.trim(),
      category,
      target_per_week: targetPerWeek,
    });
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <ThemePageHeader
        title="Habit Sanctuary"
        subtitle="Build gentle, sustainable routines across exercise, reading, study, languages & mindfulness."
        eyebrow="Daily Rhythms"
      />

      {/* Add Habit Form */}
      <form onSubmit={handleAdd} className="kz-card p-4 flex flex-wrap gap-2.5 items-center">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New habit (e.g. Read 20 mins, Japanese study, Meditation)..."
          className="kz-input flex-1 min-w-[220px] px-3.5 py-2 text-sm"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="kz-input px-3 py-2 text-sm"
        >
          {['Wellness', 'Study', 'Reading', 'Languages', 'Journaling', 'Fitness', 'Routine'].map(
            (c) => (
              <option key={c} value={c}>
                {c}
              </option>
            )
          )}
        </select>
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-[var(--kz-text-muted)]">Weekly goal:</span>
          <input
            type="number"
            min={1}
            max={7}
            value={targetPerWeek}
            onChange={(e) => setTargetPerWeek(Number(e.target.value) || 5)}
            className="kz-input w-16 px-2.5 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="kz-btn-primary px-4 py-2 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Habit
        </button>
      </form>

      {/* Weekly Habit Matrix */}
      {activeHabits.length === 0 ? (
        <div className="kz-card p-10 text-center text-sm text-[var(--kz-text-muted)]">
          No habits yet. Add your first daily or weekly routine above!
        </div>
      ) : (
        <div className="space-y-4">
          {activeHabits.map((h) => {
            const streak = computeHabitStreak(h.id, habitLogs);
            const weekDone = weekDays.filter((d) =>
              habitLogs.some(
                (l) =>
                  l.habit_id === h.id &&
                  l.log_date === format(d, 'yyyy-MM-dd') &&
                  l.completed
              )
            ).length;
            const weekPct = Math.min(100, Math.round((weekDone / h.target_per_week) * 100));
            const monthDone = last30Days.filter((dStr) =>
              habitLogs.some((l) => l.habit_id === h.id && l.log_date === dStr && l.completed)
            ).length;
            const monthPct = Math.round((monthDone / 30) * 100);

            return (
              <div key={h.id} className="kz-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-base">{h.title}</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-[var(--kz-accent-soft)] text-[var(--kz-accent)]">
                        {h.category}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--kz-text-muted)] mt-0.5">
                      Weekly: {weekDone}/{h.target_per_week} ({weekPct}%) · 30-day rate:{' '}
                      {monthPct}%
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--kz-accent-soft)] text-[var(--kz-accent)]">
                      <Flame className="w-3.5 h-3.5" /> {streak} day streak
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteHabit(h.id)}
                      className="p-1.5 rounded-lg text-[var(--kz-text-muted)] hover:text-rose-400 cursor-pointer"
                      aria-label="Delete habit"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 7-day interactive checkboxes */}
                <div className="grid grid-cols-7 gap-2">
                  {weekDays.map((day) => {
                    const dStr = format(day, 'yyyy-MM-dd');
                    const checked = habitLogs.some(
                      (l) => l.habit_id === h.id && l.log_date === dStr && l.completed
                    );
                    const isToday = dStr === todayStr;
                    return (
                      <button
                        key={dStr}
                        type="button"
                        onClick={() => toggleHabitLog(h.id, dStr)}
                        className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                          checked
                            ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)] border-transparent'
                            : isToday
                              ? 'border-[var(--kz-accent)] bg-[var(--kz-bg-elevated)]'
                              : 'border-[var(--kz-border)] hover:bg-[var(--kz-surface-hover)]'
                        }`}
                      >
                        <span className="text-[10px] uppercase opacity-75">
                          {format(day, 'EEE')}
                        </span>
                        <span className="text-xs font-semibold">{format(day, 'd')}</span>
                        <span className="w-4 h-4 rounded-full flex items-center justify-center border border-current/40">
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Theme-ornamented habit progress bar */}
                <ThemeProgressBar percent={weekPct} compact />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
