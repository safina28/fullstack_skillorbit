import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { ScrollToTop } from '../components/common/ScrollToTop';
import { AppShell } from '../components/layout/AppShell';
import { PublicLayout } from '../components/layout/PublicLayout';
import { AuthLayout } from '../features/auth/AuthLayout';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { ConnectionsPage } from '../features/connections/ConnectionsPage';
import { ExchangeMessagesPage } from '../features/exchanges/ExchangeMessagesPage';
import { ExchangeProgressPage } from '../features/exchanges/ExchangeProgressPage';
import { ExchangeWorkspacePage } from '../features/exchanges/ExchangeWorkspacePage';
import { MyExchangesPage } from '../features/exchanges/MyExchangesPage';
import { ScheduleSessionPage } from '../features/exchanges/ScheduleSessionPage';
import { SessionDetailsPage } from '../features/exchanges/SessionDetailsPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { ProfilePage } from '../features/profile/ProfilePage';
import { AboutPage } from '../features/public/AboutPage';
import { CommunityPage } from '../features/public/CommunityPage';
import { ContactPage } from '../features/public/ContactPage';
import { ExploreSkillsPage } from '../features/public/ExploreSkillsPage';
import { HomePage } from '../features/public/HomePage';
import { HowItWorksPage } from '../features/public/HowItWorksPage';
import { SkillDnaPage } from '../features/skills/SkillDnaPage';

function AppRoutes() {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <div key={location.pathname} className="route-enter">
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/explore" element={<ExploreSkillsPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/my-skills" element={<SkillDnaPage />} />
              <Route path="/connections" element={<ConnectionsPage />} />
              <Route path="/exchanges" element={<MyExchangesPage />} />
              <Route path="/exchanges/:exchangeId" element={<ExchangeWorkspacePage />} />
              <Route path="/exchanges/:exchangeId/messages" element={<ExchangeMessagesPage />} />
              <Route path="/exchanges/:exchangeId/progress" element={<ExchangeProgressPage />} />
              <Route path="/exchanges/:exchangeId/sessions/new" element={<ScheduleSessionPage />} />
              <Route path="/exchanges/:exchangeId/sessions/:sessionId" element={<SessionDetailsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
