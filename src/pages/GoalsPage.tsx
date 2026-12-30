import { useState } from 'react';
import { CheckSquare, Plus, Square, Target, Trash2 } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { ThemePageHeader } from '../components/ThemePageHeader';
import { ThemeProgressBar } from '../components/ThemeOrnaments';

export function GoalsPage() {
  const { goals, tasks, upsertGoal, deleteGoal } = useWorkspace();
  const [title, setTitle] = useState('');
  const [goalType, setGoalType] = useState<'short_term' | 'long_term'>('short_term');
  const [category, setCategory] = useState('Personal');
  const [targetDate, setTargetDate] = useState('');
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    upsertGoal({
      title: title.trim(),
      goal_type: goalType,
      category,
      target_date: targetDate || null,
    });
    setTitle('');
    setTargetDate('');
  };

  const addMilestone = (goalId: string) => {
    const val = (milestoneInputs[goalId] || '').trim();
    const g = goals.find((item) => item.id === goalId);
    if (!val || !g) return;
    const nextMilestones = [
      ...(g.milestones || []),
      { id: crypto.randomUUID(), title: val, completed: false },
    ];
    const done = nextMilestones.filter((m) => m.completed).length;
    const progress = Math.round((done / nextMilestones.length) * 100);
    upsertGoal({ id: g.id, milestones: nextMilestones, progress }, false);
    setMilestoneInputs((prev) => ({ ...prev, [goalId]: '' }));
  };

  const toggleMilestone = (goalId: string, msId: string) => {
    const g = goals.find((item) => item.id === goalId);
    if (!g) return;
    const nextMilestones = (g.milestones || []).map((m) =>
      m.id === msId ? { ...m, completed: !m.completed } : m
    );
    const done = nextMilestones.filter((m) => m.completed).length;
    const progress = nextMilestones.length ? Math.round((done / nextMilestones.length) * 100) : 0;
    upsertGoal({ id: g.id, milestones: nextMilestones, progress }, false);
  };

  return (
    <div className="space-y-6">
      <ThemePageHeader
        title="Goals & Projects"
        subtitle="Track short-term wins, long-term ambitions, milestones, and linked tasks."
        eyebrow="Aspirations & Milestones"
      />

      <form onSubmit={handleAddGoal} className="kz-card p-4 flex flex-wrap gap-2.5 items-center">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New goal or major project..."
          className="kz-input flex-1 min-w-[200px] px-3.5 py-2 text-sm"
        />
        <select
          value={goalType}
          onChange={(e) => setGoalType(e.target.value as 'short_term' | 'long_term')}
          className="kz-input px-3 py-2 text-sm"
        >
          <option value="short_term">Short-term</option>
          <option value="long_term">Long-term</option>
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="kz-input px-3 py-2 text-sm"
        >
          {['Personal', 'Education', 'Career', 'Financial', 'Health', 'Creative', 'Travel'].map(
            (c) => (
              <option key={c} value={c}>
                {c}
              </option>
            )
          )}
        </select>
        <input
          type="date"
          value={targetDate}
          onChange={(e) => setTargetDate(e.target.value)}
          className="kz-input px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="kz-btn-primary px-4 py-2 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Goal
        </button>
      </form>

      {goals.length === 0 ? (
        <div className="kz-card p-10 text-center text-sm text-[var(--kz-text-muted)]">
          No goals yet. Define your next milestone above!
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {goals.map((g) => {
            const linkedTasks = tasks.filter((t) => t.goal_id === g.id);
            return (
              <div key={g.id} className="kz-card p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--kz-accent-soft)] text-[var(--kz-accent)] font-semibold">
                        <Target className="w-3 h-3" />
                        {g.goal_type === 'short_term' ? 'Short-term' : 'Long-term'}
                      </span>
                      <span className="text-xs text-[var(--kz-text-muted)]">{g.category}</span>
                      {g.target_date && (
                        <span className="text-xs text-[var(--kz-text-muted)]">
                          · Due {g.target_date}
                        </span>
                      )}
                    </div>
                    <h3 className="kz-font-display text-xl font-semibold mt-1.5">{g.title}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteGoal(g.id)}
                    className="p-1.5 rounded-lg text-[var(--kz-text-muted)] hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Theme progress bar + manual slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span>Progress</span>
                    <span>{g.progress}%</span>
                  </div>
                  <ThemeProgressBar percent={g.progress} compact />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={g.progress}
                    onChange={(e) =>
                      upsertGoal({ id: g.id, progress: Number(e.target.value) }, true)
                    }
                    className="w-full accent-[var(--kz-accent)] cursor-pointer"
                  />
                </div>

                {/* Milestones */}
                <div className="space-y-2 pt-2 border-t border-[var(--kz-border)]">
                  <p className="text-xs font-semibold text-[var(--kz-text-muted)]">
                    Milestones ({(g.milestones || []).filter((m) => m.completed).length}/
                    {(g.milestones || []).length})
                  </p>
                  {(g.milestones || []).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMilestone(g.id, m.id)}
                      className="w-full flex items-center gap-2 text-xs text-left p-2 rounded-lg bg-[var(--kz-bg-elevated)] hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                    >
                      {m.completed ? (
                        <CheckSquare className="w-4 h-4 text-[var(--kz-accent)] shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-[var(--kz-text-muted)] shrink-0" />
                      )}
                      <span className={m.completed ? 'line-through opacity-60' : ''}>
                        {m.title}
                      </span>
                    </button>
                  ))}

                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={milestoneInputs[g.id] || ''}
                      onChange={(e) =>
                        setMilestoneInputs((prev) => ({ ...prev, [g.id]: e.target.value }))
                      }
                      onKeyDown={(e) => e.key === 'Enter' && addMilestone(g.id)}
                      placeholder="Add milestone..."
                      className="kz-input flex-1 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => addMilestone(g.id)}
                      className="kz-btn-primary px-3 py-1.5 text-xs cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {linkedTasks.length > 0 && (
                  <p className="text-xs text-[var(--kz-text-muted)] pt-1">
                    Linked tasks: {linkedTasks.filter((t) => t.status === 'completed').length}/
                    {linkedTasks.length} completed
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
