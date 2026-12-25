-- ============================================================================
-- KaiZen Full PostgreSQL + Supabase Auth + RLS + Realtime Schema
-- Run this in your Supabase SQL Editor (or via Supabase CLI migrations).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Helper: Automatic updated_at timestamp trigger
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. Profiles (1:1 with auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  email text,
  active_theme text not null default 'editorial-studio'
    check (active_theme in (
      'beige-luxury',
      'princess-diaries',
      'dark-mafia',
      'diva-mode',
      'sassy-unbothered',
      'sweet-treats',
      'secret-garden',
      'enchanted-realm',
      'old-money',
      'y2k-pop',
      'mermaidcore',
      'strawberry-girl',
      'dark-academia',
      'sunshine-club',
      'cyberpunk',
      'minimalist-monochrome',
      'editorial-studio',
      'cyber-grid',
      'zen-sanctuary',
      'dreamscape',
      'coquette-diary'
    )),
  previous_theme text,
  decorative_effects_enabled boolean not null default true,
  daily_task_target integer not null default 5 check (daily_task_target between 1 and 50),
  week_start_day text not null default 'monday' check (week_start_day in ('monday', 'sunday')),
  motivational_style text not null default 'gentle' check (motivational_style in ('gentle', 'energetic', 'poetic', 'minimal')),
  gamification_enabled boolean not null default true,
  sound_enabled boolean not null default false,
  onboarding_completed boolean not null default false,
  selected_modules jsonb not null default '["college","social","career","finance","reading","goals"]'::jsonb,
  dashboard_layout jsonb not null default '{
    "layoutMode": "balanced",
    "widgets": [
      {"id": "daily-glow", "visible": true, "order": 0},
      {"id": "priority-tasks", "visible": true, "order": 1},
      {"id": "upcoming-tasks", "visible": true, "order": 2},
      {"id": "weekly-overview", "visible": true, "order": 3},
      {"id": "habit-progress", "visible": true, "order": 4},
      {"id": "monthly-preview", "visible": true, "order": 5},
      {"id": "upcoming-deadlines", "visible": true, "order": 6},
      {"id": "goals-overview", "visible": true, "order": 7},
      {"id": "recent-notes", "visible": true, "order": 8},
      {"id": "productivity-insights", "visible": true, "order": 9}
    ]
  }'::jsonb,
  xp integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Idempotent upgrade columns for existing deployments
alter table public.profiles add column if not exists active_theme text not null default 'editorial-studio';
alter table public.profiles add column if not exists previous_theme text;
alter table public.profiles add column if not exists decorative_effects_enabled boolean not null default true;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-provision profile on user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(coalesce(new.email, ''), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. Customisable Life Modules
-- ----------------------------------------------------------------------------
create table if not exists public.life_modules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slug text not null,
  name text not null,
  description text not null default '',
  icon text not null default 'layers',
  module_type text not null default 'custom'
    check (module_type in ('college', 'social', 'career', 'finance', 'reading', 'goals', 'custom')),
  enabled boolean not null default true,
  sort_order integer not null default 0,
  custom_fields jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, slug)
);

create index if not exists idx_life_modules_user on public.life_modules(user_id, sort_order);

drop trigger if exists trg_life_modules_updated_at on public.life_modules;
create trigger trg_life_modules_updated_at
  before update on public.life_modules
  for each row execute function public.set_updated_at();

alter table public.life_modules enable row level security;
create policy "Users manage own life_modules"
  on public.life_modules for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 3. Goals & Projects
-- ----------------------------------------------------------------------------
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  goal_type text not null default 'short_term' check (goal_type in ('short_term', 'long_term')),
  category text not null default 'Personal',
  target_date date,
  progress integer not null default 0 check (progress between 0 and 100),
  milestones jsonb not null default '[]'::jsonb,
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_goals_user on public.goals(user_id, status);

drop trigger if exists trg_goals_updated_at on public.goals;
create trigger trg_goals_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();

