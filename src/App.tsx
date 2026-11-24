import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary, FirebaseSetupNotice } from './components/common/ErrorBoundary';
import { TaskFlowLogo } from './components/common/TaskFlowLogo';
import { AppLayout } from './components/layout/AppLayout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AllTasks } from './pages/AllTasks';
import { Completed } from './pages/Completed';
import { Login } from './pages/Login';
import { MyDay } from './pages/MyDay';
import { Overview } from './pages/Overview';
import { Projects } from './pages/Projects';
import { Register } from './pages/Register';
import { Settings } from './pages/Settings';
import { Upcoming } from './pages/Upcoming';

function FullScreenLoader() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[var(--bg-main)] text-[var(--text-primary)]">
      <TaskFlowLogo size={28} />
      <p className="text-xs text-[var(--text-muted)]">Loading workspace...</p>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, isConfigured } = useAuth();

  if (!isConfigured) {
    return <FirebaseSetupNotice />;
  }

  if (loading) {
    return <FullScreenLoader />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, isConfigured } = useAuth();

  if (!isConfigured) {
    return <FirebaseSetupNotice />;
  }

  if (loading) {
    return <FullScreenLoader />;
  }

  if (user) {
    return <Navigate to="/overview" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                <Route
                  path="/login"
                  element={
                    <PublicOnlyRoute>
                      <Login />
                    </PublicOnlyRoute>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <PublicOnlyRoute>
                      <Register />
                    </PublicOnlyRoute>
                  }
                />

                <Route
                  element={
                    <ProtectedRoute>
                      <AppLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/overview" element={<Overview />} />
                  <Route path="/my-day" element={<MyDay />} />
                  <Route path="/upcoming" element={<Upcoming />} />
                  <Route path="/tasks" element={<AllTasks />} />
                  <Route path="/completed" element={<Completed />} />
                  <Route path="/projects" element={<Projects />} />
                  <Route path="/projects/:projectId" element={<Projects />} />
                  <Route path="/settings" element={<Settings />} />
                </Route>

                <Route path="*" element={<Navigate to="/overview" replace />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
