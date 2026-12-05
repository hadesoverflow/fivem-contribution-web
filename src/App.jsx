import React from 'react';
import { AppProvider } from './context/AppContext';
import { useApp } from './hooks/useApp';
import { MainLayout } from './components/layout/MainLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ContributionsPage } from './pages/ContributionsPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { EventsPage } from './pages/EventsPage';
import { WeaponsPage } from './pages/WeaponsPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { UsersPage } from './pages/UsersPage';
import { HistoryPage } from './pages/HistoryPage';
import { ProfilePage } from './pages/ProfilePage';

function AppRoutes() {
  const { session, currentUser, isStaff, page } = useApp();

  if (!session || !currentUser) {
    return <LoginPage />;
  }

  return (
    <MainLayout>
      {page === 'dashboard' && <DashboardPage />}
      {['contributions', 'myreports'].includes(page) && <ContributionsPage />}
      {page === 'leaderboard' && <LeaderboardPage />}
      {page === 'events' && <EventsPage />}
      {page === 'weapons' && isStaff && <WeaponsPage />}
      {page === 'statistics' && isStaff && <StatisticsPage />}
      {page === 'users' && isStaff && <UsersPage />}
      {page === 'history' && <HistoryPage />}
      {page === 'profile' && <ProfilePage />}
    </MainLayout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}