alter table public.goals enable row level security;
create policy "Users manage own goals"
  on public.goals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 4. Tasks & Schedules
-- ----------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id uuid references public.life_modules(id) on delete set null,
  goal_id uuid references public.goals(id) on delete set null,
  title text not null,
  description text not null default '',
  category text not null default 'Personal',
  due_date date,
  start_time text,
  end_time text,
  estimated_minutes integer not null default 30,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  status text not null default 'pending' check (status in ('pending', 'completed')),
  completed_at timestamptz,
  recurrence text not null default 'none' check (recurrence in ('none', 'daily', 'weekly', 'monthly')),
  subtasks jsonb not null default '[]'::jsonb,
  notes text not null default '',
  sort_order integer not null default 0,
  reminder_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_tasks_user_date on public.tasks(user_id, due_date, status);

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

alter table public.tasks enable row level security;
create policy "Users manage own tasks"
  on public.tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 5. Calendar Events & Deadlines
-- ----------------------------------------------------------------------------
create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  event_date date not null,
  start_time text,
  end_time text,
  category text not null default 'Event',
  color text not null default '#8b5cf6',
  is_deadline boolean not null default false,
  all_day boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_calendar_events_user_date on public.calendar_events(user_id, event_date);

drop trigger if exists trg_calendar_events_updated_at on public.calendar_events;
create trigger trg_calendar_events_updated_at
  before update on public.calendar_events
  for each row execute function public.set_updated_at();

alter table public.calendar_events enable row level security;
create policy "Users manage own calendar_events"
  on public.calendar_events for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 6. Habits & Habit Logs
-- ----------------------------------------------------------------------------
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null default 'Wellness',
  schedule_days jsonb not null default '[0,1,2,3,4,5,6]'::jsonb,
  target_per_week integer not null default 7 check (target_per_week between 1 and 7),
  color text not null default '#6b8e6e',
  icon text not null default 'sparkles',
  archived boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_habits_user on public.habits(user_id, archived);

drop trigger if exists trg_habits_updated_at on public.habits;
create trigger trg_habits_updated_at
  before update on public.habits
  for each row execute function public.set_updated_at();

alter table public.habits enable row level security;
create policy "Users manage own habits"
  on public.habits for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  log_date date not null,
  completed boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (habit_id, log_date)
);

create index if not exists idx_habit_logs_user_date on public.habit_logs(user_id, log_date);

drop trigger if exists trg_habit_logs_updated_at on public.habit_logs;
create trigger trg_habit_logs_updated_at
  before update on public.habit_logs
  for each row execute function public.set_updated_at();

alter table public.habit_logs enable row level security;
create policy "Users manage own habit_logs"
  on public.habit_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 7. Module Items (College, Social Media, Career, Reading, Custom Modules)
-- ----------------------------------------------------------------------------
create table if not exists public.module_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id uuid not null references public.life_modules(id) on delete cascade,
  item_type text not null default 'item',
  title text not null,
  status text not null default 'active',
  due_date date,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_module_items_user_mod on public.module_items(user_id, module_id);

drop trigger if exists trg_module_items_updated_at on public.module_items;
create trigger trg_module_items_updated_at
  before update on public.module_items
  for each row execute function public.set_updated_at();

alter table public.module_items enable row level security;
create policy "Users manage own module_items"
  on public.module_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 8. Finance Records
-- ----------------------------------------------------------------------------
create table if not exists public.finance_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  record_type text not null check (record_type in ('expense', 'income', 'budget', 'savings_goal')),
  title text not null,
  amount numeric(12,2) not null default 0,
  target_amount numeric(12,2),
  category text not null default 'General',
  record_date date not null default current_date,
  notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_finance_records_user_date on public.finance_records(user_id, record_date);

drop trigger if exists trg_finance_records_updated_at on public.finance_records;
create trigger trg_finance_records_updated_at
  before update on public.finance_records
  for each row execute function public.set_updated_at();

alter table public.finance_records enable row level security;
create policy "Users manage own finance_records"
  on public.finance_records for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 9. Manifesting Vision Boards & Elements
