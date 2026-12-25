import { useState } from 'react';
import {
  LogOut,
  Palette,
  RefreshCw,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { THEMES } from '../themes/themes';
import { ThemeGallery } from '../components/ThemeGallery';
import { ThemePageHeader } from '../components/ThemePageHeader';
import type { MotivationalStyle, ThemeId, WeekStartDay } from '../types/kaizen';

export function SettingsPage() {
  const { user, signOut, sendPasswordReset } = useAuth();
  const { profile, activeTheme, updateProfile, applyTheme, restorePreviousTheme } =
    useWorkspace();
  const [section, setSection] = useState<'appearance' | 'preferences' | 'account'>('appearance');
  const [themeConfirmedMsg, setThemeConfirmedMsg] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  if (!profile) return null;

  const currentThemeDef = THEMES[activeTheme];
  const previousThemeDef = profile.previous_theme ? THEMES[profile.previous_theme] : null;

  const handleApplyTheme = (themeId: ThemeId) => {
    applyTheme(themeId);
    setThemeConfirmedMsg(`Your world is ready — ${THEMES[themeId].name} applied.`);
    window.setTimeout(() => setThemeConfirmedMsg(null), 5000);
  };

  const handleRestorePrevious = () => {
    if (!profile.previous_theme) return;
    const targetName = THEMES[profile.previous_theme].name;
    restorePreviousTheme();
    setThemeConfirmedMsg(`Restored previous theme: ${targetName}.`);
    window.setTimeout(() => setThemeConfirmedMsg(null), 5000);
  };

  const handleResetPassword = async () => {
    if (!user?.email) return;
    const res = await sendPasswordReset(user.email);
    setResetMessage(res.error ? res.error : `Password reset link sent to ${user.email}.`);
  };

  return (
    <div className="space-y-6">
      <ThemePageHeader
        title="Settings & World Customisation"
        subtitle="Switch between all 21 worlds anytime without altering your tasks, modules, or history."
        eyebrow="Appearance · Preferences · Account"
        rightSlot={
          <div className="p-1 rounded-xl border border-[var(--kz-border)] bg-[var(--kz-bg-elevated)] inline-flex">
            <button
              type="button"
              onClick={() => setSection('appearance')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                section === 'appearance'
                  ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                  : 'text-[var(--kz-text-muted)]'
              }`}
            >
              <Palette className="w-3.5 h-3.5" /> Appearance &amp; Themes
            </button>
            <button
              type="button"
              onClick={() => setSection('preferences')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                section === 'preferences'
                  ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                  : 'text-[var(--kz-text-muted)]'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" /> Workspace
            </button>
            <button
              type="button"
              onClick={() => setSection('account')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                section === 'account'
                  ? 'bg-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                  : 'text-[var(--kz-text-muted)]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" /> Account
            </button>
          </div>
        }
      />

      {/* SETTINGS -> APPEARANCE -> THEMES */}
      {section === 'appearance' && (
        <div className="space-y-6">
          {/* Current Theme Summary & Accessibility */}
          <div className="kz-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="text-xs uppercase tracking-widest text-[var(--kz-accent)] font-semibold">
                Settings → Appearance → Themes · Active World
              </div>
              <h2 className="kz-font-display text-2xl font-bold">
                {currentThemeDef.number} · {currentThemeDef.name}
              </h2>
              <p className="text-xs text-[var(--kz-text-muted)] max-w-2xl">
                {currentThemeDef.description}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.decorative_effects_enabled !== false}
                    onChange={(e) =>
                      updateProfile({ decorative_effects_enabled: e.target.checked }, false)
                    }
                  />
                  <Wand2 className="w-3.5 h-3.5 text-[var(--kz-accent)]" />
                  Enable decorative illustrations &amp; completion particles
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {previousThemeDef && previousThemeDef.id !== activeTheme && (
                <button
                  type="button"
                  onClick={handleRestorePrevious}
                  className="px-4 py-2 rounded-xl border border-[var(--kz-border)] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restore Previous ({previousThemeDef.name})
                </button>
              )}
            </div>
          </div>

          <ThemeGallery
            selectedThemeId={activeTheme}
            onSelectTheme={handleApplyTheme}
            confirmationText={themeConfirmedMsg}
          />
        </div>
      )}

      {/* WORKSPACE PREFERENCES */}
      {section === 'preferences' && (
        <section className="kz-card p-6 space-y-4">
          <h2 className="kz-font-display text-xl font-semibold">Workspace Preferences</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Display Name</label>
              <input
                type="text"
                value={profile.display_name}
                onChange={(e) => updateProfile({ display_name: e.target.value }, true)}
                className="kz-input w-full px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--kz-text-muted)] block mb-1">
                Daily Task Target
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={profile.daily_task_target}
                onChange={(e) =>
                  updateProfile({ daily_task_target: Number(e.target.value) || 5 }, true)
                }
                className="kz-input w-full px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--kz-text-muted)] block mb-1">
                Week Starts On
              </label>
              <select
                value={profile.week_start_day}
                onChange={(e) =>
                  updateProfile({ week_start_day: e.target.value as WeekStartDay }, false)
                }
                className="kz-input w-full px-3.5 py-2 text-sm"
              >
                <option value="monday">Monday</option>
                <option value="sunday">Sunday</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[var(--kz-text-muted)] block mb-1">
                Motivational Style
              </label>
              <select
                value={profile.motivational_style}
                onChange={(e) =>
                  updateProfile(
                    { motivational_style: e.target.value as MotivationalStyle },
                    false
                  )
                }
                className="kz-input w-full px-3.5 py-2 text-sm"
              >
                <option value="gentle">Gentle &amp; Encouraging</option>
                <option value="energetic">Energetic &amp; Upbeat</option>
                <option value="poetic">Poetic &amp; Reflective</option>
                <option value="minimal">Minimal &amp; Crisp</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={profile.gamification_enabled}
                onChange={(e) =>
                  updateProfile({ gamification_enabled: e.target.checked }, false)
                }
              />
              <Sparkles className="w-4 h-4 text-[var(--kz-accent)]" />
              Enable XP, Achievements &amp; Milestone Celebrations
            </label>

            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={profile.sound_enabled}
                onChange={(e) => updateProfile({ sound_enabled: e.target.checked }, false)}
              />
              <Volume2 className="w-4 h-4 text-[var(--kz-accent)]" />
              Enable Subtle Completion Chimes
            </label>
          </div>
        </section>
      )}

      {/* ACCOUNT & SECURITY */}
      {section === 'account' && (
        <section className="kz-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[var(--kz-accent)]" />
            <h2 className="kz-font-display text-xl font-semibold">Account &amp; Security</h2>
          </div>
          <p className="text-xs text-[var(--kz-text-muted)]">
            Signed in as <strong>{user?.email}</strong>. All workspace records are private and
            enforced by Supabase Row Level Security.
          </p>
          {resetMessage && <p className="text-xs text-[var(--kz-accent)]">{resetMessage}</p>}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleResetPassword}
              className="px-4 py-2 rounded-xl border border-[var(--kz-border)] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--kz-surface-hover)] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Send Password Reset Email
            </button>
            <button
              type="button"
              onClick={() => updateProfile({ onboarding_completed: false }, false)}
              className="px-4 py-2 rounded-xl border border-[var(--kz-border)] text-xs font-semibold hover:bg-[var(--kz-surface-hover)] cursor-pointer"
            >
              Re-run Onboarding Wizard
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="px-4 py-2 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-rose-500/25 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Log Out
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
