import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import WorkspaceDashboard from './pages/WorkspaceDashboard';
import WorkspaceDetail from './pages/WorkspaceDetail';
import ProfilePage from './pages/ProfilePage';
import BoardPage from './pages/BoardPage';
import MyBoardsPage from './pages/MyBoardsPage';
import AdminPage from './pages/AdminPage';
import DashboardLayout from './components/Layout/DashboardLayout';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#1a1a2e',
              color: '#f0f0f5',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              fontSize: '0.88rem',
              fontFamily: "'Inter', sans-serif",
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            },
            success: {
              iconTheme: { primary: '#34d399', secondary: '#1a1a2e' },
            },
            error: {
              iconTheme: { primary: '#f87171', secondary: '#1a1a2e' },
            },
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Authenticated Routes wrapped in DashboardLayout */}
          <Route path="/dashboard" element={<DashboardLayout><DashboardPage /></DashboardLayout>} />
          <Route path="/workspaces" element={<DashboardLayout><WorkspaceDashboard /></DashboardLayout>} />
          <Route path="/workspaces/:id" element={<DashboardLayout><WorkspaceDetail /></DashboardLayout>} />
          <Route path="/boards" element={<DashboardLayout><MyBoardsPage /></DashboardLayout>} />
          <Route path="/boards/:id" element={<DashboardLayout><BoardPage /></DashboardLayout>} />
          <Route path="/profile" element={<DashboardLayout><ProfilePage /></DashboardLayout>} />
          <Route path="/admin" element={<DashboardLayout><AdminPage /></DashboardLayout>} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