-- ----------------------------------------------------------------------------
create table if not exists public.vision_boards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'My Vision Board',
  description text not null default '',
  categories jsonb not null default '["Education","Career","Financial goals","Travel","Personal growth","Lifestyle","Relationships","Experiences"]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_vision_boards_user on public.vision_boards(user_id);

drop trigger if exists trg_vision_boards_updated_at on public.vision_boards;
create trigger trg_vision_boards_updated_at
  before update on public.vision_boards
  for each row execute function public.set_updated_at();

alter table public.vision_boards enable row level security;
create policy "Users manage own vision_boards"
  on public.vision_boards for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.vision_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  board_id uuid not null references public.vision_boards(id) on delete cascade,
  item_type text not null default 'goal' check (item_type in ('image', 'goal', 'affirmation', 'quote', 'text')),
  title text not null default '',
  content text not null default '',
  image_url text,
  category text not null default 'Personal growth',
  goal_id uuid references public.goals(id) on delete set null,
  pos_x numeric not null default 40,
  pos_y numeric not null default 40,
  width numeric not null default 260,
  height numeric not null default 220,
  z_index integer not null default 1,
  style_meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_vision_items_board on public.vision_items(user_id, board_id);

drop trigger if exists trg_vision_items_updated_at on public.vision_items;
create trigger trg_vision_items_updated_at
  before update on public.vision_items
  for each row execute function public.set_updated_at();

alter table public.vision_items enable row level security;
create policy "Users manage own vision_items"
  on public.vision_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 10. Brain Dump & Notes
-- ----------------------------------------------------------------------------
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  content text not null default '',
  category text not null default 'quick',
  is_pinned boolean not null default false,
  is_brain_dump boolean not null default false,
  tags jsonb not null default '[]'::jsonb,
  converted_task_id uuid references public.tasks(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notes_user on public.notes(user_id, is_pinned, updated_at desc);

drop trigger if exists trg_notes_updated_at on public.notes;
create trigger trg_notes_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

alter table public.notes enable row level security;
create policy "Users manage own notes"
  on public.notes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 11. Focus Sessions
-- ----------------------------------------------------------------------------
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  task_title text not null default 'Deep Focus',
  duration_minutes integer not null default 25,
  completed_minutes integer not null default 0,
  ambience text not null default 'ambient',
  completed boolean not null default false,
  started_at timestamptz not null default timezone('utc', now()),
  ended_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_focus_sessions_user on public.focus_sessions(user_id, started_at desc);

drop trigger if exists trg_focus_sessions_updated_at on public.focus_sessions;
create trigger trg_focus_sessions_updated_at
  before update on public.focus_sessions
  for each row execute function public.set_updated_at();

alter table public.focus_sessions enable row level security;
create policy "Users manage own focus_sessions"
  on public.focus_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 12. Achievements
-- ----------------------------------------------------------------------------
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_key text not null,
  title text not null,
  description text not null default '',
  unlocked_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, badge_key)
);

alter table public.achievements enable row level security;
create policy "Users manage own achievements"
  on public.achievements for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 13. Storage Bucket for Vision Board Image Uploads
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('vision-board-images', 'vision-board-images', true)
on conflict (id) do nothing;

create policy "Users upload own vision board images"
  on storage.objects for insert
  with check (
    bucket_id = 'vision-board-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users read own vision board images"
  on storage.objects for select
  using (
    bucket_id = 'vision-board-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users delete own vision board images"
  on storage.objects for delete
  using (
    bucket_id = 'vision-board-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ----------------------------------------------------------------------------
-- 14. Enable Realtime Cross-Device Sync
-- ----------------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles', 'life_modules', 'goals', 'tasks', 'calendar_events',
    'habits', 'habit_logs', 'module_items', 'finance_records',
    'vision_boards', 'vision_items', 'notes', 'focus_sessions', 'achievements'
  ] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    exception when duplicate_object then
      null;
    end;
  end loop;
end $$;
