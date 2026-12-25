import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Flag, Plus, Trash2 } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { TaskCheckbox } from '../components/TaskCheckbox';
import { ThemePageHeader } from '../components/ThemePageHeader';
import type { AppOutletContext } from '../components/AppShell';

export function CalendarPage() {
  const { openQuickAdd, openTaskDrawer } = useOutletContext<AppOutletContext>();
  const {
    profile,
    tasks,
    calendarEvents,
    toggleTaskComplete,
    upsertCalendarEvent,
    deleteCalendarEvent,
  } = useWorkspace();

  const [monthCursor, setMonthCursor] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [evTitle, setEvTitle] = useState('');
  const [evStart, setEvStart] = useState('10:00');
  const [evDeadline, setEvDeadline] = useState(false);

  const weekStartsOn = profile?.week_start_day === 'sunday' ? 0 : 1;

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(monthCursor), { weekStartsOn });
    const end = endOfWeek(endOfMonth(monthCursor), { weekStartsOn });
    return eachDayOfInterval({ start, end });
  }, [monthCursor, weekStartsOn]);

  const weekdayHeaders =
    weekStartsOn === 0
      ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const selectedTasks = useMemo(
    () => tasks.filter((t) => t.due_date === selectedDate),
    [tasks, selectedDate]
  );

  const selectedEvents = useMemo(
    () => calendarEvents.filter((e) => e.event_date === selectedDate),
    [calendarEvents, selectedDate]
  );

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    upsertCalendarEvent({
      title: evTitle.trim(),
      event_date: selectedDate,
      start_time: evStart || null,
      is_deadline: evDeadline,
    });
    setEvTitle('');
    setEvDeadline(false);
  };

  return (
    <div className="space-y-6">
      <ThemePageHeader
        title="Illustrated Calendar"
        subtitle="Synchronised monthly schedule of tasks, events, and key deadlines."
        eyebrow="Monthly Chronicle"
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMonthCursor((m) => addMonths(m, -1))}
              className="p-2 rounded-xl border border-[var(--kz-border)] bg-[var(--kz-bg-elevated)] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="kz-font-display text-lg font-semibold min-w-[160px] text-center">
              {format(monthCursor, 'MMMM yyyy')}
            </span>
            <button
              type="button"
              onClick={() => setMonthCursor((m) => addMonths(m, 1))}
              className="p-2 rounded-xl border border-[var(--kz-border)] bg-[var(--kz-bg-elevated)] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 kz-card p-4">
          <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs font-semibold text-[var(--kz-text-muted)]">
            {weekdayHeaders.map((d) => (
              <div key={d} className="py-1.5">
                {d}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={format(monthCursor, 'yyyy-MM')}
              initial={{ opacity: 0.4, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0.4, y: -6 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-7 gap-1.5"
            >
              {calendarDays.map((day) => {
                const dStr = format(day, 'yyyy-MM-dd');
                const inMonth = isSameMonth(day, monthCursor);
                const isSelected = dStr === selectedDate;
                const isToday = isSameDay(day, new Date());
                const dayTasks = tasks.filter((t) => t.due_date === dStr);
                const dayEvents = calendarEvents.filter((e) => e.event_date === dStr);

                return (
                  <button
                    key={dStr}
                    type="button"
                    onClick={() => setSelectedDate(dStr)}
                    className={`min-h-[82px] p-2 rounded-xl border text-left flex flex-col justify-between transition cursor-pointer ${
                      isSelected
                        ? 'border-[var(--kz-accent)] bg-[var(--kz-accent-soft)] ring-1 ring-[var(--kz-accent)]'
                        : 'border-[var(--kz-border)] hover:bg-[var(--kz-surface-hover)]'
                    } ${!inMonth ? 'opacity-40' : ''}`}
                  >
                    <span
                      className={`text-xs font-semibold w-6 h-6 rounded-full flex items-center justify-center ${
                        isToday ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]' : ''
                      }`}
                    >
                      {format(day, 'd')}
                    </span>

                    <div className="space-y-0.5 w-full overflow-hidden">
                      {dayEvents.slice(0, 2).map((e) => (
                        <div
                          key={e.id}
                          className="text-[10px] px-1.5 py-0.5 rounded truncate bg-[var(--kz-accent)]/20 text-[var(--kz-accent)] font-medium"
                        >
                          {e.is_deadline ? '⚑ ' : ''}
                          {e.title}
                        </div>
                      ))}
                      {dayTasks.length > 0 && (
                        <div className="text-[10px] text-[var(--kz-text-muted)]">
                          {dayTasks.filter((t) => t.status === 'completed').length}/{dayTasks.length}{' '}
                          tasks
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Selected Date Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="kz-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[var(--kz-text-muted)] flex items-center gap-1">
                  <CalendarIcon className="w-3.5 h-3.5" /> Selected Date
                </p>
                <h2 className="kz-font-display text-xl font-semibold">
                  {format(parseISO(selectedDate), 'EEE, MMM d, yyyy')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openQuickAdd(selectedDate)}
                className="kz-btn-primary px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Task
              </button>
            </div>

            {/* Quick Event Form */}
            <form onSubmit={handleAddEvent} className="space-y-2 pt-2 border-t border-[var(--kz-border)]">
              <p className="text-xs font-semibold text-[var(--kz-text-muted)]">
                Quick Event or Deadline
              </p>
              <input
                type="text"
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="Event or exam deadline..."
                className="kz-input w-full px-3 py-2 text-xs"
              />
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={evStart}
                  onChange={(e) => setEvStart(e.target.value)}
                  className="kz-input px-2.5 py-1.5 text-xs"
                />
                <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={evDeadline}
                    onChange={(e) => setEvDeadline(e.target.checked)}
                  />
                  <Flag className="w-3 h-3 text-rose-400" /> Deadline
                </label>
                <button
                  type="submit"
                  className="ml-auto kz-btn-primary px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  Save Event
                </button>
              </div>
            </form>

            {/* Events on date */}
            <div className="space-y-2 pt-2 border-t border-[var(--kz-border)]">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--kz-text-muted)]">
                Events ({selectedEvents.length})
              </h3>
              {selectedEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--kz-bg-elevated)] text-xs"
                >
                  <div>
                    <p className="font-semibold">
                      {ev.is_deadline ? '⚑ ' : ''}
                      {ev.title}
                    </p>
                    <p className="text-[var(--kz-text-muted)]">{ev.start_time || 'All day'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCalendarEvent(ev.id)}
                    className="text-[var(--kz-text-muted)] hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Tasks on date */}
            <div className="space-y-2 pt-2 border-t border-[var(--kz-border)]">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--kz-text-muted)]">
                Tasks ({selectedTasks.length})
              </h3>
              {selectedTasks.map((t) => (
                <div
                  key={t.id}
                  onClick={() => openTaskDrawer(t.id)}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl border border-[var(--kz-border)] hover:bg-[var(--kz-surface-hover)] cursor-pointer text-xs"
                >
                  <TaskCheckbox
                    checked={t.status === 'completed'}
                    onToggle={() => toggleTaskComplete(t.id)}
                    size="sm"
                  />
                  <span
                    className={`flex-1 truncate font-medium ${
                      t.status === 'completed' ? 'line-through opacity-60' : ''
                    }`}
                  >
                    {t.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
