export type ThemeId =
  | 'beige-luxury'
  | 'princess-diaries'
  | 'dark-mafia'
  | 'diva-mode'
  | 'sassy-unbothered'
  | 'sweet-treats'
  | 'secret-garden'
  | 'enchanted-realm'
  | 'old-money'
  | 'y2k-pop'
  | 'mermaidcore'
  | 'strawberry-girl'
  | 'dark-academia'
  | 'sunshine-club'
  | 'cyberpunk'
  | 'minimalist-monochrome'
  | 'editorial-studio'
  | 'cyber-grid'
  | 'zen-sanctuary'
  | 'dreamscape'
  | 'coquette-diary';

export type ThemeCategory = 'lifestyle' | 'aesthetic' | 'original';

export type WeekStartDay = 'monday' | 'sunday';
export type MotivationalStyle = 'gentle' | 'energetic' | 'poetic' | 'minimal';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'completed';
export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly';

export interface DashboardWidgetConfig {
  id:
    | 'daily-glow'
    | 'priority-tasks'
    | 'upcoming-tasks'
    | 'weekly-overview'
    | 'habit-progress'
    | 'monthly-preview'
    | 'upcoming-deadlines'
    | 'goals-overview'
    | 'recent-notes'
    | 'productivity-insights';
  visible: boolean;
  order: number;
}

export interface DashboardLayout {
  layoutMode: 'balanced' | 'compact' | 'editorial';
  widgets: DashboardWidgetConfig[];
}

export interface Profile {
  id: string;
  display_name: string;
  email: string | null;
  active_theme: ThemeId;
  previous_theme?: ThemeId | null;
  decorative_effects_enabled: boolean;
  daily_task_target: number;
  week_start_day: WeekStartDay;
  motivational_style: MotivationalStyle;
  gamification_enabled: boolean;
  sound_enabled: boolean;
  onboarding_completed: boolean;
  selected_modules: string[];
  dashboard_layout: DashboardLayout;
  xp: number;
  created_at?: string;
  updated_at?: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  user_id: string;
  module_id: string | null;
  goal_id: string | null;
  title: string;
  description: string;
  category: string;
  due_date: string | null;
  start_time: string | null;
  end_time: string | null;
  estimated_minutes: number;
  priority: TaskPriority;
  status: TaskStatus;
  completed_at: string | null;
  recurrence: RecurrenceType;
  subtasks: Subtask[];
  notes: string;
  sort_order: number;
  reminder_at: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CalendarEvent {
  id: string;
  user_id: string;
  title: string;
  description: string;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  category: string;
  color: string;
  is_deadline: boolean;
  all_day: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Habit {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: string;
  schedule_days: number[];
  target_per_week: number;
  color: string;
  icon: string;
  archived: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface HabitLog {
  id: string;
  user_id: string;
  habit_id: string;
  log_date: string;
  completed: boolean;
  created_at?: string;
  updated_at?: string;
}

export type ModuleType =
  | 'college'
  | 'social'
  | 'career'
  | 'finance'
  | 'reading'
  | 'goals'
  | 'custom';

export interface CustomFieldDef {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'checkbox';
  options?: string[];
}

export interface LifeModule {
  id: string;
  user_id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  module_type: ModuleType;
  enabled: boolean;
  sort_order: number;
  custom_fields: CustomFieldDef[];
  created_at?: string;
  updated_at?: string;
}

export interface ModuleItem {
  id: string;
  user_id: string;
  module_id: string;
  item_type: string;
  title: string;
  status: string;
  due_date: string | null;
  data: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
}

export interface FinanceRecord {
  id: string;
  user_id: string;
  record_type: 'expense' | 'income' | 'budget' | 'savings_goal';
  title: string;
  amount: number;
  target_amount: number | null;
  category: string;
  record_date: string;
  notes: string;
  created_at?: string;
  updated_at?: string;
}

export interface GoalMilestone {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description: string;
  goal_type: 'short_term' | 'long_term';
  category: string;
  target_date: string | null;
  progress: number;
  milestones: GoalMilestone[];
  status: 'active' | 'completed' | 'paused';
  created_at?: string;
  updated_at?: string;
}

export interface VisionBoard {
  id: string;
  user_id: string;
  title: string;
  description: string;
  categories: string[];
  created_at?: string;
  updated_at?: string;
}

export interface VisionItem {
  id: string;
  user_id: string;
  board_id: string;
  item_type: 'image' | 'goal' | 'affirmation' | 'quote' | 'text';
  title: string;
  content: string;
  image_url: string | null;
  category: string;
  goal_id: string | null;
  pos_x: number;
  pos_y: number;
  width: number;
  height: number;
  z_index: number;
  style_meta: Record<string, string>;
  created_at?: string;
  updated_at?: string;
}

export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: string;
  is_pinned: boolean;
  is_brain_dump: boolean;
  tags: string[];
  converted_task_id: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface FocusSession {
  id: string;
  user_id: string;
  task_id: string | null;
  task_title: string;
  duration_minutes: number;
  completed_minutes: number;
  ambience: string;
  completed: boolean;
  started_at: string;
  ended_at: string | null;
  updated_at?: string;
}

export interface Achievement {
  id: string;
  user_id: string;
  badge_key: string;
  title: string;
  description: string;
  unlocked_at: string;
  updated_at?: string;
}

export type SyncStatus = 'idle' | 'saving' | 'saved' | 'error' | 'offline';

export interface SyncConflict {
  id: string;
  table: string;
  recordId: string;
  localPayload: Record<string, unknown>;
  remotePayload: Record<string, unknown>;
  detectedAt: string;
}
