import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Coffee, Pause, Play, RotateCcw, Sparkles, Timer } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { THEMES } from '../themes/themes';
import { playChime } from '../lib/sound';
import { ThemePageHeader } from '../components/ThemePageHeader';
import { CardOrnament } from '../components/ThemeOrnaments';

export function FocusModePage() {
  const { activeTheme, profile, tasks, focusSessions, recordFocusSession } = useWorkspace();
  const themeDef = THEMES[activeTheme];

  const [durationMins, setDurationMins] = useState(25);
  const [breakMins, setBreakMins] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<'focus' | 'break'>('focus');
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [ambience, setAmbience] = useState(themeDef.ambiences[0]?.id || 'ambient');
  const [justCompleted, setJustCompleted] = useState(false);

  const startedAtRef = useRef<string | null>(null);

  const pendingTasks = useMemo(
    () => tasks.filter((t) => t.status === 'pending'),
    [tasks]
  );

  const selectedTask = pendingTasks.find((t) => t.id === selectedTaskId);

  useEffect(() => {
    setAmbience(themeDef.ambiences[0]?.id || 'ambient');
  }, [themeDef]);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setRunning(false);

          if (phase === 'focus') {
            recordFocusSession({
              task_id: selectedTask?.id ?? null,
              task_title: selectedTask?.title ?? 'Deep Focus Session',
              duration_minutes: durationMins,
              completed_minutes: durationMins,
              ambience,
              completed: true,
              started_at: startedAtRef.current || new Date().toISOString(),
              ended_at: new Date().toISOString(),
            });
            playChime(Boolean(profile?.sound_enabled), 'focus');
            setJustCompleted(true);
            setPhase('break');
            return breakMins * 60;
          } else {
            playChime(Boolean(profile?.sound_enabled), 'complete');
            setPhase('focus');
            return durationMins * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [
    running,
    phase,
    durationMins,
    breakMins,
    selectedTask,
    ambience,
    profile?.sound_enabled,
    recordFocusSession,
  ]);

  const startOrPause = () => {
    setJustCompleted(false);
    if (!running && !startedAtRef.current) {
      startedAtRef.current = new Date().toISOString();
    }
    setRunning((r) => !r);
  };

  const resetTimer = (mins = durationMins) => {
    setRunning(false);
    setPhase('focus');
    setSecondsLeft(mins * 60);
    startedAtRef.current = null;
    setJustCompleted(false);
  };

  const completeEarly = () => {
    const elapsedMins = Math.max(
      1,
      Math.round((durationMins * 60 - secondsLeft) / 60)
    );
    recordFocusSession({
      task_id: selectedTask?.id ?? null,
      task_title: selectedTask?.title ?? 'Focus Session',
      duration_minutes: durationMins,
      completed_minutes: elapsedMins,
      ambience,
      completed: true,
      started_at: startedAtRef.current || new Date().toISOString(),
      ended_at: new Date().toISOString(),
    });
    playChime(Boolean(profile?.sound_enabled), 'focus');
    setJustCompleted(true);
    resetTimer(durationMins);
  };

  const totalSeconds = (phase === 'focus' ? durationMins : breakMins) * 60;
  const pct = Math.min(100, Math.max(0, ((totalSeconds - secondsLeft) / totalSeconds) * 100));
  const minsDisp = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsDisp = String(secondsLeft % 60).padStart(2, '0');

  const totalFocusMinutes = focusSessions.reduce(
    (sum, s) => sum + (s.completed_minutes || 0),
    0
  );

  return (
    <div className="space-y-6">
      <ThemePageHeader
        title="Focus Sanctuary"
        subtitle={`Distraction-free deep work tailored to your ${themeDef.name} sanctuary.`}
        eyebrow="Deep Focus Ritual"
      />

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Main Focus Sanctuary */}
        <div className="lg:col-span-8 kz-card p-8 flex flex-col items-center text-center space-y-6 relative overflow-hidden">
          <CardOrnament
            theme={activeTheme}
            disabled={profile?.decorative_effects_enabled === false}
          />
          <div className="flex flex-wrap items-center justify-center gap-2">
            {themeDef.ambiences.map((amb) => (
              <button
                key={amb.id}
                type="button"
                onClick={() => setAmbience(amb.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                  ambience === amb.id
                    ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                    : 'border border-[var(--kz-border)] text-[var(--kz-text-muted)]'
                }`}
              >
                {amb.name}
              </button>
            ))}
          </div>

          <p className="text-xs text-[var(--kz-text-muted)]">
            {themeDef.ambiences.find((a) => a.id === ambience)?.description}
          </p>

          {/* Timer Ring */}
          <div className="relative w-60 h-60 flex items-center justify-center">
            <svg width="240" height="240" className="-rotate-90">
              <circle
                cx="120"
                cy="120"
                r="104"
                fill="none"
                stroke="var(--kz-accent-soft)"
                strokeWidth="10"
              />
              <motion.circle
                cx="120"
                cy="120"
                r="104"
                fill="none"
                stroke="var(--kz-accent)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 104}
                animate={{
                  strokeDashoffset: 2 * Math.PI * 104 * (1 - pct / 100),
                }}
                transition={{ duration: 0.4 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs uppercase tracking-widest text-[var(--kz-accent)] font-semibold mb-1 inline-flex items-center gap-1">
                {phase === 'break' ? <Coffee className="w-3.5 h-3.5" /> : <Timer className="w-3.5 h-3.5" />}
                {phase === 'break' ? 'Break Time' : 'Deep Focus'}
              </span>
              <span className="kz-font-display text-5xl font-bold tabular-nums">
                {minsDisp}:{secsDisp}
              </span>
              {selectedTask && (
                <span className="text-xs text-[var(--kz-text-muted)] mt-2 max-w-[165px] truncate">
                  {selectedTask.title}
                </span>
              )}
            </div>
          </div>

          {justCompleted && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--kz-accent-soft)] text-[var(--kz-accent)] text-xs font-semibold"
            >
              <Sparkles className="w-4 h-4" />
              Session saved! Take a mindful {breakMins}-minute break.
            </motion.div>
          )}

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={startOrPause}
              className="kz-btn-primary px-7 py-3 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pause' : 'Start Focus'}
            </button>
            <button
              type="button"
              onClick={() => resetTimer()}
              className="px-4 py-3 rounded-xl border border-[var(--kz-border)] text-sm inline-flex items-center gap-1.5 hover:bg-[var(--kz-surface-hover)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
            {startedAtRef.current && (
              <button
                type="button"
                onClick={completeEarly}
                className="px-4 py-3 rounded-xl border border-[var(--kz-border)] text-sm inline-flex items-center gap-1.5 hover:bg-[var(--kz-surface-hover)] cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-[var(--kz-success)]" /> Log Session
              </button>
            )}
          </div>

          {/* Preset Durations */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 border-t border-[var(--kz-border)] w-full">
            {[15, 25, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setDurationMins(m);
                  resetTimer(m);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  durationMins === m
                    ? 'bg-[var(--kz-accent-soft)] text-[var(--kz-accent)] font-semibold'
                    : 'border border-[var(--kz-border)]'
                }`}
              >
                {m} min
              </button>
            ))}
            <div className="flex items-center gap-1.5 text-xs ml-2">
              <span className="text-[var(--kz-text-muted)]">Custom:</span>
              <input
                type="number"
                min={1}
                max={180}
                value={durationMins}
                onChange={(e) => {
                  const v = Math.max(1, Number(e.target.value) || 25);
                  setDurationMins(v);
                  resetTimer(v);
                }}
                className="kz-input w-16 px-2 py-1 text-xs"
              />
            </div>
            <div className="flex items-center gap-1.5 text-xs ml-2">
              <span className="text-[var(--kz-text-muted)]">Break:</span>
              <input
                type="number"
                min={1}
                max={30}
                value={breakMins}
                onChange={(e) => setBreakMins(Math.max(1, Number(e.target.value) || 5))}
                className="kz-input w-14 px-2 py-1 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Task Selection & Focus History */}
        <div className="lg:col-span-4 space-y-4">
          <div className="kz-card p-5 space-y-3">
            <h2 className="kz-font-display text-lg font-semibold">Focus Task</h2>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="kz-input w-full px-3 py-2 text-sm"
            >
              <option value="">Open Deep Focus (no specific task)</option>
              {pendingTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="kz-card p-5 space-y-3">
            <h2 className="kz-font-display text-lg font-semibold">Focus Totals</h2>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-xl bg-[var(--kz-bg-elevated)]">
                <div className="kz-font-display text-2xl font-bold">{focusSessions.length}</div>
                <div className="text-[11px] text-[var(--kz-text-muted)]">Sessions</div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--kz-bg-elevated)]">
                <div className="kz-font-display text-2xl font-bold">{totalFocusMinutes}m</div>
                <div className="text-[11px] text-[var(--kz-text-muted)]">Total Focus</div>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              {focusSessions.slice(0, 5).map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[var(--kz-bg-elevated)]"
                >
                  <span className="truncate pr-2 font-medium">{s.task_title}</span>
                  <span className="text-[var(--kz-text-muted)] shrink-0">
                    {s.completed_minutes}m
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
