import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell.jsx';
import { Loading, ToastProvider } from './components/ui/index.jsx';
import { SettingsProvider } from './data/settings.jsx';
import { DataProvider, useData } from './data/store.jsx';
import { endSession, getSession } from './data/session.js';
import { MODULES } from './content/index.js';
import { computeMastery } from './data/selectors/mastery.js';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';

const RoadmapPage = lazy(() => import('./pages/RoadmapPage.jsx'));
const TopicPage = lazy(() => import('./pages/TopicPage.jsx'));
const LearnPage = lazy(() => import('./pages/LearnPage.jsx'));
const LessonPage = lazy(() => import('./pages/LessonPage.jsx'));
const AssessmentPage = lazy(() => import('./pages/AssessmentPage.jsx'));
const PracticePage = lazy(() => import('./pages/PracticePage.jsx'));
const ProblemPage = lazy(() => import('./pages/ProblemPage.jsx'));
const SolutionsPage = lazy(() => import('./pages/SolutionsPage.jsx'));
const PlaygroundPage = lazy(() => import('./pages/PlaygroundPage.jsx'));
const RevisionPage = lazy(() => import('./pages/RevisionPage.jsx'));
const NotesPage = lazy(() => import('./pages/NotesPage.jsx'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage.jsx'));
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

/** Persists the evidence-based mastery status of each topic whenever it changes. */
function MasterySync() {
  const { data, actions } = useData();
  useEffect(() => {
    if (!data) return;
    for (const m of MODULES) {
      const r = computeMastery(m.topicId, data);
      if (!r || r.status === 'not-started') continue;
      actions.syncTopicStatus(m.topicId, r.status, r.met);
    }
  }, [data, actions]);
  return null;
}

function DataGate({ children }) {
  const { status, error, retry, useLocalFallback, backend } = useData();
  if (status === 'loading') return <Loading label="Loading your progress…" />;
  if (status === 'error') {
    return (
      <div className="page">
        <div className="card" style={{ maxWidth: 640 }}>
          <h2 className="mb-2">Could not load your progress</h2>
          <p className="small">
            The {backend === 'supabase' ? 'Supabase' : 'local'} storage returned an error:
          </p>
          <pre className="console">{error}</pre>
          <p className="small mt-3">
            If Supabase is not set up yet, run <code>supabase/schema.sql</code> and <code>supabase/seed.sql</code> in the SQL editor (see README).
          </p>
          <div className="row mt-3">
            <button type="button" className="btn btn-primary" onClick={retry}>
              Retry
            </button>
            {backend === 'supabase' && (
              <button type="button" className="btn" onClick={useLocalFallback}>
                Use this browser's storage for now
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
  return children;
}

function AuthedApp({ session, onSignOut }) {
  return (
    <DataProvider session={session}>
      <AppShell onSignOut={onSignOut}>
        <DataGate>
          <MasterySync />
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/roadmap" element={<RoadmapPage />} />
              <Route path="/topics/:topicId" element={<TopicPage />} />
              <Route path="/learn" element={<LearnPage />} />
              <Route path="/learn/:topicId" element={<LessonPage />} />
              <Route path="/learn/:topicId/assessment" element={<AssessmentPage />} />
              <Route path="/practice" element={<PracticePage />} />
              <Route path="/practice/:problemId" element={<ProblemPage />} />
              <Route path="/solutions" element={<SolutionsPage />} />
              <Route path="/solutions/:problemId" element={<SolutionsPage />} />
              <Route path="/playground" element={<PlaygroundPage />} />
              <Route path="/revision" element={<RevisionPage />} />
              <Route path="/notes" element={<NotesPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </DataGate>
      </AppShell>
    </DataProvider>
  );
}

export default function App() {
  const [session, setSession] = useState(getSession);
  const signOut = () => {
    endSession();
    setSession(null);
  };
  return (
    <SettingsProvider>
      <ToastProvider>
        {session ? (
          <AuthedApp session={session} onSignOut={signOut} />
        ) : (
          <Routes>
            <Route path="*" element={<LoginPage onLogin={setSession} />} />
          </Routes>
        )}
      </ToastProvider>
    </SettingsProvider>
  );
}
