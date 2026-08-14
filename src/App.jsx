import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MeetingProvider } from './context/MeetingContext';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';
import { PrejoinLobby } from './pages/PrejoinLobby';
import { MeetingRoom } from './pages/MeetingRoom';
import { CalendarPage } from './pages/CalendarPage';
import { HistoryPage } from './pages/HistoryPage';
import { PersonalRoomPage } from './pages/PersonalRoomPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboard } from './pages/AdminDashboard';

import { CreateMeetingModal } from './components/CreateMeetingModal';
import { JoinMeetingModal } from './components/JoinMeetingModal';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

const DirectMeetingRedirect = () => {
  const { code } = useParams();
  return <Navigate to={`/lobby/${code}`} replace />;
};

export const AppContent = () => {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [joinModalOpen, setJoinModalOpen] = useState(false);

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <LandingPage
              onOpenCreateModal={() => setCreateModalOpen(true)}
              onOpenJoinModal={() => setJoinModalOpen(true)}
            />
          }
        />
        <Route path="/login" element={<LoginPage />} />
        
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard
                onOpenCreateModal={() => setCreateModalOpen(true)}
                onOpenJoinModal={() => setJoinModalOpen(true)}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/calendar"
          element={
            <ProtectedRoute>
              <CalendarPage
                onOpenCreateModal={() => setCreateModalOpen(true)}
                onOpenJoinModal={() => setJoinModalOpen(true)}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <HistoryPage
                onOpenCreateModal={() => setCreateModalOpen(true)}
                onOpenJoinModal={() => setJoinModalOpen(true)}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/personal-room"
          element={
            <ProtectedRoute>
              <PersonalRoomPage
                onOpenCreateModal={() => setCreateModalOpen(true)}
                onOpenJoinModal={() => setJoinModalOpen(true)}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage
                onOpenCreateModal={() => setCreateModalOpen(true)}
                onOpenJoinModal={() => setJoinModalOpen(true)}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboard
                onOpenCreateModal={() => setCreateModalOpen(true)}
                onOpenJoinModal={() => setJoinModalOpen(true)}
              />
            </ProtectedRoute>
          }
        />

        <Route path="/meeting/:code" element={<DirectMeetingRedirect />} />
        <Route path="/lobby/:code" element={<PrejoinLobby />} />
        <Route path="/room/:code" element={<MeetingRoom />} />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <CreateMeetingModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />

      <JoinMeetingModal
        isOpen={joinModalOpen}
        onClose={() => setJoinModalOpen(false)}
      />
    </>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MeetingProvider>
          <AppContent />
        </MeetingProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
