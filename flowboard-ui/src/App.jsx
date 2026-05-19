import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { WebSocketProvider } from './context/WebSocketContext';

// Public pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PricingPage from './pages/PricingPage';

// App pages
import DashboardPage from './pages/DashboardPage';
import WorkspaceDashboard from './pages/WorkspaceDashboard';
import WorkspaceDetail from './pages/WorkspaceDetail';
import ProfilePage from './pages/ProfilePage';
import BoardPage from './pages/BoardPage';
import MyBoardsPage from './pages/MyBoardsPage';

// Layouts
import DashboardLayout from './components/Layout/DashboardLayout';
import AdminLayout from './components/Layout/AdminLayout';

// Admin pages
import AdminDashboardPage  from './pages/admin/AdminDashboardPage';
import UserManagementPage  from './pages/admin/UserManagementPage';
import WorkspacesAdminPage from './pages/admin/WorkspacesAdminPage';
import BoardsAdminPage     from './pages/admin/BoardsAdminPage';
import AuditLogsPage       from './pages/admin/AuditLogsPage';
import ReportsPage         from './pages/admin/ReportsPage';
import BroadcastsPage      from './pages/admin/BroadcastsPage';
import OverdueCardsPage    from './pages/admin/OverdueCardsPage';

export default function App() {
  return (
    <AuthProvider>
      <WebSocketProvider>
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
              success: { iconTheme: { primary: '#34d399', secondary: '#1a1a2e' } },
              error:   { iconTheme: { primary: '#f87171', secondary: '#1a1a2e' } },
            }}
          />
          <Routes>
            {/* Public */}
            <Route path="/"         element={<LandingPage />} />
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/pricing"  element={<PricingPage />} />

            {/* App (DashboardLayout) */}
            <Route path="/dashboard"        element={<DashboardLayout><DashboardPage /></DashboardLayout>} />
            <Route path="/workspaces"       element={<DashboardLayout><WorkspaceDashboard /></DashboardLayout>} />
            <Route path="/workspaces/:id"   element={<DashboardLayout><WorkspaceDetail /></DashboardLayout>} />
            <Route path="/boards"           element={<DashboardLayout><MyBoardsPage /></DashboardLayout>} />
            <Route path="/boards/:id"       element={<DashboardLayout><BoardPage /></DashboardLayout>} />
            <Route path="/profile"          element={<DashboardLayout><ProfilePage /></DashboardLayout>} />
            <Route path="/settings"         element={<DashboardLayout><ProfilePage /></DashboardLayout>} />


            {/* Legacy /admin redirect */}
            <Route path="/admin"            element={<Navigate to="/admin/dashboard" replace />} />

            {/* Admin Panel (AdminLayout with nested routes) */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard"    element={<AdminDashboardPage />} />
              <Route path="users"        element={<UserManagementPage />} />
              <Route path="workspaces"   element={<WorkspacesAdminPage />} />
              <Route path="boards"       element={<BoardsAdminPage />} />
              <Route path="audit-logs"   element={<AuditLogsPage />} />
              <Route path="reports"      element={<ReportsPage />} />
              <Route path="broadcasts"   element={<BroadcastsPage />} />
              <Route path="overdue-cards" element={<OverdueCardsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </WebSocketProvider>
    </AuthProvider>
  );
}
