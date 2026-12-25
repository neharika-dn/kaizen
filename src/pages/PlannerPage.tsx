import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  addDays,
  addWeeks,
  format,
  parseISO,
  startOfWeek,
} from 'date-fns';
import {
  DndContext,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { ChevronLeft, ChevronRight, Clock, GripVertical, Plus } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { TaskCheckbox } from '../components/TaskCheckbox';
import { DailyGlowCard } from '../components/DailyGlowCard';
import { ThemePageHeader } from '../components/ThemePageHeader';
import type { AppOutletContext } from '../components/AppShell';
import type { Task } from '../types/kaizen';

function DraggableWeekTask({
  task,
  onOpen,
  onToggle,
}: {
  task: Task;
  onOpen: () => void;
  onToggle: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: 40 }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onOpen}
      className={`p-2.5 rounded-xl border border-[var(--kz-border)] bg-[var(--kz-surface-solid)] text-xs space-y-1 cursor-pointer transition ${
        isDragging ? 'opacity-80 shadow-xl ring-2 ring-[var(--kz-accent)]' : 'hover:bg-[var(--kz-surface-hover)]'
      }`}
    >
      <div className="flex items-start gap-1.5">
        <button
          type="button"
          {...listeners}
          {...attributes}
          onClick={(e) => e.stopPropagation()}
          className="text-[var(--kz-text-muted)] cursor-grab active:cursor-grabbing mt-0.5"
          aria-label="Drag to reschedule"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </button>
        <TaskCheckbox checked={task.status === 'completed'} onToggle={onToggle} size="sm" />
        <span
          className={`flex-1 font-medium leading-snug ${
            task.status === 'completed' ? 'line-through opacity-55' : ''
          }`}
        >
          {task.title}
        </span>
      </div>
      {(task.start_time || task.estimated_minutes) && (
        <div className="flex items-center justify-between text-[10px] text-[var(--kz-text-muted)] pl-5">
          <span>{task.start_time ? `${task.start_time}${task.end_time ? `–${task.end_time}` : ''}` : 'Anytime'}</span>
          <span>{task.estimated_minutes}m</span>
        </div>
      )}
    </div>
  );
}

function DayDropColumn({
  dateStr,
  label,
  dayNumber,
  isToday,
  tasks,
  onAdd,
  onOpenTask,
  onToggleTask,
}: {
  dateStr: string;
  label: string;
  dayNumber: string;
  isToday: boolean;
  tasks: Task[];
  onAdd: () => void;
  onOpenTask: (id: string) => void;
  onToggleTask: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: dateStr });
  const totalMins = tasks.reduce((s, t) => s + (t.estimated_minutes || 30), 0);

  return (
    <div
      ref={setNodeRef}
      className={`kz-card p-3 flex flex-col min-h-[340px] transition ${
        isOver ? 'ring-2 ring-[var(--kz-accent)] bg-[var(--kz-accent-soft)]' : ''
      }`}
    >
      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[var(--kz-border)]">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-[var(--kz-text-muted)]">
            {label}
          </span>
          <div
            className={`text-base font-bold ${
              isToday ? 'text-[var(--kz-accent)]' : ''
            }`}
          >
            {dayNumber}
          </div>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="p-1.5 rounded-lg hover:bg-[var(--kz-surface-hover)] text-[var(--kz-text-muted)] cursor-pointer"
          title="Add task to this day"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 space-y-2">
        {tasks.map((t) => (
          <DraggableWeekTask
            key={t.id}
            task={t}
            onOpen={() => onOpenTask(t.id)}
            onToggle={() => onToggleTask(t.id)}
          />
        ))}
      </div>

      <div className="pt-2 mt-2 border-t border-[var(--kz-border)] text-[10px] text-[var(--kz-text-muted)] flex justify-between">
        <span>{tasks.length} tasks</span>
        <span>{Math.round((totalMins / 60) * 10) / 10}h</span>
      </div>
    </div>
  );
}

