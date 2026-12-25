import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { format } from 'date-fns';
import { getSupabaseClient } from '../lib/supabase';
import {
  flushOutbox,
  loadLocalCache,
  loadOutbox,
  mergeMutationIntoOutbox,
  saveLocalCache,
  saveOutbox,
  type QueuedMutation,
} from '../lib/syncEngine';
import { playChime } from '../lib/sound';
import {
  ACHIEVEMENT_CATALOG,
  buildDefaultModules,
  buildDefaultProfile,
  getStoredPreviewTheme,
} from '../data/defaults';
import { pickMotivationalMessage } from '../themes/themes';
import { useAuth } from './AuthContext';
import type {
  Achievement,
  CalendarEvent,
  FinanceRecord,
  FocusSession,
  Goal,
  Habit,
  HabitLog,
  LifeModule,
  ModuleItem,
  Note,
  Profile,
  SyncConflict,
  SyncStatus,
  Task,
  ThemeId,
  VisionBoard,
  VisionItem,
} from '../types/kaizen';

export interface CelebrationBanner {
  id: string;
  message: string;
  kind: 'task' | 'milestone' | 'achievement';
  badgeTitle?: string;
}

interface CachedWorkspace {
  profile: Profile | null;
  tasks: Task[];
  calendarEvents: CalendarEvent[];
  habits: Habit[];
  habitLogs: HabitLog[];
  lifeModules: LifeModule[];
  moduleItems: ModuleItem[];
  financeRecords: FinanceRecord[];
  goals: Goal[];
  visionBoards: VisionBoard[];
  visionItems: VisionItem[];
  notes: Note[];
  focusSessions: FocusSession[];
  achievements: Achievement[];
}

