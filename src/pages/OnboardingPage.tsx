import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Database,
  KeyRound,
  Layers,
  Lock,
  Mail,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { THEME_LIST } from '../themes/themes';
import { ThemeBackdrop, ThemeMiniPreview } from '../components/ThemeDecorations';
import { ThemeAmbientMotion } from '../components/ThemeAmbientMotion';
import { ThemeGallery } from '../components/ThemeGallery';
import type { MotivationalStyle, ThemeId, WeekStartDay } from '../types/kaizen';

const MODULE_OPTIONS = [
  { slug: 'college', label: 'College & Academics', desc: 'Timetable, attendance, assignments & exams' },
  { slug: 'social', label: 'Social Media & Content', desc: 'Reels, captions, filming & posting calendar' },
  { slug: 'career', label: 'Career & Skills', desc: 'Courses, certs, coding & portfolio projects' },
  { slug: 'finance', label: 'Finance & Budgets', desc: 'Expenses, monthly budgets & savings goals' },
  { slug: 'reading', label: 'Reading & Learning', desc: 'Reading lists, progress & takeaways' },
  { slug: 'goals', label: 'Goals & Projects', desc: 'Short & long-term milestones' },
];

export function OnboardingPage() {
  const {
    user,
    supabaseConfigured,
    passwordRecoveryMode,
    enterLocalMode,
    signIn,
    signUp,
    sendPasswordReset,
    updatePassword,
  } = useAuth();
  const {
    profile,
    activeTheme,
    setPreviewTheme,
    updateProfile,
    lifeModules,
    upsertModule,
  } = useWorkspace();

  // Determine starting step: if already signed in and onboarding not done, jump to Step 3 (Choose Your World)
  const [step, setStep] = useState<number>(() => (user ? 3 : 1));
  const [authMode, setAuthMode] = useState<'register' | 'login' | 'forgot'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Personalisation state
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>(activeTheme);
  const [worldReadyMsg, setWorldReadyMsg] = useState<string | null>(null);
  const [prefName, setPrefName] = useState('');
  const [selectedModules, setSelectedModules] = useState<string[]>([
    'college',
    'social',
    'career',
    'finance',
    'reading',
    'goals',
  ]);
  const [dailyTarget, setDailyTarget] = useState(5);
  const [weekStart, setWeekStart] = useState<WeekStartDay>('monday');
  const [motStyle, setMotStyle] = useState<MotivationalStyle>('gentle');

  useEffect(() => {
    if (user && step === 2) {
      setStep(3);
    }
  }, [user, step]);

  useEffect(() => {
    if (profile) {
      setSelectedTheme(profile.active_theme);
      setPrefName(profile.display_name || '');
      if (profile.selected_modules?.length) setSelectedModules(profile.selected_modules);
      setDailyTarget(profile.daily_task_target || 5);
      setWeekStart(profile.week_start_day || 'monday');
      setMotStyle(profile.motivational_style || 'gentle');
    }
  }, [profile]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);
    setAuthBusy(true);

    try {
      if (authMode === 'register') {
        const res = await signUp(email.trim(), password, displayName.trim());
        if (res.error) setAuthError(res.error);
        else if (res.needsEmailConfirmation) {
          setAuthInfo(
            'Account created! Please check your inbox and verify your email, then log in.'
          );
          setAuthMode('login');
        } else {
          setPrefName(displayName.trim() || email.split('@')[0]);
          setStep(3);
        }
      } else if (authMode === 'login') {
        const res = await signIn(email.trim(), password);
        if (res.error) setAuthError(res.error);
      } else {
        const res = await sendPasswordReset(email.trim());
        if (res.error) setAuthError(res.error);
        else setAuthInfo('Password reset link sent! Check your email inbox.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    const res = await updatePassword(newPassword);
    setAuthBusy(false);
    if (res.error) setAuthError(res.error);
    else setAuthInfo('Password updated successfully!');
  };

  const handlePreviewTheme = (themeId: ThemeId) => {
    setSelectedTheme(themeId);
    setPreviewTheme(themeId);
    setWorldReadyMsg('Your world is ready.');
    if (profile) {
      updateProfile({ active_theme: themeId }, false);
    }
  };

  const finishOnboarding = () => {
    if (profile) {
      updateProfile(
        {
          active_theme: selectedTheme,
          display_name: prefName.trim() || profile.display_name || 'Friend',
          selected_modules: selectedModules,
          daily_task_target: dailyTarget,
          week_start_day: weekStart,
          motivational_style: motStyle,
          onboarding_completed: true,
        },
        false
      );
      // Sync enabled state on lifeModules
      lifeModules.forEach((mod) => {
        const shouldEnable = selectedModules.includes(mod.slug);
        if (mod.enabled !== shouldEnable) {
          upsertModule({ id: mod.id, enabled: shouldEnable }, false);
        }
      });
    }
  };

  if (passwordRecoveryMode) {
    return (
      <div
        data-theme={activeTheme}
        className="kz-theme-root min-h-screen flex items-center justify-center p-6 relative"
      >
        <ThemeBackdrop theme={activeTheme} />
        <div className="kz-card w-full max-w-md p-7 relative z-10 space-y-4">
          <KeyRound className="w-8 h-8 text-[var(--kz-accent)]" />
          <h1 className="kz-font-display text-2xl font-semibold">Reset Your Password</h1>
          <form onSubmit={handlePasswordUpdate} className="space-y-3">
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password (min 6 chars)"
              className="kz-input w-full px-3.5 py-2.5 text-sm"
            />
            {authError && <p className="text-xs text-rose-400">{authError}</p>}
            {authInfo && <p className="text-xs text-emerald-400">{authInfo}</p>}
            <button
              type="submit"
              disabled={authBusy}
              className="kz-btn-primary w-full py-2.5 text-sm font-semibold cursor-pointer"
            >
              {authBusy ? 'Updating...' : 'Save New Password'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div
      data-theme={selectedTheme}
      className="kz-theme-root min-h-screen flex flex-col relative overflow-x-hidden"
    >
      <ThemeBackdrop theme={selectedTheme} />
      <ThemeAmbientMotion theme={selectedTheme} />

      {/* Top progress header */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-6 pt-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[var(--kz-accent)] text-[var(--kz-accent-text)] flex items-center justify-center font-bold kz-font-display">
            K
          </div>
          <div>
            <span className="kz-font-display text-xl font-semibold tracking-tight">KaiZen</span>
            <span className="hidden sm:inline text-xs text-[var(--kz-text-muted)] ml-2.5">
              Personalised Life &amp; Productivity Workspace
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4].map((s) => (
            <span
              key={s}
              className={`h-2 rounded-full transition-all ${
                step === s
                  ? 'w-7 bg-[var(--kz-accent)]'
                  : step > s
                    ? 'w-3 bg-[var(--kz-accent)] opacity-60'
                    : 'w-2 bg-[var(--kz-border-strong)]'
              }`}
            />
          ))}
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex items-center">
        <AnimatePresence mode="wait">
          {/* STEP 1: WELCOME */}
          {step === 1 && (
            <motion.section
              key="step1"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="grid lg:grid-cols-12 gap-8 items-center w-full"
            >
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--kz-accent-soft)] text-[var(--kz-accent)]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Plan your life, enjoy making progress
                </span>
                <h1 className="kz-font-display text-4xl sm:text-5xl font-bold leading-[1.12]">
                  Your entire life, organised in a world built for you.
                </h1>
                <p className="text-base text-[var(--kz-text-muted)] leading-relaxed">
                  KaiZen blends intelligent daily, weekly &amp; monthly planning with customisable life
                  modules, manifestation vision boards, habit rhythms, brain dumps, Focus Mode, and
                  Tomorrow&apos;s Blueprint AI — wrapped in 21 handcrafted visual worlds.
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    'College & Career',
                    'AI Next-Day Blueprint',
                    'Vision Boards',
                    'Daily Glow Progress',
                    'Cloud & Offline Sync',
                  ].map((pill) => (
                    <span
                      key={pill}
                      className="px-3 py-1 rounded-full text-xs border border-[var(--kz-border)] bg-[var(--kz-surface)]"
                    >
                      {pill}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(user ? 3 : 2)}
                    className="kz-btn-primary px-6 py-3 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    {user ? 'Choose Your World' : 'Get Started'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setStep(2);
                    }}
                    className="px-5 py-3 rounded-xl border border-[var(--kz-border)] bg-[var(--kz-surface)] text-sm font-medium hover:bg-[var(--kz-surface-hover)] cursor-pointer"
                  >
                    I already have an account
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-3">
                <div className="kz-card p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--kz-text-muted)]">
                      Preview a KaiZen World
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {THEME_LIST.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handlePreviewTheme(t.id)}
                          title={t.name}
                          className={`w-5 h-5 rounded-full border-2 transition cursor-pointer ${
                            selectedTheme === t.id
                              ? 'scale-115 border-[var(--kz-text)]'
                              : 'border-transparent opacity-75 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: t.palette[1] }}
                        />
                      ))}
                    </div>
                  </div>
                  <ThemeMiniPreview themeId={selectedTheme} />
                </div>
              </div>
            </motion.section>
          )}

          {/* STEP 2: ACCOUNT CREATION / LOGIN */}
          {step === 2 && (
            <motion.section
              key="step2"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="w-full max-w-lg mx-auto"
            >
              <div className="kz-card p-7 space-y-5">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-[var(--kz-text-muted)] inline-flex items-center gap-1 hover:text-[var(--kz-text)] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>

                <div>
                  <h2 className="kz-font-display text-2xl font-semibold">
                    {authMode === 'register'
                      ? 'Create your private KaiZen account'
                      : authMode === 'login'
                        ? 'Welcome back to KaiZen'
                        : 'Reset your password'}
                  </h2>
                  <p className="text-xs text-[var(--kz-text-muted)] mt-1">
                    Every workspace is secured with Supabase Auth and Row Level Security.
                  </p>
                </div>

                {!supabaseConfigured && (
                  <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs space-y-2.5">
                    <div className="flex items-center gap-2 font-semibold text-amber-500">
                      <Database className="w-4 h-4" />
                      Supabase credentials not configured yet
                    </div>
                    <p className="text-[var(--kz-text-muted)]">
                      Cloud accounts require <code className="font-mono">VITE_SUPABASE_URL</code>{' '}
                      and <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in{' '}
                      <code className="font-mono">.env</code>. Meanwhile, you can use the entire
                      KaiZen workspace right now in Local Browser Mode:
                    </p>
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          enterLocalMode(displayName || 'Friend', email || 'local@kaizen.app');
                          setPrefName(displayName.trim() || 'Friend');
                          setStep(3);
                        }}
                        className="kz-btn-primary px-3.5 py-2 text-xs font-semibold cursor-pointer"
                      >
                        Enter Full Workspace in Local Mode →
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="underline font-medium text-[var(--kz-accent)] cursor-pointer px-2 py-1"
                      >
                        Or preview the 21 Worlds
                      </button>
                    </div>
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                  {authMode === 'register' && (
                    <div>
                      <label className="text-xs text-[var(--kz-text-muted)] block mb-1">
                        Display Name
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 absolute left-3 top-3 text-[var(--kz-text-muted)]" />
                        <input
                          type="text"
                          required
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="How should KaiZen greet you?"
                          className="kz-input w-full pl-9 pr-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="text-xs text-[var(--kz-text-muted)] block mb-1">Email</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3 top-3 text-[var(--kz-text-muted)]" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="kz-input w-full pl-9 pr-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  {authMode !== 'forgot' && (
                    <div>
                      <label className="text-xs text-[var(--kz-text-muted)] block mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 absolute left-3 top-3 text-[var(--kz-text-muted)]" />
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="At least 6 characters"
                          className="kz-input w-full pl-9 pr-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  {authError && (
                    <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-lg p-2.5">
                      {authError}
                    </p>
                  )}
                  {authInfo && (
                    <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded-lg p-2.5">
                      {authInfo}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authBusy || !supabaseConfigured}
                    className="kz-btn-primary w-full py-2.5 text-sm font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {authBusy
                      ? 'Please wait...'
                      : authMode === 'register'
                        ? 'Create Account'
                        : authMode === 'login'
                          ? 'Log In'
                          : 'Send Reset Email'}
                  </button>
                </form>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--kz-text-muted)] pt-2 border-t border-[var(--kz-border)]">
                  {authMode === 'register' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError(null);
                      }}
                      className="hover:text-[var(--kz-text)] underline cursor-pointer"
                    >
                      Already have an account? Log in
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('register');
                        setAuthError(null);
                      }}
                      className="hover:text-[var(--kz-text)] underline cursor-pointer"
                    >
                      Need an account? Sign up
                    </button>
                  )}
                  {authMode !== 'forgot' && (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('forgot');
                        setAuthError(null);
                      }}
                      className="hover:text-[var(--kz-text)] underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
              </div>
            </motion.section>
          )}

          {/* STEP 3: CHOOSE YOUR WORLD */}
          {step === 3 && (
            <motion.section
              key="step3"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="w-full space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-widest text-[var(--kz-accent)] font-semibold">
                    Step 3 · Choose Your World
                  </span>
                  <h2 className="kz-font-display text-3xl sm:text-4xl font-bold mt-1">
                    Choose your world.
                  </h2>
                  <p className="text-sm text-[var(--kz-text-muted)] mt-1">
                    Your workspace should feel like you. Pick an aesthetic that makes you excited
                    to get things done.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setStep(user ? 4 : 2)}
                    className="kz-btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    {user ? 'Continue to Personalisation' : 'Create Account to Save'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <ThemeGallery
                selectedThemeId={selectedTheme}
                onSelectTheme={handlePreviewTheme}
                confirmationText={worldReadyMsg}
              />
            </motion.section>
          )}

          {/* STEP 4: PERSONALISATION */}
          {step === 4 && (
            <motion.section
              key="step4"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="w-full max-w-3xl mx-auto"
            >
              <div className="kz-card p-7 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-[var(--kz-accent)] font-semibold">
                      Step 4 · Personalisation
                    </span>
                    <h2 className="kz-font-display text-2xl font-bold mt-1">
                      Tailor KaiZen to your rhythm
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={finishOnboarding}
                    className="text-xs text-[var(--kz-text-muted)] underline hover:text-[var(--kz-text)] cursor-pointer"
                  >
                    Skip &amp; configure later
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-[var(--kz-text-muted)] block mb-1">
                      Preferred Display Name
                    </label>
                    <input
                      type="text"
                      value={prefName}
                      onChange={(e) => setPrefName(e.target.value)}
                      placeholder="Your name"
                      className="kz-input w-full px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[var(--kz-text-muted)] block mb-1">
                      Daily Task Target
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={dailyTarget}
                      onChange={(e) => setDailyTarget(Number(e.target.value) || 5)}
                      className="kz-input w-full px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[var(--kz-text-muted)] block mb-1">
                      Week Starts On
                    </label>
                    <select
                      value={weekStart}
                      onChange={(e) => setWeekStart(e.target.value as WeekStartDay)}
                      className="kz-input w-full px-3.5 py-2.5 text-sm"
                    >
                      <option value="monday">Monday</option>
                      <option value="sunday">Sunday</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-[var(--kz-text-muted)] block mb-1">
                      Motivational Message Style
                    </label>
                    <select
                      value={motStyle}
                      onChange={(e) => setMotStyle(e.target.value as MotivationalStyle)}
                      className="kz-input w-full px-3.5 py-2.5 text-sm"
                    >
                      <option value="gentle">Gentle &amp; Encouraging</option>
                      <option value="energetic">Energetic &amp; Upbeat</option>
                      <option value="poetic">Poetic &amp; Reflective</option>
                      <option value="minimal">Minimal &amp; Crisp</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[var(--kz-text-muted)] flex items-center gap-1.5 mb-2.5">
                    <Layers className="w-3.5 h-3.5" /> Select Life Modules to Start With
                  </label>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {MODULE_OPTIONS.map((m) => {
                      const active = selectedModules.includes(m.slug);
                      return (
                        <button
                          key={m.slug}
                          type="button"
                          onClick={() =>
                            setSelectedModules((prev) =>
                              prev.includes(m.slug)
                                ? prev.filter((s) => s !== m.slug)
                                : [...prev, m.slug]
                            )
                          }
                          className={`text-left p-3 rounded-xl border transition cursor-pointer flex items-start gap-2.5 ${
                            active
                              ? 'border-[var(--kz-accent)] bg-[var(--kz-accent-soft)]'
                              : 'border-[var(--kz-border)] hover:bg-[var(--kz-surface-hover)]'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center border shrink-0 ${
                              active
                                ? 'bg-[var(--kz-accent)] border-[var(--kz-accent)] text-[var(--kz-accent-text)]'
                                : 'border-[var(--kz-border-strong)]'
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                          </span>
                          <div>
                            <div className="text-sm font-medium">{m.label}</div>
                            <div className="text-xs text-[var(--kz-text-muted)]">{m.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-4 py-2 rounded-xl border border-[var(--kz-border)] text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back to Themes
                  </button>
                  <button
                    type="button"
                    onClick={finishOnboarding}
                    className="kz-btn-primary px-6 py-2.5 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    Enter My KaiZen Workspace
                    <Sparkles className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
