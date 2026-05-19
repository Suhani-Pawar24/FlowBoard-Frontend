import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiGrid, FiUsers, FiBriefcase, FiTrello, FiFileText,
  FiSend, FiAlertTriangle, FiBarChart2, FiChevronLeft,
  FiChevronRight, FiLogOut, FiShield, FiMenu, FiX
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import NotificationDropdown from '../Layout/NotificationDropdown';
import toast from 'react-hot-toast';
import '../../pages/admin/Admin.css';

const navItems = [
  { icon: <FiGrid />,         label: 'Dashboard',      path: '/admin/dashboard' },
  { icon: <FiUsers />,        label: 'Users',          path: '/admin/users' },
  { icon: <FiBriefcase />,    label: 'Workspaces',     path: '/admin/workspaces' },
  { icon: <FiTrello />,       label: 'Boards',         path: '/admin/boards' },
  { icon: <FiFileText />,     label: 'Audit Logs',     path: '/admin/audit-logs' },
  { icon: <FiBarChart2 />,    label: 'Reports',        path: '/admin/reports' },
  { icon: <FiSend />,         label: 'Broadcasts',     path: '/admin/broadcasts' },
  { icon: <FiAlertTriangle />,label: 'Overdue Cards',  path: '/admin/overdue-cards' },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, authenticated } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!authenticated) { navigate('/login', { replace: true }); return; }
    if (user?.role !== 'ADMIN') {
      toast.error('Access denied — Platform Admin role required');
      navigate('/dashboard', { replace: true });
    }
  }, [authenticated, user, navigate]);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/login', { replace: true });
  };

  if (!authenticated || user?.role !== 'ADMIN') return null;

  const currentLabel = navItems.find(i => location.pathname.startsWith(i.path))?.label || 'Admin';

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${collapsed ? 'admin-sidebar--collapsed' : ''}`}>
        <div className="admin-sidebar__header">
          <div className="admin-sidebar__logo">
            <FiShield className="admin-logo-icon" />
            {!collapsed && <span className="admin-logo-text">Admin Panel</span>}
          </div>
          <button className="admin-sidebar__toggle" onClick={() => setCollapsed(c => !c)}>
            {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
          </button>
        </div>

        <nav className="admin-sidebar__nav">
          {navItems.map(item => {
            const active = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`admin-nav-item ${active ? 'admin-nav-item--active' : ''}`}
                title={collapsed ? item.label : ''}
              >
                <span className="admin-nav-item__icon">{item.icon}</span>
                {!collapsed && <span className="admin-nav-item__label">{item.label}</span>}
                {active && !collapsed && <motion.div layoutId="adminActiveNav" className="admin-nav-item__indicator" />}
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar__footer">
          <Link to="/dashboard" className="admin-nav-item" title={collapsed ? 'Back to App' : ''}>
            <FiChevronLeft className="admin-nav-item__icon" />
            {!collapsed && <span className="admin-nav-item__label">Back to App</span>}
          </Link>
          <button className="admin-logout-btn" onClick={handleLogout} title={collapsed ? 'Sign Out' : ''}>
            <FiLogOut />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="admin-content-wrapper">
        <header className="admin-top-nav">
          <div className="admin-top-nav__left">
            <span className="admin-breadcrumb">
              <FiShield style={{ color: '#818cf8', marginRight: '0.5rem' }} />
              Platform Admin
              <span style={{ color: '#64748b', margin: '0 0.5rem' }}>/</span>
              <span style={{ color: '#f1f5f9' }}>{currentLabel}</span>
            </span>
          </div>
          <div className="admin-top-nav__right">
            <NotificationDropdown />
            <div className="admin-user-badge">
              <div className="admin-user-avatar"><FiShield /></div>
              <div className="admin-user-info">
                <span className="admin-user-name">{user?.email?.split('@')[0]}</span>
                <span className="admin-user-role">Platform Admin</span>
              </div>
            </div>
          </div>
        </header>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