export function PlannerPage() {
  const { openQuickAdd, openTaskDrawer } = useOutletContext<AppOutletContext>();
  const { profile, tasks, upsertTask, toggleTaskComplete } = useWorkspace();
  const [view, setView] = useState<'daily' | 'weekly'>('daily');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [weekAnchor, setWeekAnchor] = useState(new Date());
  const [inlineTitle, setInlineTitle] = useState('');
  const [inlineStart, setInlineStart] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const dayTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.due_date === selectedDate)
        .sort((a, b) => (a.start_time || '99:99').localeCompare(b.start_time || '99:99')),
    [tasks, selectedDate]
  );

  const weekStart = startOfWeek(weekAnchor, {
    weekStartsOn: profile?.week_start_day === 'sunday' ? 0 : 1,
  });
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const handleInlineAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlineTitle.trim()) return;
    upsertTask({
      title: inlineTitle.trim(),
      due_date: selectedDate,
      start_time: inlineStart || null,
    });
    setInlineTitle('');
    setInlineStart('');
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const taskId = String(active.id);
    const targetDate = String(over.id);
    const task = tasks.find((t) => t.id === taskId);
    if (task && task.due_date !== targetDate) {
      upsertTask({ id: task.id, due_date: targetDate }, false);
    }
  };

  return (
    <div className="space-y-6">
      <ThemePageHeader
        title="My Planner"
        subtitle="Plan your day with time blocks or drag tasks across your week."
        eyebrow="Daily & Weekly Atelier"
        rightSlot={
          <div className="p-1 rounded-xl border border-[var(--kz-border)] bg-[var(--kz-bg-elevated)] inline-flex">
            <button
              type="button"
              onClick={() => setView('daily')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                view === 'daily'
                  ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                  : 'text-[var(--kz-text-muted)]'
              }`}
            >
              Daily Planner
            </button>
            <button
              type="button"
              onClick={() => setView('weekly')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                view === 'weekly'
                  ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                  : 'text-[var(--kz-text-muted)]'
              }`}
            >
              Weekly Planner
            </button>
          </div>
        }
      />

      {view === 'daily' ? (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <div className="kz-card p-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setSelectedDate(format(addDays(parseISO(selectedDate), -1), 'yyyy-MM-dd'))
                }
                className="p-2 rounded-lg hover:bg-[var(--kz-surface-hover)] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="text-center">
                <h2 className="kz-font-display text-xl font-semibold">
                  {format(parseISO(selectedDate), 'EEEE, MMM d')}
                </h2>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="text-xs text-[var(--kz-text-muted)] bg-transparent text-center cursor-pointer"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  setSelectedDate(format(addDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))
                }
                className="p-2 rounded-lg hover:bg-[var(--kz-surface-hover)] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleInlineAdd} className="kz-card p-3 flex flex-wrap gap-2">
              <input
                type="text"
                value={inlineTitle}
                onChange={(e) => setInlineTitle(e.target.value)}
                placeholder={`Add a task for ${format(parseISO(selectedDate), 'MMM d')}...`}
                className="kz-input flex-1 min-w-[200px] px-3.5 py-2 text-sm"
              />
              <input
                type="time"
                value={inlineStart}
                onChange={(e) => setInlineStart(e.target.value)}
                className="kz-input px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="kz-btn-primary px-4 py-2 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </form>

            <div className="space-y-2.5">
              {dayTasks.length === 0 ? (
                <div className="kz-card p-8 text-center text-sm text-[var(--kz-text-muted)]">
                  No tasks scheduled for this day yet. Add one above or drag tasks in Weekly view.
                </div>
              ) : (
                dayTasks.map((t) => (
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
                      <p
                        className={`text-sm font-semibold ${
                          t.status === 'completed' ? 'line-through opacity-55' : ''
                        }`}
                      >
                        {t.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--kz-text-muted)] mt-0.5">
                        {t.start_time && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {t.start_time}
                            {t.end_time ? ` – ${t.end_time}` : ''}
                          </span>
                        )}
                        <span>{t.category}</span>
                        <span>· {t.estimated_minutes}m</span>
                        {t.subtasks?.length > 0 && (
                          <span>
                            · {t.subtasks.filter((s) => s.completed).length}/{t.subtasks.length}{' '}
                            subtasks
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize bg-[var(--kz-accent-soft)] text-[var(--kz-accent)]">
                      {t.priority}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <DailyGlowCard
              todayTasks={dayTasks}
              dailyTarget={profile?.daily_task_target ?? 5}
              compact
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="kz-card p-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setWeekAnchor((d) => addWeeks(d, -1))}
              className="p-2 rounded-lg hover:bg-[var(--kz-surface-hover)] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="text-center">
              <h2 className="kz-font-display text-lg font-semibold">
                Week of {format(weekStart, 'MMM d')} – {format(addDays(weekStart, 6), 'MMM d, yyyy')}
              </h2>
              <p className="text-xs text-[var(--kz-text-muted)]">
                Drag any task card across days to reschedule automatically
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWeekAnchor((d) => addWeeks(d, 1))}
              className="p-2 rounded-lg hover:bg-[var(--kz-surface-hover)] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
              {weekDays.map((day) => {
                const dStr = format(day, 'yyyy-MM-dd');
                const dayList = tasks
                  .filter((t) => t.due_date === dStr)
                  .sort((a, b) => (a.start_time || '99:99').localeCompare(b.start_time || '99:99'));
                return (
                  <DayDropColumn
                    key={dStr}
                    dateStr={dStr}
                    label={format(day, 'EEE')}
                    dayNumber={format(day, 'MMM d')}
                    isToday={dStr === todayStr}
                    tasks={dayList}
                    onAdd={() => openQuickAdd(dStr)}
                    onOpenTask={openTaskDrawer}
                    onToggleTask={toggleTaskComplete}
                  />
                );
              })}
            </div>
          </DndContext>
        </div>
      )}
    </div>
  );
}