interface WorkspaceContextValue extends CachedWorkspace {
  loading: boolean;
  isOnline: boolean;
  syncStatus: SyncStatus;
  pendingCount: number;
  lastError: string | null;
  lastSyncedToast: string | null;
  conflicts: SyncConflict[];
  celebration: CelebrationBanner | null;
  dismissCelebration: () => void;
  activeTheme: ThemeId;
  previewTheme: ThemeId;
  setPreviewTheme: (theme: ThemeId) => void;
  applyTheme: (theme: ThemeId) => void;
  restorePreviousTheme: () => void;
  retrySync: () => Promise<void>;
  resolveConflict: (conflictId: string, choice: 'local' | 'remote') => Promise<void>;
  updateProfile: (patch: Partial<Profile>, debounce?: boolean) => void;
  upsertTask: (task: Partial<Task> & { id?: string; title?: string }, debounce?: boolean) => Task;
  toggleTaskComplete: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  upsertCalendarEvent: (ev: Partial<CalendarEvent> & { id?: string }, debounce?: boolean) => CalendarEvent;
  deleteCalendarEvent: (id: string) => void;
  upsertHabit: (habit: Partial<Habit> & { id?: string }, debounce?: boolean) => Habit;
  deleteHabit: (id: string) => void;
  toggleHabitLog: (habitId: string, dateStr: string) => void;
  upsertModule: (mod: Partial<LifeModule> & { id?: string }, debounce?: boolean) => LifeModule;
  deleteModule: (id: string) => void;
  upsertModuleItem: (item: Partial<ModuleItem> & { id?: string; module_id: string }, debounce?: boolean) => ModuleItem;
  deleteModuleItem: (id: string) => void;
  upsertFinanceRecord: (rec: Partial<FinanceRecord> & { id?: string }, debounce?: boolean) => FinanceRecord;
  deleteFinanceRecord: (id: string) => void;
  upsertGoal: (goal: Partial<Goal> & { id?: string }, debounce?: boolean) => Goal;
  deleteGoal: (id: string) => void;
  upsertVisionBoard: (board: Partial<VisionBoard> & { id?: string }, debounce?: boolean) => VisionBoard;
  deleteVisionBoard: (id: string) => void;
  upsertVisionItem: (item: Partial<VisionItem> & { id?: string; board_id: string }, debounce?: boolean) => VisionItem;
  deleteVisionItem: (id: string) => void;
  uploadVisionImage: (file: File) => Promise<string | null>;
  upsertNote: (note: Partial<Note> & { id?: string }, debounce?: boolean) => Note;
  deleteNote: (id: string) => void;
  recordFocusSession: (session: Omit<FocusSession, 'id' | 'user_id'>) => FocusSession;
  refreshAll: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { user, isLocalMode } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [pendingCount, setPendingCount] = useState(0);
  const [lastError, setLastError] = useState<string | null>(null);
  const [lastSyncedToast, setLastSyncedToast] = useState<string | null>(null);
  const [conflicts, setConflicts] = useState<SyncConflict[]>([]);
  const [celebration, setCelebration] = useState<CelebrationBanner | null>(null);
  const [previewTheme, setPreviewThemeState] = useState<ThemeId>(getStoredPreviewTheme);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [habitLogs, setHabitLogs] = useState<HabitLog[]>([]);
  const [lifeModules, setLifeModules] = useState<LifeModule[]>([]);
  const [moduleItems, setModuleItems] = useState<ModuleItem[]>([]);
  const [financeRecords, setFinanceRecords] = useState<FinanceRecord[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [visionBoards, setVisionBoards] = useState<VisionBoard[]>([]);
  const [visionItems, setVisionItems] = useState<VisionItem[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [focusSessions, setFocusSessions] = useState<FocusSession[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  const outboxRef = useRef<QueuedMutation[]>([]);
  const debounceTimersRef = useRef<Record<string, number>>({});
  const flushLockRef = useRef(false);
  const completionCounterRef = useRef(0);

  const setPreviewTheme = useCallback((theme: ThemeId) => {
    setPreviewThemeState(theme);
    try {
      localStorage.setItem('kaizen_preview_theme', theme);
    } catch {
      // ignore
    }
  }, []);

  const activeTheme: ThemeId = profile?.active_theme ?? previewTheme;

  // Apply data-theme attribute to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
    document.documentElement.setAttribute(
      'data-decorations',
      profile?.decorative_effects_enabled === false ? 'off' : 'on'
    );
  }, [activeTheme, profile?.decorative_effects_enabled]);

  // Persist local cache whenever workspace data updates
  useEffect(() => {
    if (!user) return;
    saveLocalCache(user.id, {
      profile,
      tasks,
      calendarEvents,
      habits,
      habitLogs,
      lifeModules,
      moduleItems,
      financeRecords,
      goals,
      visionBoards,
      visionItems,
      notes,
      focusSessions,
      achievements,
    });
  }, [
    user,
    profile,
    tasks,
    calendarEvents,
    habits,
    habitLogs,
    lifeModules,
    moduleItems,
    financeRecords,
    goals,
    visionBoards,
    visionItems,
    notes,
    focusSessions,
    achievements,
  ]);

  const performFlush = useCallback(async () => {
    if (!user || flushLockRef.current) return;
    if (!navigator.onLine) {
      setSyncStatus('offline');
      return;
    }
    if (outboxRef.current.length === 0) {
      setPendingCount(0);
      return;
    }

    flushLockRef.current = true;
    setSyncStatus('saving');
    setLastError(null);

    const result = await flushOutbox(user.id, outboxRef.current);
    outboxRef.current = result.remaining;
    setPendingCount(result.remaining.length);

    if (result.conflicts.length > 0) {
      setConflicts((prev) => [...prev, ...result.conflicts]);
    }

    if (result.hadError) {
      setSyncStatus('error');
      setLastError(result.errorMessage ?? "Couldn't save changes.");
    } else if (result.remaining.length === 0) {
      setSyncStatus('saved');
      if (result.syncedCount > 0 && !isOnline) {
        setLastSyncedToast(`Synced ${result.syncedCount} offline change(s).`);
      }
    }

    flushLockRef.current = false;
  }, [user, isOnline]);

  // Online/offline detection & auto-sync when connectivity returns
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (user && outboxRef.current.length > 0) {
        const count = outboxRef.current.length;
        performFlush().then(() => {
          if (outboxRef.current.length === 0) {
            setLastSyncedToast(`Back online — synchronised ${count} queued change(s).`);
            window.setTimeout(() => setLastSyncedToast(null), 5000);
          }
        });
      } else {
        setSyncStatus('saved');
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [user, performFlush]);

  const enqueueMutation = useCallback(
    (
      table: string,
      op: 'upsert' | 'delete',
      recordId: string,
      payload: Record<string, unknown>,
      expectedServerUpdatedAt?: string | null,
      debounce = false
    ) => {
      if (!user) return;
      const key = `${table}:${recordId}`;
      const mutation: QueuedMutation = {
        id: crypto.randomUUID(),
        table,
        op,
        recordId,
        payload,
        expectedServerUpdatedAt,
        enqueuedAt: new Date().toISOString(),
        retries: 0,
      };

      const pushAndFlush = () => {
        if (isLocalMode || !getSupabaseClient()) {
          setSyncStatus('saved');
          return;
        }
        outboxRef.current = mergeMutationIntoOutbox(outboxRef.current, mutation);
        saveOutbox(user.id, outboxRef.current);
        setPendingCount(outboxRef.current.length);
        if (!navigator.onLine) {
          setSyncStatus('offline');
          return;
        }
        setSyncStatus('saving');
        void performFlush();
      };

      if (debounce) {
        setSyncStatus(navigator.onLine ? 'saving' : 'offline');
        if (debounceTimersRef.current[key]) {
          window.clearTimeout(debounceTimersRef.current[key]);
        }
        debounceTimersRef.current[key] = window.setTimeout(() => {
          delete debounceTimersRef.current[key];
          pushAndFlush();
        }, 500);
      } else {
        if (debounceTimersRef.current[key]) {
          window.clearTimeout(debounceTimersRef.current[key]);
          delete debounceTimersRef.current[key];
        }
        pushAndFlush();
      }
    },
    [user, isLocalMode, performFlush]
  );

  // Flush pending debounced edits before tab close if possible
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden' && user && navigator.onLine) {
        void performFlush();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [user, performFlush]);

