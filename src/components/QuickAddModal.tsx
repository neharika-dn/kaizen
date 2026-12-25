import { useState } from 'react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { DEFAULT_CATEGORIES } from '../data/defaults';
import type { TaskPriority } from '../types/kaizen';

interface QuickAddModalProps {
  open: boolean;
  defaultDate?: string;
  onClose: () => void;
}

export function QuickAddModal({ open, defaultDate, onClose }: QuickAddModalProps) {
  const { upsertTask } = useWorkspace();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate || format(new Date(), 'yyyy-MM-dd'));
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState('Personal');
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    upsertTask({
      title: title.trim(),
      due_date: date || null,
      start_time: startTime || null,
      end_time: endTime || null,
      priority,
      category,
      estimated_minutes: estimatedMinutes,
    });
    setTitle('');
    setStartTime('');
    setEndTime('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            className="kz-card w-full max-w-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="kz-font-display text-xl font-semibold">Quick Add Task</h3>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-[var(--kz-surface-hover)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <input
                type="text"
                autoFocus
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What do you want to accomplish?"
                className="kz-input w-full px-3.5 py-2.5 text-sm"
              />

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[11px] text-[var(--kz-text-muted)] block mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="kz-input w-full px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[var(--kz-text-muted)] block mb-1">Start</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="kz-input w-full px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[var(--kz-text-muted)] block mb-1">End</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="kz-input w-full px-2.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[11px] text-[var(--kz-text-muted)] block mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="kz-input w-full px-2.5 py-2 text-xs"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-[var(--kz-text-muted)] block mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="kz-input w-full px-2.5 py-2 text-xs"
                  >
                    {DEFAULT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-[var(--kz-text-muted)] block mb-1">Minutes</label>
                  <input
                    type="number"
                    min={5}
                    max={480}
                    value={estimatedMinutes}
                    onChange={(e) => setEstimatedMinutes(Number(e.target.value) || 30)}
                    className="kz-input w-full px-2.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-[var(--kz-border)] text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="kz-btn-primary px-4 py-2 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Task
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
