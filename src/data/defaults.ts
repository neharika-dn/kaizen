import type { DashboardLayout, LifeModule, Profile, ThemeId } from '../types/kaizen';

export const DEFAULT_DASHBOARD_LAYOUT: DashboardLayout = {
  layoutMode: 'balanced',
  widgets: [
    { id: 'daily-glow', visible: true, order: 0 },
    { id: 'priority-tasks', visible: true, order: 1 },
    { id: 'upcoming-tasks', visible: true, order: 2 },
    { id: 'weekly-overview', visible: true, order: 3 },
    { id: 'habit-progress', visible: true, order: 4 },
    { id: 'monthly-preview', visible: true, order: 5 },
    { id: 'upcoming-deadlines', visible: true, order: 6 },
    { id: 'goals-overview', visible: true, order: 7 },
    { id: 'recent-notes', visible: true, order: 8 },
    { id: 'productivity-insights', visible: true, order: 9 },
  ],
};

export function buildDefaultProfile(userId: string, email: string | null, displayName = ''): Profile {
  return {
    id: userId,
    display_name: displayName || (email ? email.split('@')[0] : 'Friend'),
    email,
    active_theme: 'editorial-studio',
    previous_theme: null,
    decorative_effects_enabled: true,
    daily_task_target: 5,
    week_start_day: 'monday',
    motivational_style: 'gentle',
    gamification_enabled: true,
    sound_enabled: false,
    onboarding_completed: false,
    selected_modules: ['college', 'social', 'career', 'finance', 'reading', 'goals'],
    dashboard_layout: DEFAULT_DASHBOARD_LAYOUT,
    xp: 0,
  };
}

export function buildDefaultModules(userId: string, selectedSlugs?: string[]): LifeModule[] {
  const templates: Array<Omit<LifeModule, 'id' | 'user_id'>> = [
    {
      slug: 'college',
      name: 'College & Academics',
      description: 'Timetable, attendance tracker, assignments, exams & study sessions.',
      icon: 'graduation-cap',
      module_type: 'college',
      enabled: !selectedSlugs || selectedSlugs.includes('college'),
      sort_order: 0,
      custom_fields: [
        { id: 'course', label: 'Course', type: 'text' },
        { id: 'room', label: 'Room / Link', type: 'text' },
        { id: 'credits', label: 'Weight / Credits', type: 'number' },
      ],
    },
    {
      slug: 'social',
      name: 'Social Media & Content',
      description: 'Content calendar, reel ideas, filming & editing status, captions & collabs.',
      icon: 'video',
      module_type: 'social',
      enabled: !selectedSlugs || selectedSlugs.includes('social'),
      sort_order: 1,
      custom_fields: [
        { id: 'platform', label: 'Platform', type: 'select', options: ['Instagram', 'YouTube', 'TikTok', 'LinkedIn', 'Blog'] },
        { id: 'stage', label: 'Pipeline Stage', type: 'select', options: ['Idea', 'Scripting', 'Filming', 'Editing', 'Scheduled', 'Published'] },
        { id: 'caption', label: 'Caption / Hook', type: 'text' },
      ],
    },
    {
      slug: 'career',
      name: 'Career & Skills',
      description: 'Skills to learn, courses, certifications, coding practice & portfolio projects.',
      icon: 'briefcase',
      module_type: 'career',
      enabled: !selectedSlugs || selectedSlugs.includes('career'),
      sort_order: 2,
      custom_fields: [
        { id: 'track', label: 'Track', type: 'select', options: ['Skill', 'Course', 'Certification', 'Coding Practice', 'Portfolio'] },
        { id: 'hours', label: 'Hours Invested', type: 'number' },
      ],
    },
    {
      slug: 'finance',
      name: 'Finance & Budgets',
      description: 'Expense tracking, monthly budgets, savings goals & spending categories.',
      icon: 'wallet',
      module_type: 'finance',
      enabled: !selectedSlugs || selectedSlugs.includes('finance'),
      sort_order: 3,
      custom_fields: [],
    },
    {
      slug: 'reading',
      name: 'Reading & Learning',
      description: 'Reading lists, learning goals, page progress & key takeaways.',
      icon: 'book-open',
      module_type: 'reading',
      enabled: !selectedSlugs || selectedSlugs.includes('reading'),
      sort_order: 4,
      custom_fields: [
        { id: 'author', label: 'Author / Source', type: 'text' },
        { id: 'progress', label: 'Progress %', type: 'number' },
      ],
    },
    {
      slug: 'goals',
      name: 'Goals & Projects',
      description: 'Short-term & long-term aspirations, project milestones & progress tracking.',
      icon: 'target',
      module_type: 'goals',
      enabled: !selectedSlugs || selectedSlugs.includes('goals'),
      sort_order: 5,
      custom_fields: [],
    },
  ];

  return templates.map((t) => ({
    ...t,
    id: crypto.randomUUID(),
    user_id: userId,
  }));
}

export interface AchievementCatalogItem {
  badge_key: string;
  title: string;
  description: string;
  xp: number;
  icon: string;
}

export const ACHIEVEMENT_CATALOG: AchievementCatalogItem[] = [
  {
    badge_key: 'first_steps',
    title: 'First Steps',
    description: 'Completed your very first task in KaiZen.',
    xp: 25,
    icon: 'sparkles',
  },
  {
    badge_key: 'daily_glow_100',
    title: 'Daily Glow',
    description: 'Completed 100% of your scheduled tasks for a day.',
    xp: 60,
    icon: 'sun',
  },
  {
    badge_key: 'weekly_wins',
    title: 'Weekly Wins',
    description: 'Completed at least 10 tasks in your workspace.',
    xp: 80,
    icon: 'trophy',
  },
  {
    badge_key: 'focus_mode',
    title: 'Focus Mode',
    description: 'Completed a distraction-free focus session.',
    xp: 40,
    icon: 'flame',
  },
  {
    badge_key: 'goal_getter',
    title: 'Goal Getter',
    description: 'Reached 100% on a personal goal or project.',
    xp: 100,
    icon: 'target',
  },
  {
    badge_key: 'consistency_champion',
    title: 'Consistency Champion',
    description: 'Logged habits on 5 or more distinct days.',
    xp: 75,
    icon: 'award',
  },
  {
    badge_key: 'visionary',
    title: 'Visionary',
    description: 'Created and curated items on your Vision Board.',
    xp: 35,
    icon: 'stars',
  },
];

export const DEFAULT_CATEGORIES = [
  'Personal',
  'College',
  'Career',
  'Content',
  'Wellness',
  'Finance',
  'Reading',
  'Errands',
];

export const THEME_PREVIEW_STORAGE_KEY = 'kaizen_preview_theme';

export function getStoredPreviewTheme(): ThemeId {
  try {
    const val = localStorage.getItem(THEME_PREVIEW_STORAGE_KEY) as ThemeId | null;
    return val || 'editorial-studio';
  } catch {
    return 'editorial-studio';
  }
}
