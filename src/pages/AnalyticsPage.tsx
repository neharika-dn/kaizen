import { useMemo } from 'react';
import { format, subDays } from 'date-fns';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, CheckCircle2, Clock, Flame, Sparkles, Trophy } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { ACHIEVEMENT_CATALOG } from '../data/defaults';
import { THEMES } from '../themes/themes';
import { ThemePageHeader } from '../components/ThemePageHeader';

export function AnalyticsPage() {
  const { activeTheme, tasks, habits, habitLogs, focusSessions, achievements, profile } =
    useWorkspace();
  const themeDef = THEMES[activeTheme];
  const now = new Date();
  const todayStr = format(now, 'yyyy-MM-dd');

  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const pendingTasks = tasks.filter((t) => t.status === 'pending');

  const todayTasks = tasks.filter((t) => t.due_date === todayStr);
  const todayDone = todayTasks.filter((t) => t.status === 'completed').length;
  const dailyPct = todayTasks.length > 0 ? Math.round((todayDone / todayTasks.length) * 100) : 0;

  const last7DaysData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = subDays(now, 6 - i);
      const dStr = format(d, 'yyyy-MM-dd');
      const dayTasks = tasks.filter((t) => t.due_date === dStr);
      const completed = dayTasks.filter((t) => t.status === 'completed').length;
      const pending = dayTasks.length - completed;
      return {
        label: format(d, 'EEE'),
        completed,
        pending,
      };
    });
  }, [tasks, now]);

  const weeklyTotals = useMemo(() => {
    const c = last7DaysData.reduce((s, d) => s + d.completed, 0);
    const total = last7DaysData.reduce((s, d) => s + d.completed + d.pending, 0);
    return total > 0 ? Math.round((c / total) * 100) : 0;
  }, [last7DaysData]);

  const monthlyTrendData = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const d = subDays(now, 13 - i);
      const dStr = format(d, 'yyyy-MM-dd');
      const completed = tasks.filter(
        (t) => t.status === 'completed' && t.due_date === dStr
      ).length;
      const habitCount = habitLogs.filter(
        (l) => l.log_date === dStr && l.completed
      ).length;
      return {
        date: format(d, 'MMM d'),
        tasks: completed,
        habits: habitCount,
      };
    });
  }, [tasks, habitLogs, now]);

  const categoryWorkload = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.forEach((t) => {
      const cat = t.category || 'Personal';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tasks]);

  const habitConsistency = useMemo(() => {
    const activeHabits = habits.filter((h) => !h.archived);
    if (activeHabits.length === 0) return 0;
    const last7Dates = Array.from({ length: 7 }, (_, i) => format(subDays(now, i), 'yyyy-MM-dd'));
    const doneCount = habitLogs.filter(
      (l) => l.completed && last7Dates.includes(l.log_date)
    ).length;
    const expected = activeHabits.reduce((s, h) => s + h.target_per_week, 0);
    return expected > 0 ? Math.min(100, Math.round((doneCount / expected) * 100)) : 0;
  }, [habits, habitLogs, now]);

  const totalFocusMinutes = focusSessions.reduce(
    (s, sess) => s + (sess.completed_minutes || 0),
    0
  );

  const pieColors = themeDef.palette;

  return (
    <div className="space-y-6">
      <ThemePageHeader
        title="Productivity Analytics"
        subtitle="Real insights calculated directly from your tasks, habits, focus sessions, and milestones."
        eyebrow="Progress & Achievements"
      />

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        {[
          { label: 'Completed', value: completedTasks.length, icon: CheckCircle2 },
          { label: 'Pending', value: pendingTasks.length, icon: Clock },
          { label: 'Today Rate', value: `${dailyPct}%`, icon: Sparkles },
          { label: 'Weekly Rate', value: `${weeklyTotals}%`, icon: Trophy },
          { label: 'Habit Consistency', value: `${habitConsistency}%`, icon: Flame },
          { label: 'Focus Time', value: `${totalFocusMinutes}m`, icon: Award },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="kz-card p-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-[var(--kz-text-muted)]">
                <span>{kpi.label}</span>
                <Icon className="w-3.5 h-3.5 text-[var(--kz-accent)]" />
              </div>
              <div className="kz-font-display text-2xl font-bold">{kpi.value}</div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="kz-card p-5 space-y-3">
          <h2 className="kz-font-display text-lg font-semibold">7-Day Task Completion</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7DaysData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--kz-border)" />
                <XAxis dataKey="label" stroke="var(--kz-text-muted)" fontSize={12} />
                <YAxis allowDecimals={false} stroke="var(--kz-text-muted)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--kz-surface-solid)',
                    borderColor: 'var(--kz-border)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="completed" name="Completed" fill="var(--kz-accent)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="var(--kz-border-strong)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="kz-card p-5 space-y-3">
          <h2 className="kz-font-display text-lg font-semibold">14-Day Productivity &amp; Habits</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--kz-border)" />
                <XAxis dataKey="date" stroke="var(--kz-text-muted)" fontSize={11} />
                <YAxis allowDecimals={false} stroke="var(--kz-text-muted)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--kz-surface-solid)',
                    borderColor: 'var(--kz-border)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="tasks"
                  name="Tasks Done"
                  stroke="var(--kz-accent)"
                  fill="var(--kz-accent-soft)"
                />
                <Area
                  type="monotone"
                  dataKey="habits"
                  name="Habits Logged"
                  stroke="var(--kz-accent-2)"
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category Breakdown & Achievements */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 kz-card p-5 space-y-3">
          <h2 className="kz-font-display text-lg font-semibold">Category Workload</h2>
          {categoryWorkload.length === 0 ? (
            <p className="text-xs text-[var(--kz-text-muted)] py-12 text-center">
              Create tasks to see your category distribution.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryWorkload}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {categoryWorkload.map((_, idx) => (
                      <Cell key={idx} fill={pieColors[idx % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 kz-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="kz-font-display text-lg font-semibold">
                {themeDef.badgeStyleLabel}s &amp; Milestones
              </h2>
              <p className="text-xs text-[var(--kz-text-muted)]">
                {achievements.length} of {ACHIEVEMENT_CATALOG.length} unlocked · {profile?.xp ?? 0}{' '}
                XP earned
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {ACHIEVEMENT_CATALOG.map((item) => {
              const unlocked = achievements.find((a) => a.badge_key === item.badge_key);
              return (
                <div
                  key={item.badge_key}
                  className={`p-3.5 rounded-xl border transition ${
                    unlocked
                      ? 'border-[var(--kz-accent)] bg-[var(--kz-accent-soft)]'
                      : 'border-[var(--kz-border)] opacity-55'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm">{item.title}</span>
                    <span className="text-[11px] font-mono text-[var(--kz-accent)]">
                      +{item.xp} XP
                    </span>
                  </div>
                  <p className="text-xs text-[var(--kz-text-muted)] mt-1">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
