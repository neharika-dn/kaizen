import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { WorkspaceProvider, useWorkspace } from './contexts/WorkspaceContext';
import { ThemeLoader } from './components/ThemeDecorations';
import { AppShell } from './components/AppShell';
import { OnboardingPage } from './pages/OnboardingPage';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const PlannerPage = lazy(() =>
  import('./pages/PlannerPage').then((m) => ({ default: m.PlannerPage }))
);
const TasksPage = lazy(() =>
  import('./pages/TasksPage').then((m) => ({ default: m.TasksPage }))
);
const CalendarPage = lazy(() =>
  import('./pages/CalendarPage').then((m) => ({ default: m.CalendarPage }))
);
const HabitsPage = lazy(() =>
  import('./pages/HabitsPage').then((m) => ({ default: m.HabitsPage }))
);
const ModulesPage = lazy(() =>
  import('./pages/ModulesPage').then((m) => ({ default: m.ModulesPage }))
);
const GoalsPage = lazy(() =>
  import('./pages/GoalsPage').then((m) => ({ default: m.GoalsPage }))
);
const VisionBoardPage = lazy(() =>
  import('./pages/VisionBoardPage').then((m) => ({ default: m.VisionBoardPage }))
);
const NotesPage = lazy(() =>
  import('./pages/NotesPage').then((m) => ({ default: m.NotesPage }))
);
const FocusModePage = lazy(() =>
  import('./pages/FocusModePage').then((m) => ({ default: m.FocusModePage }))
);
const AiAssistantPage = lazy(() =>
  import('./pages/AiAssistantPage').then((m) => ({ default: m.AiAssistantPage }))
);
const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

function RootRouter() {
  const { user, loading: authLoading, passwordRecoveryMode } = useAuth();
  const { loading: wsLoading, profile, activeTheme } = useWorkspace();

  if (authLoading || (user && wsLoading && !profile)) {
    return <ThemeLoader theme={activeTheme} />;
  }

  if (!user || passwordRecoveryMode || !profile?.onboarding_completed) {
    return <OnboardingPage />;
  }

  return (
    <Suspense fallback={<ThemeLoader theme={activeTheme} />}>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/habits" element={<HabitsPage />} />
          <Route path="/modules" element={<ModulesPage />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/vision-board" element={<VisionBoardPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/focus" element={<FocusModePage />} />
          <Route path="/ai" element={<AiAssistantPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <WorkspaceProvider>
          <BrowserRouter>
            <RootRouter />
          </BrowserRouter>
        </WorkspaceProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
