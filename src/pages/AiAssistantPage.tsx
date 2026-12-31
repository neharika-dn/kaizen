import { useEffect, useMemo, useState } from 'react';
import { addDays, format } from 'date-fns';
import {
  AlertTriangle,
  Bot,
  CalendarPlus,
  Check,
  CheckCheck,
  Clock,
  KeyRound,
  Sparkles,
  Sunrise,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { ThemePageHeader } from '../components/ThemePageHeader';
import type { AiPlanResponse, AiSuggestedChange } from '../types/ai';
import type { TaskPriority } from '../types/kaizen';

export function AiAssistantPage() {
  const { profile, tasks, calendarEvents, habits, upsertTask } = useWorkspace();

  const [tab, setTab] = useState<'blueprint' | 'assistant'>('blueprint');
  const [aiStatus, setAiStatus] = useState<{
    checked: boolean;
    configured: boolean;
    provider: string | null;
  }>({ checked: false, configured: false, provider: null });

  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<'assistant' | 'weekly-plan' | 'breakdown'>('assistant');
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastRequest, setLastRequest] = useState<{
    reqMode: 'tomorrow-blueprint' | 'assistant' | 'weekly-plan' | 'breakdown';
    customPrompt?: string;
  } | null>(null);
  const [planResult, setPlanResult] = useState<AiPlanResponse | null>(null);
  const [editableSuggestions, setEditableSuggestions] = useState<
    Array<AiSuggestedChange & { selected: boolean }>
  >([]);
  const [appliedMessage, setAppliedMessage] = useState<string | null>(null);

  const tomorrowStr = format(addDays(new Date(), 1), 'yyyy-MM-dd');

  const tomorrowExistingTasks = useMemo(
    () => tasks.filter((t) => t.due_date === tomorrowStr),
    [tasks, tomorrowStr]
  );
  const tomorrowEvents = useMemo(
    () => calendarEvents.filter((e) => e.event_date === tomorrowStr),
    [calendarEvents, tomorrowStr]
  );
  const unfinishedTasks = useMemo(
    () => tasks.filter((t) => t.status === 'pending'),
    [tasks]
  );

  useEffect(() => {
    fetch('/api/ai/plan')
      .then((r) => r.json())
      .then((data: { configured: boolean; provider: string | null }) => {
        setAiStatus({ checked: true, configured: data.configured, provider: data.provider });
      })
      .catch(() => {
        setAiStatus({ checked: true, configured: false, provider: null });
      });
  }, []);

  const requestAiPlan = async (
    reqMode: 'tomorrow-blueprint' | 'assistant' | 'weekly-plan' | 'breakdown',
    customPrompt?: string
  ) => {
    setLastRequest({ reqMode, customPrompt });
    setLoadingPlan(true);
    setErrorMsg(null);
    setAppliedMessage(null);
    try {
      const res = await fetch('/api/ai/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: reqMode,
          targetDate: tomorrowStr,
          prompt: customPrompt,
          context: {
            displayName: profile?.display_name,
            dailyTaskTarget: profile?.daily_task_target ?? 5,
            weekStartDay: profile?.week_start_day ?? 'monday',
            tasks: tasks.slice(0, 60).map((t) => ({
              id: t.id,
              title: t.title,
              due_date: t.due_date,
              start_time: t.start_time,
              end_time: t.end_time,
              estimated_minutes: t.estimated_minutes,
              priority: t.priority,
              status: t.status,
              category: t.category,
            })),
            events: calendarEvents.slice(0, 40).map((e) => ({
              id: e.id,
              title: e.title,
              event_date: e.event_date,
              start_time: e.start_time,
              end_time: e.end_time,
              is_deadline: e.is_deadline,
            })),
            habits: habits.map((h) => ({
              title: h.title,
              target_per_week: h.target_per_week,
            })),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'AI request failed');
      }
      const typed = json as AiPlanResponse;
      setPlanResult(typed);
      setEditableSuggestions(
        (typed.suggestions || []).map((s) => ({ ...s, selected: true }))
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach AI service.');
    } finally {
      setLoadingPlan(false);
    }
  };

  const updateSuggestion = (id: string, patch: Partial<AiSuggestedChange & { selected: boolean }>) => {
    setEditableSuggestions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  };

  const removeSuggestion = (id: string) => {
    setEditableSuggestions((prev) => prev.filter((s) => s.id !== id));
  };

  const applyApproved = (onlySelected: boolean) => {
    const chosen = onlySelected
      ? editableSuggestions.filter((s) => s.selected)
      : editableSuggestions;

    if (chosen.length === 0) return;

    chosen.forEach((s) => {
      if (s.action === 'break_down' && s.taskId) {
        const existing = tasks.find((t) => t.id === s.taskId);
        const newSubtasks = (s.subtasks || []).map((title) => ({
          id: crypto.randomUUID(),
          title,
          completed: false,
        }));
        if (existing) {
          upsertTask(
            {
              id: existing.id,
              subtasks: [...(existing.subtasks || []), ...newSubtasks],
            },
            false
          );
        }
      } else if (s.taskId && (s.action === 'reschedule' || s.action === 'postpone' || s.action === 'prioritize')) {
        upsertTask(
          {
            id: s.taskId,
            title: s.title,
            due_date: s.suggestedDate ?? tomorrowStr,
            start_time: s.suggestedStartTime ?? null,
            end_time: s.suggestedEndTime ?? null,
            estimated_minutes: s.estimatedMinutes ?? 30,
            priority: (s.priority as TaskPriority) ?? 'medium',
          },
          false
        );
      } else {
        upsertTask(
          {
            title: s.title,
            due_date: s.suggestedDate ?? tomorrowStr,
            start_time: s.suggestedStartTime ?? null,
            end_time: s.suggestedEndTime ?? null,
            estimated_minutes: s.estimatedMinutes ?? 30,
            priority: (s.priority as TaskPriority) ?? 'medium',
            subtasks: (s.subtasks || []).map((st) => ({
              id: crypto.randomUUID(),
              title: st,
              completed: false,
            })),
          },
          false
        );
      }
    });

    setAppliedMessage(`Applied ${chosen.length} approved suggestion(s) to your planner!`);
    setEditableSuggestions((prev) => (onlySelected ? prev.filter((s) => !s.selected) : []));
  };

  return (
    <div className="space-y-6">
      <ThemePageHeader
        title="AI Planning & Tomorrow's Blueprint"
        subtitle="Intelligent schedule balancing that always waits for your review and approval."
        eyebrow="AI Conservatory"
        rightSlot={
          <div className="p-1 rounded-xl border border-[var(--kz-border)] bg-[var(--kz-bg-elevated)] inline-flex">
            <button
              type="button"
              onClick={() => setTab('blueprint')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                tab === 'blueprint'
                  ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                  : 'text-[var(--kz-text-muted)]'
              }`}
            >
              <Sunrise className="w-3.5 h-3.5" /> Tomorrow&apos;s Blueprint
            </button>
            <button
              type="button"
              onClick={() => setTab('assistant')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                tab === 'assistant'
                  ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                  : 'text-[var(--kz-text-muted)]'
              }`}
            >
              <Bot className="w-3.5 h-3.5" /> Planning Assistant
            </button>
          </div>
        }
      />

      {/* Honest Server API Configuration Check */}
      {aiStatus.checked && !aiStatus.configured && (
        <div className="kz-card p-5 border-amber-500/40 bg-amber-500/10 space-y-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-sm text-amber-400">
            <KeyRound className="w-4 h-4" />
            AI Provider Credentials Required on Server
          </div>
          <p className="text-[var(--kz-text-muted)] leading-relaxed">
            KaiZen routes AI requests strictly through its backend endpoint (
            <code className="font-mono">/api/ai/plan</code>) so secret keys are never exposed in
            browser code. Add <code className="font-mono">GEMINI_API_KEY</code> or{' '}
            <code className="font-mono">OPENAI_API_KEY</code> to your server{' '}
            <code className="font-mono">.env</code> (or Vercel project Environment Variables) and
            restart to enable live AI planning.
          </p>
        </div>
      )}

      {tab === 'blueprint' ? (
        <div className="space-y-5">
          <div className="kz-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--kz-accent)]">
                <Sunrise className="w-4 h-4" /> Evening Planning Ritual · {tomorrowStr}
              </span>
              <h2 className="kz-font-display text-2xl font-semibold">
                Craft a realistic plan for tomorrow
              </h2>
              <p className="text-xs text-[var(--kz-text-muted)]">
                Analyses {unfinishedTasks.length} pending tasks, {tomorrowExistingTasks.length}{' '}
                tasks already on tomorrow, and {tomorrowEvents.length} scheduled events.
              </p>
            </div>
            <button
              type="button"
              disabled={loadingPlan || !aiStatus.configured}
              onClick={() => requestAiPlan('tomorrow-blueprint')}
              className="kz-btn-primary px-5 py-3 text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              {loadingPlan ? 'Analysing schedule...' : "Generate Tomorrow's Blueprint"}
            </button>
          </div>
        </div>
      ) : (
        <div className="kz-card p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'assistant', label: 'Smart Schedule Advice' },
                { id: 'weekly-plan', label: 'Distribute Weekly Workload' },
                { id: 'breakdown', label: 'Break Down Large Task' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  mode === m.id
                    ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                    : 'border border-[var(--kz-border)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                mode === 'breakdown'
                  ? 'Describe a large task to break into small steps...'
                  : 'Ask KaiZen AI how to organise your week, deadlines, or study blocks...'
              }
              className="kz-input flex-1 px-3.5 py-2.5 text-sm"
            />
            <button
              type="button"
              disabled={loadingPlan || !aiStatus.configured}
              onClick={() => requestAiPlan(mode, prompt)}
              className="kz-btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Wand2 className="w-4 h-4" />
              {loadingPlan ? 'Thinking...' : 'Ask KaiZen AI'}
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="kz-card p-4 border-rose-500/40 text-xs text-rose-500 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          {lastRequest && (
            <button
              type="button"
              disabled={loadingPlan}
              onClick={() => requestAiPlan(lastRequest.reqMode, lastRequest.customPrompt)}
              className="px-3 py-1.5 rounded-lg border border-rose-400/50 hover:bg-rose-500/10 font-semibold cursor-pointer disabled:opacity-50"
            >
              Try Again
            </button>
          )}
        </div>
      )}

      {appliedMessage && (
        <div className="kz-card p-4 border-emerald-500/40 text-xs text-emerald-400 flex items-center gap-2">
          <CheckCheck className="w-4 h-4 shrink-0" />
          {appliedMessage}
        </div>
      )}

      {/* AI Plan Review & Approval Workspace */}
      {planResult && (
        <div className="space-y-4">
          <div className="kz-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--kz-accent)]">
                Workload Assessment · {planResult.workloadAssessment?.status || 'balanced'} (
                {planResult.workloadAssessment?.totalMinutesPlanned || 0} mins)
              </span>
              <span className="text-[11px] text-[var(--kz-text-muted)]">
                Provider: {planResult.provider}
              </span>
            </div>
            <p className="text-sm leading-relaxed">{planResult.summary}</p>

            {planResult.workloadAssessment?.conflicts?.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-1">
                <p className="font-semibold text-amber-400">Conflicts &amp; Overload Alerts:</p>
                {planResult.workloadAssessment.conflicts.map((c, idx) => (
                  <p key={idx}>• {c}</p>
                ))}
              </div>
            )}
          </div>

          {editableSuggestions.length > 0 && (
            <div className="kz-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="kz-font-display text-xl font-semibold">
                    Review Suggested Changes ({editableSuggestions.length})
                  </h3>
                  <p className="text-xs text-[var(--kz-text-muted)]">
                    Edit any time, date or priority below. Nothing changes until you approve.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => applyApproved(true)}
                    className="px-4 py-2 rounded-xl border border-[var(--kz-border)] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Apply Selected
                  </button>
                  <button
                    type="button"
                    onClick={() => applyApproved(false)}
                    className="kz-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" /> Approve Entire Plan
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {editableSuggestions.map((s) => (
                  <div
                    key={s.id}
                    className={`p-4 rounded-xl border transition space-y-2.5 ${
                      s.selected
                        ? 'border-[var(--kz-accent)] bg-[var(--kz-bg-elevated)]'
                        : 'border-[var(--kz-border)] opacity-60'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={s.selected}
                        onChange={(e) =>
                          updateSuggestion(s.id, { selected: e.target.checked })
                        }
                        className="mt-1 cursor-pointer"
                      />
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--kz-accent-soft)] text-[var(--kz-accent)] font-semibold">
                            {s.action.replace('_', ' ')}
                          </span>
                          <input
                            type="text"
                            value={s.title}
                            onChange={(e) => updateSuggestion(s.id, { title: e.target.value })}
                            className="kz-input flex-1 min-w-[200px] px-2.5 py-1 text-sm font-medium"
                          />
                        </div>
                        <p className="text-xs text-[var(--kz-text-muted)]">{s.reason}</p>

                        <div className="flex flex-wrap gap-2 items-center text-xs">
                          <input
                            type="date"
                            value={s.suggestedDate || tomorrowStr}
                            onChange={(e) =>
                              updateSuggestion(s.id, { suggestedDate: e.target.value })
                            }
                            className="kz-input px-2.5 py-1 text-xs"
                          />
                          <span className="inline-flex items-center gap-1 text-[var(--kz-text-muted)]">
                            <Clock className="w-3 h-3" />
                            <input
                              type="time"
                              value={s.suggestedStartTime || ''}
                              onChange={(e) =>
                                updateSuggestion(s.id, { suggestedStartTime: e.target.value })
                              }
                              className="kz-input px-2 py-1 text-xs"
                            />
                            –
                            <input
                              type="time"
                              value={s.suggestedEndTime || ''}
                              onChange={(e) =>
                                updateSuggestion(s.id, { suggestedEndTime: e.target.value })
                              }
                              className="kz-input px-2 py-1 text-xs"
                            />
                          </span>
                          <select
                            value={s.priority || 'medium'}
                            onChange={(e) =>
                              updateSuggestion(s.id, {
                                priority: e.target.value as TaskPriority,
                              })
                            }
                            className="kz-input px-2 py-1 text-xs"
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="urgent">Urgent</option>
                          </select>
                        </div>

                        {s.subtasks && s.subtasks.length > 0 && (
                          <div className="pl-2 border-l-2 border-[var(--kz-accent)] space-y-1 text-xs text-[var(--kz-text-muted)]">
                            {s.subtasks.map((st, idx) => (
                              <div key={idx}>• {st}</div>
                            ))}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSuggestion(s.id)}
                        className="p-1 text-[var(--kz-text-muted)] hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
