import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { format } from 'date-fns';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { TaskCheckbox } from '../components/TaskCheckbox';
import { ThemePageHeader } from '../components/ThemePageHeader';
import { DEFAULT_CATEGORIES } from '../data/defaults';
import type { AppOutletContext } from '../components/AppShell';
import type { TaskPriority } from '../types/kaizen';

export function TasksPage() {
  const { openTaskDrawer } = useOutletContext<AppOutletContext>();
  const { tasks, upsertTask, toggleTaskComplete, deleteTask } = useWorkspace();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [newPriority, setNewPriority] = useState<TaskPriority>('medium');
  const [newCategory, setNewCategory] = useState('Personal');

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (
        search.trim() &&
        !t.title.toLowerCase().includes(search.toLowerCase()) &&
        !t.description.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, statusFilter, categoryFilter, priorityFilter, search]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    upsertTask({
      title: newTitle.trim(),
      due_date: newDate || null,
      priority: newPriority,
      category: newCategory,
    });
    setNewTitle('');
  };

  return (
    <div className="space-y-6">
      <ThemePageHeader
        title="Tasks & Priorities"
        subtitle="Manage all tasks across categories, priorities, and life modules. Click any task to open its quick-edit drawer."
        eyebrow="Priority Ledger"
      />

      {/* Inline Quick Add */}
      <form onSubmit={handleAdd} className="kz-card p-4 flex flex-wrap gap-2.5 items-center">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a new task..."
          className="kz-input flex-1 min-w-[200px] px-3.5 py-2 text-sm"
        />
        <input
          type="date"
          value={newDate}
          onChange={(e) => setNewDate(e.target.value)}
          className="kz-input px-3 py-2 text-sm"
        />
        <select
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
          className="kz-input px-3 py-2 text-sm"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="kz-input px-3 py-2 text-sm"
        >
          {DEFAULT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="kz-btn-primary px-4 py-2 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Task
        </button>
      </form>

      {/* Filters */}
      <div className="flex flex-wrap gap-2.5 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[var(--kz-text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="kz-input w-full pl-9 pr-3.5 py-2 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'pending' | 'completed')}
          className="kz-input px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="kz-input px-3 py-2 text-sm"
        >
          <option value="All">All Categories</option>
          {DEFAULT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="kz-input px-3 py-2 text-sm"
        >
          <option value="all">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {/* List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="kz-card p-10 text-center text-sm text-[var(--kz-text-muted)]">
            No matching tasks found.
          </div>
        ) : (
          filtered.map((t) => (
            <div
              key={t.id}
              onClick={() => openTaskDrawer(t.id)}
              className="kz-card p-4 flex items-center gap-3.5 hover:bg-[var(--kz-surface-hover)] cursor-pointer transition"
            >
              <TaskCheckbox
                checked={t.status === 'completed'}
                onToggle={() => toggleTaskComplete(t.id)}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p
                    className={`text-sm font-semibold truncate ${
                      t.status === 'completed' ? 'line-through opacity-55' : ''
                    }`}
                  >
                    {t.title}
                  </p>
                  {t.recurrence !== 'none' && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--kz-accent-soft)] text-[var(--kz-accent)] capitalize">
                      {t.recurrence}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--kz-text-muted)]">
                  {t.due_date || 'Unscheduled'}
                  {t.start_time ? ` · ${t.start_time}` : ''} · {t.category} ·{' '}
                  {t.estimated_minutes}m
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] capitalize border border-[var(--kz-border)]">
                {t.priority}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteTask(t.id);
                }}
                aria-label="Delete task"
                className="p-1.5 rounded-lg text-[var(--kz-text-muted)] hover:text-rose-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
