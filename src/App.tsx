import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { SignInScreen } from './components/SignInScreen';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StudentsProvider } from './context/StudentsContext';
import { ToastProvider } from './context/ToastContext';
import { DashboardPage } from './pages/DashboardPage';
import { EditStudentPage } from './pages/EditStudentPage';
import { RegisterStudentPage } from './pages/RegisterStudentPage';
import { SettingsPage } from './pages/SettingsPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { StudentsPage } from './pages/StudentsPage';

function AppShell() {
  const { user, authReady } = useAuth();

  if (!authReady) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 text-slate-600">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium">Loading ScholarsDesk...</p>
      </div>
    );
  }

  if (!user) {
    return <SignInScreen />;
  }

  return (
    <StudentsProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/students" element={<StudentsPage />} />
          <Route path="/students/:id" element={<StudentProfilePage />} />
          <Route path="/students/:id/edit" element={<EditStudentPage />} />
          <Route path="/register" element={<RegisterStudentPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </StudentsProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <AppShell />
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