  const refreshAll = useCallback(async () => {
    if (!user) return;
    const supabase = getSupabaseClient();
    if (!supabase || isLocalMode) {
      const cached = loadLocalCache<CachedWorkspace>(user.id);
      if (cached?.profile) {
        setProfile(cached.profile);
        setTasks(cached.tasks || []);
        setCalendarEvents(cached.calendarEvents || []);
        setHabits(cached.habits || []);
        setHabitLogs(cached.habitLogs || []);
        setLifeModules(cached.lifeModules || []);
        setModuleItems(cached.moduleItems || []);
        setFinanceRecords(cached.financeRecords || []);
        setGoals(cached.goals || []);
        setVisionBoards(cached.visionBoards || []);
        setVisionItems(cached.visionItems || []);
        setNotes(cached.notes || []);
        setFocusSessions(cached.focusSessions || []);
        setAchievements(cached.achievements || []);
      } else {
        const defaultProf = buildDefaultProfile(
          user.id,
          user.email ?? null,
          (user.user_metadata?.display_name as string) || ''
        );
        defaultProf.active_theme = getStoredPreviewTheme();
        setProfile(defaultProf);
        setLifeModules(buildDefaultModules(user.id, defaultProf.selected_modules));
        setVisionBoards([
          {
            id: crypto.randomUUID(),
            user_id: user.id,
            title: 'My Manifestation Board',
            description: 'Curate aspirations, visual inspiration, affirmations and linked goals.',
            categories: [
              'Education',
              'Career',
              'Financial goals',
              'Travel',
              'Personal growth',
              'Lifestyle',
              'Relationships',
              'Experiences',
            ],
          },
        ]);
      }
      setSyncStatus('saved');
      return;
    }

    setLoading(true);
    try {
      // Load cached data first for instant UX while offline or fetching
      const cached = loadLocalCache<CachedWorkspace>(user.id);
      if (cached?.profile) {
        setProfile(cached.profile);
        setTasks(cached.tasks || []);
        setCalendarEvents(cached.calendarEvents || []);
        setHabits(cached.habits || []);
        setHabitLogs(cached.habitLogs || []);
        setLifeModules(cached.lifeModules || []);
        setModuleItems(cached.moduleItems || []);
        setFinanceRecords(cached.financeRecords || []);
        setGoals(cached.goals || []);
        setVisionBoards(cached.visionBoards || []);
        setVisionItems(cached.visionItems || []);
        setNotes(cached.notes || []);
        setFocusSessions(cached.focusSessions || []);
        setAchievements(cached.achievements || []);
      }

      const storedOutbox = loadOutbox(user.id);
      outboxRef.current = storedOutbox;
      setPendingCount(storedOutbox.length);

      if (!navigator.onLine) {
        setSyncStatus('offline');
        setLoading(false);
        return;
      }

      if (storedOutbox.length > 0) {
        await performFlush();
      }

      const [
        profRes,
        tasksRes,
        eventsRes,
        habitsRes,
        habitLogsRes,
        modulesRes,
        modItemsRes,
        finRes,
        goalsRes,
        boardsRes,
        vItemsRes,
        notesRes,
        focusRes,
        achRes,
      ] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('tasks').select('*').eq('user_id', user.id).order('sort_order', { ascending: true }),
        supabase.from('calendar_events').select('*').eq('user_id', user.id).order('event_date', { ascending: true }),
        supabase.from('habits').select('*').eq('user_id', user.id).order('created_at', { ascending: true }),
        supabase.from('habit_logs').select('*').eq('user_id', user.id),
        supabase.from('life_modules').select('*').eq('user_id', user.id).order('sort_order', { ascending: true }),
        supabase.from('module_items').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('finance_records').select('*').eq('user_id', user.id).order('record_date', { ascending: false }),
        supabase.from('goals').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('vision_boards').select('*').eq('user_id', user.id).order('created_at', { ascending: true }),
        supabase.from('vision_items').select('*').eq('user_id', user.id),
        supabase.from('notes').select('*').eq('user_id', user.id).order('is_pinned', { ascending: false }).order('updated_at', { ascending: false }),
        supabase.from('focus_sessions').select('*').eq('user_id', user.id).order('started_at', { ascending: false }),
        supabase.from('achievements').select('*').eq('user_id', user.id).order('unlocked_at', { ascending: false }),
      ]);

      let activeProf = profRes.data as Profile | null;
      if (!activeProf) {
        const defaultProf = buildDefaultProfile(
          user.id,
          user.email ?? null,
          (user.user_metadata?.display_name as string) || ''
        );
        defaultProf.active_theme = getStoredPreviewTheme();
        const { data: createdProf } = await supabase
          .from('profiles')
          .upsert(defaultProf, { onConflict: 'id' })
          .select()
          .maybeSingle();
        activeProf = (createdProf as Profile | null) ?? defaultProf;
      }

      setProfile(activeProf);
      setTasks((tasksRes.data as Task[]) || []);
      setCalendarEvents((eventsRes.data as CalendarEvent[]) || []);
      setHabits((habitsRes.data as Habit[]) || []);
      setHabitLogs((habitLogsRes.data as HabitLog[]) || []);

      let mods = (modulesRes.data as LifeModule[]) || [];
      if (mods.length === 0) {
        const defaults = buildDefaultModules(user.id, activeProf.selected_modules);
        await supabase.from('life_modules').upsert(defaults, { onConflict: 'id' });
        mods = defaults;
      }
      setLifeModules(mods);
      setModuleItems((modItemsRes.data as ModuleItem[]) || []);
      setFinanceRecords(
        ((finRes.data as FinanceRecord[]) || []).map((f) => ({
          ...f,
          amount: Number(f.amount),
          target_amount: f.target_amount !== null ? Number(f.target_amount) : null,
        }))
      );
      setGoals((goalsRes.data as Goal[]) || []);

      let boards = (boardsRes.data as VisionBoard[]) || [];
      if (boards.length === 0) {
        const firstBoard: VisionBoard = {
          id: crypto.randomUUID(),
          user_id: user.id,
          title: 'My Manifestation Board',
          description: 'Curate aspirations, visual inspiration, affirmations and linked goals.',
          categories: [
            'Education',
            'Career',
            'Financial goals',
            'Travel',
            'Personal growth',
            'Lifestyle',
            'Relationships',
            'Experiences',
          ],
        };
        await supabase.from('vision_boards').upsert(firstBoard, { onConflict: 'id' });
        boards = [firstBoard];
      }
      setVisionBoards(boards);
      setVisionItems(
        ((vItemsRes.data as VisionItem[]) || []).map((item) => ({
          ...item,
          pos_x: Number(item.pos_x),
          pos_y: Number(item.pos_y),
          width: Number(item.width),
          height: Number(item.height),
        }))
      );
      setNotes((notesRes.data as Note[]) || []);
      setFocusSessions((focusRes.data as FocusSession[]) || []);
      setAchievements((achRes.data as Achievement[]) || []);
      setSyncStatus('saved');
    } catch (err) {
      setSyncStatus('error');
      setLastError(err instanceof Error ? err.message : 'Failed to load workspace');
    } finally {
      setLoading(false);
    }
  }, [user, performFlush]);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setTasks([]);
      setCalendarEvents([]);
      setHabits([]);
      setHabitLogs([]);
      setLifeModules([]);
      setModuleItems([]);
      setFinanceRecords([]);
      setGoals([]);
      setVisionBoards([]);
      setVisionItems([]);
      setNotes([]);
      setFocusSessions([]);
      setAchievements([]);
      setSyncStatus('idle');
      return;
    }
    void refreshAll();
  }, [user, refreshAll]);

  // Realtime cross-device synchronization
  useEffect(() => {
    if (!user) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const channel = supabase
      .channel(`kaizen-sync-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks', filter: `user_id=eq.${user.id}` },
        (payload) => {
          const isQueued = outboxRef.current.some(
            (q) => q.table === 'tasks' && q.recordId === ((payload.new as Task)?.id || (payload.old as Task)?.id)
          );
          if (isQueued) return;
          if (payload.eventType === 'DELETE') {
            setTasks((prev) => prev.filter((t) => t.id !== (payload.old as Task).id));
          } else {
            const row = payload.new as Task;
            setTasks((prev) => {
              const idx = prev.findIndex((t) => t.id === row.id);
              return idx >= 0 ? prev.map((t) => (t.id === row.id ? row : t)) : [row, ...prev];
            });
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` },
        (payload) => {
          const isQueued = outboxRef.current.some((q) => q.table === 'profiles' && q.recordId === user.id);
          if (!isQueued) setProfile(payload.new as Profile);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notes', filter: `user_id=eq.${user.id}` },
        (payload) => {
          const id = (payload.new as Note)?.id || (payload.old as Note)?.id;
          if (outboxRef.current.some((q) => q.table === 'notes' && q.recordId === id)) return;
          if (payload.eventType === 'DELETE') {
            setNotes((prev) => prev.filter((n) => n.id !== id));
          } else {
            const row = payload.new as Note;
            setNotes((prev) =>
              prev.some((n) => n.id === row.id) ? prev.map((n) => (n.id === row.id ? row : n)) : [row, ...prev]
            );
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user]);

  const showCelebration = useCallback((banner: Omit<CelebrationBanner, 'id'>) => {
    setCelebration({ ...banner, id: crypto.randomUUID() });
    window.setTimeout(() => {
      setCelebration((curr) => (curr && curr.message === banner.message ? null : curr));
    }, 4500);
  }, []);

  const unlockAchievement = useCallback(
    (badgeKey: string) => {
      if (!user || !profile?.gamification_enabled) return;
      if (achievements.some((a) => a.badge_key === badgeKey)) return;
      const meta = ACHIEVEMENT_CATALOG.find((c) => c.badge_key === badgeKey);
      if (!meta) return;

      const newAch: Achievement = {
        id: crypto.randomUUID(),
        user_id: user.id,
        badge_key: meta.badge_key,
        title: meta.title,
        description: meta.description,
        unlocked_at: new Date().toISOString(),
      };
      setAchievements((prev) => [newAch, ...prev]);
      enqueueMutation('achievements', 'upsert', newAch.id, { ...newAch }, null, false);

      const nextXp = (profile?.xp ?? 0) + meta.xp;
      const nextProf = { ...profile, xp: nextXp };
      setProfile(nextProf);
      enqueueMutation('profiles', 'upsert', user.id, { ...nextProf }, profile.updated_at, false);

      playChime(Boolean(profile.sound_enabled), 'milestone');
      showCelebration({
        kind: 'achievement',
        message: `Achievement unlocked: ${meta.title} (+${meta.xp} XP)`,
        badgeTitle: meta.title,
      });
    },
    [user, profile, achievements, enqueueMutation, showCelebration]
  );

  const updateProfile = useCallback(
    (patch: Partial<Profile>, debounce = false) => {
      if (!user || !profile) return;
      const updated: Profile = { ...profile, ...patch };
      setProfile(updated);
      enqueueMutation('profiles', 'upsert', user.id, { ...updated }, profile.updated_at, debounce);
    },
    [user, profile, enqueueMutation]
  );

  const applyTheme = useCallback(
    (themeId: ThemeId) => {
      setPreviewTheme(themeId);
      if (!user || !profile) return;
      if (profile.active_theme === themeId) return;
      updateProfile(
        {
          previous_theme: profile.active_theme,
          active_theme: themeId,
        },
        false
      );
    },
    [user, profile, setPreviewTheme, updateProfile]
  );

  const restorePreviousTheme = useCallback(() => {
    if (!profile?.previous_theme) return;
    applyTheme(profile.previous_theme);
  }, [profile?.previous_theme, applyTheme]);

  const upsertTask = useCallback(
    (input: Partial<Task> & { id?: string; title?: string }, debounce = false): Task => {
      const existing = input.id ? tasks.find((t) => t.id === input.id) : undefined;
      const next: Task = {
        id: existing?.id ?? input.id ?? crypto.randomUUID(),
        user_id: user?.id ?? '',
        module_id: input.module_id !== undefined ? input.module_id : existing?.module_id ?? null,
        goal_id: input.goal_id !== undefined ? input.goal_id : existing?.goal_id ?? null,
        title: input.title ?? existing?.title ?? 'Untitled task',
        description: input.description ?? existing?.description ?? '',
        category: input.category ?? existing?.category ?? 'Personal',
        due_date: input.due_date !== undefined ? input.due_date : existing?.due_date ?? format(new Date(), 'yyyy-MM-dd'),
        start_time: input.start_time !== undefined ? input.start_time : existing?.start_time ?? null,
        end_time: input.end_time !== undefined ? input.end_time : existing?.end_time ?? null,
        estimated_minutes: input.estimated_minutes ?? existing?.estimated_minutes ?? 30,
        priority: input.priority ?? existing?.priority ?? 'medium',
        status: input.status ?? existing?.status ?? 'pending',
        completed_at: input.completed_at !== undefined ? input.completed_at : existing?.completed_at ?? null,
        recurrence: input.recurrence ?? existing?.recurrence ?? 'none',
        subtasks: input.subtasks ?? existing?.subtasks ?? [],
        notes: input.notes ?? existing?.notes ?? '',
        sort_order: input.sort_order ?? existing?.sort_order ?? tasks.length,
        reminder_at: input.reminder_at !== undefined ? input.reminder_at : existing?.reminder_at ?? null,
        created_at: existing?.created_at ?? new Date().toISOString(),
        updated_at: existing?.updated_at,
      };

      setTasks((prev) =>
        existing ? prev.map((t) => (t.id === next.id ? next : t)) : [next, ...prev]
      );
      enqueueMutation(
        'tasks',
        'upsert',
        next.id,
        { ...next },
        existing?.updated_at ?? null,
        debounce
      );
      return next;
    },
    [user, tasks, enqueueMutation]
  );

  const toggleTaskComplete = useCallback(
    (taskId: string) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target || !user) return;
      const completing = target.status !== 'completed';
      const nextStatus = completing ? 'completed' : 'pending';
      const nextCompletedAt = completing ? new Date().toISOString() : null;

      const updated: Task = {
        ...target,
        status: nextStatus,
        completed_at: nextCompletedAt,
      };

      const nextTasks = tasks.map((t) => (t.id === taskId ? updated : t));
      setTasks(nextTasks);
      enqueueMutation('tasks', 'upsert', updated.id, { ...updated }, target.updated_at ?? null, false);

      if (completing) {
        completionCounterRef.current += 1;
        const style = profile?.motivational_style ?? 'gentle';
        const msg = pickMotivationalMessage(activeTheme, style, completionCounterRef.current);

        // Award XP & check Daily Glow milestones
        if (profile?.gamification_enabled) {
          playChime(Boolean(profile.sound_enabled), 'complete');
          const nextXp = (profile.xp ?? 0) + 15;
          const nextProf = { ...profile, xp: nextXp };
          setProfile(nextProf);
          enqueueMutation('profiles', 'upsert', user.id, { ...nextProf }, profile.updated_at, false);

          const todayStr = format(new Date(), 'yyyy-MM-dd');
          const todayTasks = nextTasks.filter((t) => t.due_date === todayStr);
          const completedToday = todayTasks.filter((t) => t.status === 'completed').length;
          const pct = todayTasks.length > 0 ? Math.round((completedToday / todayTasks.length) * 100) : 0;

          if (todayTasks.length > 0 && pct === 100) {
            playChime(Boolean(profile.sound_enabled), 'milestone');
            showCelebration({
              kind: 'milestone',
              message: `100% Daily Glow reached! ${msg}`,
            });
            unlockAchievement('daily_glow_100');
          } else {
            showCelebration({ kind: 'task', message: msg });
          }

          unlockAchievement('first_steps');
          if (nextTasks.filter((t) => t.status === 'completed').length >= 10) {
            unlockAchievement('weekly_wins');
          }
        } else {
          showCelebration({ kind: 'task', message: msg });
        }
      }
    },
    [tasks, user, profile, activeTheme, enqueueMutation, showCelebration, unlockAchievement]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      enqueueMutation('tasks', 'delete', taskId, { id: taskId }, null, false);
    },
    [enqueueMutation]
  );

  const upsertCalendarEvent = useCallback(
    (input: Partial<CalendarEvent> & { id?: string }, debounce = false): CalendarEvent => {
      const existing = input.id ? calendarEvents.find((e) => e.id === input.id) : undefined;
      const next: CalendarEvent = {
        id: existing?.id ?? input.id ?? crypto.randomUUID(),
        user_id: user?.id ?? '',
        title: input.title ?? existing?.title ?? 'Untitled Event',
        description: input.description ?? existing?.description ?? '',
        event_date: input.event_date ?? existing?.event_date ?? format(new Date(), 'yyyy-MM-dd'),
        start_time: input.start_time !== undefined ? input.start_time : existing?.start_time ?? '09:00',
        end_time: input.end_time !== undefined ? input.end_time : existing?.end_time ?? '10:00',
        category: input.category ?? existing?.category ?? 'Event',
        color: input.color ?? existing?.color ?? '#8b5cf6',
        is_deadline: input.is_deadline ?? existing?.is_deadline ?? false,
        all_day: input.all_day ?? existing?.all_day ?? false,
        updated_at: existing?.updated_at,
      };
      setCalendarEvents((prev) =>
        existing ? prev.map((e) => (e.id === next.id ? next : e)) : [...prev, next]
      );
      enqueueMutation('calendar_events', 'upsert', next.id, { ...next }, existing?.updated_at ?? null, debounce);
      return next;
    },
    [user, calendarEvents, enqueueMutation]
  );

  const deleteCalendarEvent = useCallback(
    (id: string) => {
      setCalendarEvents((prev) => prev.filter((e) => e.id !== id));
      enqueueMutation('calendar_events', 'delete', id, { id }, null, false);
    },
    [enqueueMutation]
  );

  const upsertHabit = useCallback(
    (input: Partial<Habit> & { id?: string }, debounce = false): Habit => {
      const existing = input.id ? habits.find((h) => h.id === input.id) : undefined;
      const next: Habit = {
        id: existing?.id ?? input.id ?? crypto.randomUUID(),
        user_id: user?.id ?? '',
        title: input.title ?? existing?.title ?? 'New Habit',
        description: input.description ?? existing?.description ?? '',
        category: input.category ?? existing?.category ?? 'Wellness',
        schedule_days: input.schedule_days ?? existing?.schedule_days ?? [0, 1, 2, 3, 4, 5, 6],
        target_per_week: input.target_per_week ?? existing?.target_per_week ?? 7,
        color: input.color ?? existing?.color ?? '#6b8e6e',
        icon: input.icon ?? existing?.icon ?? 'sparkles',
        archived: input.archived ?? existing?.archived ?? false,
        updated_at: existing?.updated_at,
      };
      setHabits((prev) =>
        existing ? prev.map((h) => (h.id === next.id ? next : h)) : [...prev, next]
      );
      enqueueMutation('habits', 'upsert', next.id, { ...next }, existing?.updated_at ?? null, debounce);
      return next;
    },
    [user, habits, enqueueMutation]
  );

  const deleteHabit = useCallback(
    (id: string) => {
      setHabits((prev) => prev.filter((h) => h.id !== id));
      setHabitLogs((prev) => prev.filter((l) => l.habit_id !== id));
      enqueueMutation('habits', 'delete', id, { id }, null, false);
    },
    [enqueueMutation]
  );

  const toggleHabitLog = useCallback(
    (habitId: string, dateStr: string) => {
      if (!user) return;
      const existing = habitLogs.find((l) => l.habit_id === habitId && l.log_date === dateStr);
      if (existing) {
        const nextCompleted = !existing.completed;
        const nextLog = { ...existing, completed: nextCompleted };
        setHabitLogs((prev) => prev.map((l) => (l.id === existing.id ? nextLog : l)));
        enqueueMutation('habit_logs', 'upsert', nextLog.id, { ...nextLog }, existing.updated_at ?? null, false);
      } else {
        const nextLog: HabitLog = {
          id: crypto.randomUUID(),
          user_id: user.id,
          habit_id: habitId,
          log_date: dateStr,
          completed: true,
        };
        const updatedLogs = [...habitLogs, nextLog];
        setHabitLogs(updatedLogs);
        enqueueMutation('habit_logs', 'upsert', nextLog.id, { ...nextLog }, null, false);
        playChime(Boolean(profile?.sound_enabled), 'complete');

        const distinctDays = new Set(updatedLogs.filter((l) => l.completed).map((l) => l.log_date));
        if (distinctDays.size >= 5) {
          unlockAchievement('consistency_champion');
        }
      }
    },
    [user, habitLogs, profile, enqueueMutation, unlockAchievement]
  );

  const upsertModule = useCallback(
    (input: Partial<LifeModule> & { id?: string }, debounce = false): LifeModule => {
      const existing = input.id ? lifeModules.find((m) => m.id === input.id) : undefined;
      const name = input.name ?? existing?.name ?? 'Custom Module';
      const slug =
        input.slug ??
        existing?.slug ??
        `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.floor(Math.random() * 1000)}`;
      const next: LifeModule = {
        id: existing?.id ?? input.id ?? crypto.randomUUID(),
        user_id: user?.id ?? '',
        slug,
        name,
        description: input.description ?? existing?.description ?? '',
        icon: input.icon ?? existing?.icon ?? 'layers',
        module_type: input.module_type ?? existing?.module_type ?? 'custom',
        enabled: input.enabled ?? existing?.enabled ?? true,
        sort_order: input.sort_order ?? existing?.sort_order ?? lifeModules.length,
        custom_fields: input.custom_fields ?? existing?.custom_fields ?? [],
        updated_at: existing?.updated_at,
      };
      setLifeModules((prev) =>
        existing ? prev.map((m) => (m.id === next.id ? next : m)) : [...prev, next]
      );
      enqueueMutation('life_modules', 'upsert', next.id, { ...next }, existing?.updated_at ?? null, debounce);
      return next;
    },
    [user, lifeModules, enqueueMutation]
  );

  const deleteModule = useCallback(
    (id: string) => {
      setLifeModules((prev) => prev.filter((m) => m.id !== id));
      setModuleItems((prev) => prev.filter((i) => i.module_id !== id));
      enqueueMutation('life_modules', 'delete', id, { id }, null, false);
    },
    [enqueueMutation]
  );

  const upsertModuleItem = useCallback(
    (input: Partial<ModuleItem> & { id?: string; module_id: string }, debounce = false): ModuleItem => {
      const existing = input.id ? moduleItems.find((i) => i.id === input.id) : undefined;
      const next: ModuleItem = {
        id: existing?.id ?? input.id ?? crypto.randomUUID(),
        user_id: user?.id ?? '',
        module_id: input.module_id,
        item_type: input.item_type ?? existing?.item_type ?? 'item',
        title: input.title ?? existing?.title ?? 'Untitled entry',
        status: input.status ?? existing?.status ?? 'active',
        due_date: input.due_date !== undefined ? input.due_date : existing?.due_date ?? null,
        data: input.data ?? existing?.data ?? {},
        updated_at: existing?.updated_at,
      };
      setModuleItems((prev) =>
        existing ? prev.map((i) => (i.id === next.id ? next : i)) : [next, ...prev]
      );
      enqueueMutation('module_items', 'upsert', next.id, { ...next }, existing?.updated_at ?? null, debounce);
      return next;
    },
    [user, moduleItems, enqueueMutation]
  );

  const deleteModuleItem = useCallback(
    (id: string) => {
      setModuleItems((prev) => prev.filter((i) => i.id !== id));
      enqueueMutation('module_items', 'delete', id, { id }, null, false);
    },
    [enqueueMutation]
  );

  const upsertFinanceRecord = useCallback(
    (input: Partial<FinanceRecord> & { id?: string }, debounce = false): FinanceRecord => {
      const existing = input.id ? financeRecords.find((f) => f.id === input.id) : undefined;
      const next: FinanceRecord = {
        id: existing?.id ?? input.id ?? crypto.randomUUID(),
        user_id: user?.id ?? '',
        record_type: input.record_type ?? existing?.record_type ?? 'expense',
        title: input.title ?? existing?.title ?? 'Transaction',
        amount: Number(input.amount ?? existing?.amount ?? 0),
        target_amount:
          input.target_amount !== undefined
            ? input.target_amount !== null
              ? Number(input.target_amount)
              : null
            : existing?.target_amount ?? null,
        category: input.category ?? existing?.category ?? 'General',
        record_date: input.record_date ?? existing?.record_date ?? format(new Date(), 'yyyy-MM-dd'),
        notes: input.notes ?? existing?.notes ?? '',
        updated_at: existing?.updated_at,
      };
      setFinanceRecords((prev) =>
        existing ? prev.map((f) => (f.id === next.id ? next : f)) : [next, ...prev]
      );
      enqueueMutation('finance_records', 'upsert', next.id, { ...next }, existing?.updated_at ?? null, debounce);
      return next;
    },
    [user, financeRecords, enqueueMutation]
  );

  const deleteFinanceRecord = useCallback(
    (id: string) => {
      setFinanceRecords((prev) => prev.filter((f) => f.id !== id));
      enqueueMutation('finance_records', 'delete', id, { id }, null, false);
    },
    [enqueueMutation]
  );

  const upsertGoal = useCallback(
    (input: Partial<Goal> & { id?: string }, debounce = false): Goal => {
      const existing = input.id ? goals.find((g) => g.id === input.id) : undefined;
      const next: Goal = {
        id: existing?.id ?? input.id ?? crypto.randomUUID(),
        user_id: user?.id ?? '',
        title: input.title ?? existing?.title ?? 'New Goal',
        description: input.description ?? existing?.description ?? '',
        goal_type: input.goal_type ?? existing?.goal_type ?? 'short_term',
        category: input.category ?? existing?.category ?? 'Personal',
        target_date: input.target_date !== undefined ? input.target_date : existing?.target_date ?? null,
        progress: input.progress ?? existing?.progress ?? 0,
        milestones: input.milestones ?? existing?.milestones ?? [],
        status: input.status ?? existing?.status ?? 'active',
        updated_at: existing?.updated_at,
      };
      if (next.progress === 100 && next.status !== 'completed') {
        next.status = 'completed';
      }
      setGoals((prev) =>
        existing ? prev.map((g) => (g.id === next.id ? next : g)) : [next, ...prev]
      );
      enqueueMutation('goals', 'upsert', next.id, { ...next }, existing?.updated_at ?? null, debounce);
      if (next.progress === 100) {
        unlockAchievement('goal_getter');
      }
      return next;
    },
    [user, goals, enqueueMutation, unlockAchievement]
  );

  const deleteGoal = useCallback(
    (id: string) => {
      setGoals((prev) => prev.filter((g) => g.id !== id));
      enqueueMutation('goals', 'delete', id, { id }, null, false);
    },
    [enqueueMutation]
  );

  const upsertVisionBoard = useCallback(
    (input: Partial<VisionBoard> & { id?: string }, debounce = false): VisionBoard => {
      const existing = input.id ? visionBoards.find((b) => b.id === input.id) : undefined;
      const next: VisionBoard = {
        id: existing?.id ?? input.id ?? crypto.randomUUID(),
        user_id: user?.id ?? '',
        title: input.title ?? existing?.title ?? 'New Vision Board',
        description: input.description ?? existing?.description ?? '',
        categories:
          input.categories ??
          existing?.categories ?? [
            'Education',
            'Career',
            'Financial goals',
            'Travel',
            'Personal growth',
            'Lifestyle',
            'Relationships',
            'Experiences',
          ],
        updated_at: existing?.updated_at,
      };
      setVisionBoards((prev) =>
        existing ? prev.map((b) => (b.id === next.id ? next : b)) : [...prev, next]
      );
      enqueueMutation('vision_boards', 'upsert', next.id, { ...next }, existing?.updated_at ?? null, debounce);
      return next;
    },
    [user, visionBoards, enqueueMutation]
  );

  const deleteVisionBoard = useCallback(
    (id: string) => {
      setVisionBoards((prev) => prev.filter((b) => b.id !== id));
      setVisionItems((prev) => prev.filter((i) => i.board_id !== id));
      enqueueMutation('vision_boards', 'delete', id, { id }, null, false);
    },
    [enqueueMutation]
  );

  const upsertVisionItem = useCallback(
    (input: Partial<VisionItem> & { id?: string; board_id: string }, debounce = false): VisionItem => {
      const existing = input.id ? visionItems.find((v) => v.id === input.id) : undefined;
      const next: VisionItem = {
        id: existing?.id ?? input.id ?? crypto.randomUUID(),
        user_id: user?.id ?? '',
        board_id: input.board_id,
        item_type: input.item_type ?? existing?.item_type ?? 'goal',
        title: input.title ?? existing?.title ?? '',
        content: input.content ?? existing?.content ?? '',
        image_url: input.image_url !== undefined ? input.image_url : existing?.image_url ?? null,
        category: input.category ?? existing?.category ?? 'Personal growth',
        goal_id: input.goal_id !== undefined ? input.goal_id : existing?.goal_id ?? null,
        pos_x: input.pos_x ?? existing?.pos_x ?? 40 + (visionItems.length % 4) * 45,
        pos_y: input.pos_y ?? existing?.pos_y ?? 40 + (visionItems.length % 3) * 45,
        width: input.width ?? existing?.width ?? 250,
        height: input.height ?? existing?.height ?? 210,
        z_index: input.z_index ?? existing?.z_index ?? visionItems.length + 1,
        style_meta: input.style_meta ?? existing?.style_meta ?? {},
        updated_at: existing?.updated_at,
      };
      setVisionItems((prev) =>
        existing ? prev.map((v) => (v.id === next.id ? next : v)) : [...prev, next]
      );
      enqueueMutation('vision_items', 'upsert', next.id, { ...next }, existing?.updated_at ?? null, debounce);
      unlockAchievement('visionary');
      return next;
    },
    [user, visionItems, enqueueMutation, unlockAchievement]
  );

  const deleteVisionItem = useCallback(
    (id: string) => {
      setVisionItems((prev) => prev.filter((v) => v.id !== id));
      enqueueMutation('vision_items', 'delete', id, { id }, null, false);
    },
    [enqueueMutation]
  );

  const uploadVisionImage = useCallback(
    async (file: File): Promise<string | null> => {
      const supabase = getSupabaseClient();
      if (!supabase || !user || isLocalMode) {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(file);
        });
      }
      const ext = file.name.split('.').pop() || 'png';
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage
        .from('vision-board-images')
        .upload(path, file, { upsert: true });
      if (error) {
        setLastError(`Image upload failed: ${error.message}`);
        return null;
      }
      const { data } = supabase.storage.from('vision-board-images').getPublicUrl(path);
      return data.publicUrl;
    },
    [user, isLocalMode]
  );

  const upsertNote = useCallback(
    (input: Partial<Note> & { id?: string }, debounce = false): Note => {
      const existing = input.id ? notes.find((n) => n.id === input.id) : undefined;
      const next: Note = {
        id: existing?.id ?? input.id ?? crypto.randomUUID(),
        user_id: user?.id ?? '',
        title: input.title ?? existing?.title ?? '',
        content: input.content ?? existing?.content ?? '',
        category: input.category ?? existing?.category ?? 'quick',
        is_pinned: input.is_pinned ?? existing?.is_pinned ?? false,
        is_brain_dump: input.is_brain_dump ?? existing?.is_brain_dump ?? false,
        tags: input.tags ?? existing?.tags ?? [],
        converted_task_id:
          input.converted_task_id !== undefined
            ? input.converted_task_id
            : existing?.converted_task_id ?? null,
        created_at: existing?.created_at ?? new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setNotes((prev) =>
        existing ? prev.map((n) => (n.id === next.id ? next : n)) : [next, ...prev]
      );
      enqueueMutation('notes', 'upsert', next.id, { ...next }, existing?.updated_at ?? null, debounce);
      return next;
    },
    [user, notes, enqueueMutation]
  );

  const deleteNote = useCallback(
    (id: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      enqueueMutation('notes', 'delete', id, { id }, null, false);
    },
    [enqueueMutation]
  );

  const recordFocusSession = useCallback(
    (session: Omit<FocusSession, 'id' | 'user_id'>): FocusSession => {
      const next: FocusSession = {
        ...session,
        id: crypto.randomUUID(),
        user_id: user?.id ?? '',
      };
      setFocusSessions((prev) => [next, ...prev]);
      enqueueMutation('focus_sessions', 'upsert', next.id, { ...next }, null, false);
      if (next.completed) {
        unlockAchievement('focus_mode');
      }
      return next;
    },
    [user, enqueueMutation, unlockAchievement]
  );

  const resolveConflict = useCallback(
    async (conflictId: string, choice: 'local' | 'remote') => {
      const conflict = conflicts.find((c) => c.id === conflictId);
      if (!conflict || !user) return;
      const supabase = getSupabaseClient();
      if (!supabase) return;

      if (choice === 'local') {
        const clean = { ...conflict.localPayload };
        delete clean.updated_at;
        await supabase.from(conflict.table).upsert(clean, { onConflict: 'id' });
      } else {
        // Apply remote payload to local state
        await refreshAll();
      }
      setConflicts((prev) => prev.filter((c) => c.id !== conflictId));
    },
    [conflicts, user, refreshAll]
  );

  const retrySync = useCallback(async () => {
    await performFlush();
  }, [performFlush]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      loading,
      isOnline,
      syncStatus,
      pendingCount,
      lastError,
      lastSyncedToast,
      conflicts,
      celebration,
      dismissCelebration: () => setCelebration(null),
      activeTheme,
      previewTheme,
      setPreviewTheme,
      applyTheme,
      restorePreviousTheme,
      retrySync,
      resolveConflict,
      profile,
      tasks,
      calendarEvents,
      habits,
      habitLogs,
      lifeModules,
      moduleItems,
      financeRecords,
      goals,
      visionBoards,
      visionItems,
      notes,
      focusSessions,
      achievements,
      updateProfile,
      upsertTask,
      toggleTaskComplete,
      deleteTask,
      upsertCalendarEvent,
      deleteCalendarEvent,
      upsertHabit,
      deleteHabit,
      toggleHabitLog,
      upsertModule,
      deleteModule,
      upsertModuleItem,
      deleteModuleItem,
      upsertFinanceRecord,
      deleteFinanceRecord,
      upsertGoal,
      deleteGoal,
      upsertVisionBoard,
      deleteVisionBoard,
      upsertVisionItem,
      deleteVisionItem,
      uploadVisionImage,
      upsertNote,
      deleteNote,
      recordFocusSession,
      refreshAll,
    }),
    [
      loading,
      isOnline,
      syncStatus,
      pendingCount,
      lastError,
      lastSyncedToast,
      conflicts,
      celebration,
      activeTheme,
      previewTheme,
      setPreviewTheme,
      applyTheme,
      restorePreviousTheme,
      retrySync,
      resolveConflict,
      profile,
      tasks,
      calendarEvents,
      habits,
      habitLogs,
      lifeModules,
      moduleItems,
      financeRecords,
      goals,
      visionBoards,
      visionItems,
      notes,
      focusSessions,
      achievements,
      updateProfile,
      upsertTask,
      toggleTaskComplete,
      deleteTask,
      upsertCalendarEvent,
      deleteCalendarEvent,
      upsertHabit,
      deleteHabit,
      toggleHabitLog,
      upsertModule,
      deleteModule,
      upsertModuleItem,
      deleteModuleItem,
      upsertFinanceRecord,
      deleteFinanceRecord,
      upsertGoal,
      deleteGoal,
      upsertVisionBoard,
      deleteVisionBoard,
      upsertVisionItem,
      deleteVisionItem,
      uploadVisionImage,
      upsertNote,
      deleteNote,
      recordFocusSession,
      refreshAll,
    ]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
