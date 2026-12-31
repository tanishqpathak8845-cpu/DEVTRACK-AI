import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import SubjectsPage from './pages/SubjectsPage';
import SubjectDetailPage from './pages/SubjectDetailPage';
import CompleteSyllabusPage from './pages/CompleteSyllabusPage';
import TopicDetailPage from './pages/TopicDetailPage';
import MentorPage from './pages/MentorPage';
import PlannerPage from './pages/PlannerPage';
import QuizzesPage from './pages/QuizzesPage';
import RevisionsPage from './pages/RevisionsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import AchievementsPage from './pages/AchievementsPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';

function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route path="/dashboard" element={<AppShell><DashboardPage /></AppShell>} />
      <Route path="/subjects" element={<AppShell><SubjectsPage /></AppShell>} />
      <Route path="/subjects/:slug" element={<AppShell><SubjectDetailPage /></AppShell>} />
      <Route path="/syllabus" element={<AppShell><CompleteSyllabusPage /></AppShell>} />
      <Route path="/topics/:id" element={<AppShell><TopicDetailPage /></AppShell>} />
      <Route path="/mentor" element={<AppShell><MentorPage /></AppShell>} />
      <Route path="/planner" element={<AppShell><PlannerPage /></AppShell>} />
      <Route path="/quizzes" element={<AppShell><QuizzesPage /></AppShell>} />
      <Route path="/revisions" element={<AppShell><RevisionsPage /></AppShell>} />
      <Route path="/analytics" element={<AppShell><AnalyticsPage /></AppShell>} />
      <Route path="/achievements" element={<AppShell><AchievementsPage /></AppShell>} />
      <Route path="/history" element={<AppShell><HistoryPage /></AppShell>} />
      <Route path="/settings" element={<AppShell><SettingsPage /></AppShell>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
