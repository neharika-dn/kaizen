import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Bot,
  Calendar as CalendarIcon,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Flame,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Menu,
  NotebookPen,
  Plus,
  Settings,
  Sparkles,
  Target,
  Timer,
  X,
} from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { THEMES } from '../themes/themes';
import { SyncIndicator } from './SyncIndicator';
import { ThemeBackdrop } from './ThemeDecorations';
import { ThemeAmbientMotion } from './ThemeAmbientMotion';
import { QuickAddModal } from './QuickAddModal';
import { TaskDrawer } from './TaskDrawer';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/planner', label: 'My Planner', icon: LayoutGrid },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/calendar', label: 'Calendar', icon: CalendarIcon },
  { to: '/habits', label: 'Habits', icon: Flame },
  { to: '/modules', label: 'My Modules', icon: Layers },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/vision-board', label: 'Vision Board', icon: ImageIcon },
  { to: '/notes', label: 'Brain Dump & Notes', icon: NotebookPen },
  { to: '/focus', label: 'Focus Mode', icon: Timer },
  { to: '/ai', label: 'AI Assistant', icon: Bot },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export interface AppOutletContext {
  openTaskDrawer: (taskId: string) => void;
  openQuickAdd: (defaultDate?: string) => void;
}

export function AppShell() {
  const { activeTheme, profile, celebration, dismissCelebration } = useWorkspace();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddDate, setQuickAddDate] = useState<string | undefined>(undefined);
  const [drawerTaskId, setDrawerTaskId] = useState<string | null>(null);
  const location = useLocation();

  const openQuickAdd = (defaultDate?: string) => {
    setQuickAddDate(defaultDate);
    setQuickAddOpen(true);
  };

  return (
    <div
      data-theme={activeTheme}
      className="kz-theme-root min-h-screen flex relative"
    >
      <ThemeBackdrop
        theme={activeTheme}
        disabled={profile?.decorative_effects_enabled === false}
      />
      <ThemeAmbientMotion
        theme={activeTheme}
        disabled={profile?.decorative_effects_enabled === false}
      />

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen border-r border-[var(--kz-border)] bg-[var(--kz-surface)] backdrop-blur-md z-20 transition-all duration-300 ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        <div className="flex items-center justify-between px-4 h-16 border-b border-[var(--kz-border)]">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-xl bg-[var(--kz-accent)] text-[var(--kz-accent-text)] flex items-center justify-center font-bold kz-font-display shrink-0">
              {THEMES[activeTheme]?.completionGlyphs[0] || 'K'}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <span className="kz-font-display text-lg font-bold tracking-tight block leading-none truncate">
                  KaiZen
                </span>
                <span className="text-[10px] text-[var(--kz-text-muted)] truncate block mt-0.5">
                  {THEMES[activeTheme]?.name}
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg hover:bg-[var(--kz-surface-hover)] text-[var(--kz-text-muted)] cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'text-[var(--kz-accent-text)]'
                    : 'text-[var(--kz-text-muted)] hover:text-[var(--kz-text)] hover:bg-[var(--kz-surface-hover)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="kzActiveNav"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-[var(--kz-accent)] z-0"
                  />
                )}
                <Icon className="w-4 h-4 shrink-0 relative z-10" />
                {!collapsed && <span className="truncate relative z-10">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {!collapsed && profile?.gamification_enabled && (
          <div className="p-3 m-3 rounded-xl bg-[var(--kz-accent-soft)] border border-[var(--kz-border)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--kz-accent)]" />
              <span className="text-xs font-semibold">Level {Math.floor((profile.xp || 0) / 100) + 1}</span>
            </div>
            <span className="text-xs text-[var(--kz-text-muted)] font-mono">
              {profile.xp || 0} XP
            </span>
          </div>
        )}
      </aside>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-[var(--kz-surface-solid)] border-r border-[var(--kz-border)] z-50 lg:hidden flex flex-col"
            >
              <div className="flex items-center justify-between px-4 h-16 border-b border-[var(--kz-border)]">
                <span className="kz-font-display text-lg font-bold">KaiZen</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-lg hover:bg-[var(--kz-surface-hover)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto p-3 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                          isActive
                            ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                            : 'text-[var(--kz-text-muted)] hover:bg-[var(--kz-surface-hover)]'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </NavLink>
                  );
                })}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 border-b border-[var(--kz-border)] bg-[var(--kz-surface)] backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg hover:bg-[var(--kz-surface-hover)] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <SyncIndicator />
          </div>

          <div className="flex items-center gap-2.5">
            <NavLink
              to="/settings"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[var(--kz-border)] bg-[var(--kz-bg-elevated)] hover:bg-[var(--kz-surface-hover)] transition"
              title="Change visual world"
            >
              <span className="text-[var(--kz-accent)]">
                {THEMES[activeTheme]?.completionGlyphs[0]}
              </span>
              <span>{THEMES[activeTheme]?.name}</span>
            </NavLink>
            <button
              type="button"
              onClick={() => openQuickAdd()}
              className="kz-btn-primary px-3.5 py-2 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Quick Add</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet
            context={
              {
                openTaskDrawer: (id: string) => setDrawerTaskId(id),
                openQuickAdd,
              } satisfies AppOutletContext
            }
          />
        </main>
      </div>

      {/* Celebration Toast */}
      <AnimatePresence>
        {celebration && (
          <motion.div
            key={celebration.id}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            onClick={dismissCelebration}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 kz-card px-5 py-3 flex items-center gap-2.5 cursor-pointer border-[var(--kz-accent)]"
          >
            <Sparkles className="w-4 h-4 text-[var(--kz-accent)] shrink-0" />
            <span className="text-sm font-medium">{celebration.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <QuickAddModal
        open={quickAddOpen}
        defaultDate={quickAddDate}
        onClose={() => setQuickAddOpen(false)}
      />
      <TaskDrawer taskId={drawerTaskId} onClose={() => setDrawerTaskId(null)} />
    </div>
  );
}
