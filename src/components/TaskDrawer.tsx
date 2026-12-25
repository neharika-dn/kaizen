import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, Plus, Trash2, X, CheckSquare, Square } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { DEFAULT_CATEGORIES } from '../data/defaults';
import type { RecurrenceType, TaskPriority } from '../types/kaizen';

interface TaskDrawerProps {
  taskId: string | null;
  onClose: () => void;
}

export function TaskDrawer({ taskId, onClose }: TaskDrawerProps) {
  const { tasks, goals, lifeModules, upsertTask, toggleTaskComplete, deleteTask } = useWorkspace();
  const [newSubtask, setNewSubtask] = useState('');

  const task = taskId ? tasks.find((t) => t.id === taskId) : null;

  const handleAddSubtask = () => {
    if (!task || !newSubtask.trim()) return;
    const nextSubtasks = [
      ...(task.subtasks || []),
      { id: crypto.randomUUID(), title: newSubtask.trim(), completed: false },
    ];
    upsertTask({ id: task.id, subtasks: nextSubtasks }, false);
    setNewSubtask('');
  };

  const toggleSubtask = (subId: string) => {
    if (!task) return;
    const nextSubtasks = (task.subtasks || []).map((s) =>
      s.id === subId ? { ...s, completed: !s.completed } : s
    );
    upsertTask({ id: task.id, subtasks: nextSubtasks }, false);
  };

  const removeSubtask = (subId: string) => {
    if (!task) return;
    const nextSubtasks = (task.subtasks || []).filter((s) => s.id !== subId);
    upsertTask({ id: task.id, subtasks: nextSubtasks }, false);
  };

  return (
    <AnimatePresence>
      {task && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md z-50 bg-[var(--kz-surface-solid)] border-l border-[var(--kz-border)] shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--kz-border)]">
              <button
                type="button"
                onClick={() => toggleTaskComplete(task.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  task.status === 'completed'
                    ? 'bg-[var(--kz-success)]/20 text-[var(--kz-success)]'
                    : 'kz-btn-primary'
                }`}
              >
                {task.status === 'completed' ? '✓ Completed (Reopen)' : 'Mark Complete'}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    deleteTask(task.id);
                    onClose();
                  }}
                  aria-label="Delete task"
                  className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="p-2 rounded-lg hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div>
                <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Task title</label>
                <input
                  type="text"
                  value={task.title}
                  onChange={(e) => upsertTask({ id: task.id, title: e.target.value }, true)}
                  className="kz-input w-full px-3 py-2 text-base font-medium"
                />
              </div>

              <div>
                <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={task.description}
                  placeholder="Add context or details..."
                  onChange={(e) => upsertTask({ id: task.id, description: e.target.value }, true)}
                  className="kz-input w-full px-3 py-2 text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[var(--kz-text-muted)] flex items-center gap-1 mb-1">
                    <Calendar className="w-3.5 h-3.5" /> Date
                  </label>
                  <input
                    type="date"
                    value={task.due_date ?? ''}
                    onChange={(e) =>
                      upsertTask({ id: task.id, due_date: e.target.value || null }, false)
                    }
                    className="kz-input w-full px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[var(--kz-text-muted)] flex items-center gap-1 mb-1">
                    <Clock className="w-3.5 h-3.5" /> Est. minutes
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={600}
                    value={task.estimated_minutes}
                    onChange={(e) =>
                      upsertTask(
                        { id: task.id, estimated_minutes: Number(e.target.value) || 30 },
                        true
                      )
                    }
                    className="kz-input w-full px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Start time</label>
                  <input
                    type="time"
                    value={task.start_time ?? ''}
                    onChange={(e) =>
                      upsertTask({ id: task.id, start_time: e.target.value || null }, false)
                    }
                    className="kz-input w-full px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[var(--kz-text-muted)] block mb-1">End time</label>
                  <input
                    type="time"
                    value={task.end_time ?? ''}
                    onChange={(e) =>
                      upsertTask({ id: task.id, end_time: e.target.value || null }, false)
                    }
                    className="kz-input w-full px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Priority</label>
                  <select
                    value={task.priority}
                    onChange={(e) =>
                      upsertTask({ id: task.id, priority: e.target.value as TaskPriority }, false)
                    }
                    className="kz-input w-full px-3 py-2 text-sm"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Category</label>
                  <select
                    value={task.category}
                    onChange={(e) => upsertTask({ id: task.id, category: e.target.value }, false)}
                    className="kz-input w-full px-3 py-2 text-sm"
                  >
                    {DEFAULT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Recurrence</label>
                  <select
                    value={task.recurrence}
                    onChange={(e) =>
                      upsertTask(
                        { id: task.id, recurrence: e.target.value as RecurrenceType },
                        false
                      )
                    }
                    className="kz-input w-full px-3 py-2 text-sm"
                  >
                    <option value="none">Does not repeat</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Linked Goal</label>
                  <select
                    value={task.goal_id ?? ''}
                    onChange={(e) =>
                      upsertTask({ id: task.id, goal_id: e.target.value || null }, false)
                    }
                    className="kz-input w-full px-3 py-2 text-sm"
                  >
                    <option value="">None</option>
                    {goals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Life Module</label>
                <select
                  value={task.module_id ?? ''}
                  onChange={(e) =>
                    upsertTask({ id: task.id, module_id: e.target.value || null }, false)
                  }
                  className="kz-input w-full px-3 py-2 text-sm"
                >
                  <option value="">General Workspace</option>
                  {lifeModules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Subtasks */}
              <div className="pt-2 border-t border-[var(--kz-border)]">
                <label className="text-xs font-semibold text-[var(--kz-text-muted)] block mb-2">
                  Subtasks ({task.subtasks?.filter((s) => s.completed).length || 0}/
                  {task.subtasks?.length || 0})
                </label>
                <div className="space-y-1.5 mb-2.5">
                  {(task.subtasks || []).map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[var(--kz-bg-elevated)]"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSubtask(sub.id)}
                        className="flex items-center gap-2 text-sm text-left flex-1 cursor-pointer"
                      >
                        {sub.completed ? (
                          <CheckSquare className="w-4 h-4 text-[var(--kz-accent)] shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-[var(--kz-text-muted)] shrink-0" />
                        )}
                        <span className={sub.completed ? 'line-through opacity-60' : ''}>
                          {sub.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSubtask(sub.id)}
                        className="text-xs text-[var(--kz-text-muted)] hover:text-rose-400 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                    placeholder="Add a step..."
                    className="kz-input flex-1 px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddSubtask}
                    className="kz-btn-primary px-3 py-1.5 text-sm inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Task Notes</label>
                <textarea
                  rows={3}
                  value={task.notes}
                  placeholder="Scratchpad for this task..."
                  onChange={(e) => upsertTask({ id: task.id, notes: e.target.value }, true)}
                  className="kz-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
