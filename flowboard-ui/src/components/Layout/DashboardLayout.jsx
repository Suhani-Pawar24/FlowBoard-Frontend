import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  FiLogOut, FiUser, FiGrid, FiBell, FiSettings, 
  FiBriefcase, FiTrello, FiChevronRight, FiMenu, FiX 
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import '../../pages/Dashboard.css';

export default function DashboardLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, authenticated } = useAuth();
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (!authenticated) {
      navigate('/login', { replace: true });
    }
  }, [authenticated, navigate]);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out successfully');
    navigate('/login', { replace: true });
  };

  const navItems = [
    { icon: <FiGrid />, label: 'Overview', path: '/dashboard' },
    { icon: <FiBriefcase />, label: 'Workspaces', path: '/workspaces' },
    { icon: <FiTrello />, label: 'My Boards', path: '/boards' },
    { icon: <FiUser />, label: 'Profile', path: '/profile' },
    { icon: <FiSettings />, label: 'Settings', path: '/settings' },
  ];

  if (!authenticated) return null;

  return (
    <div className="dashboard-layout">
      {/* Background Orbs */}
      <div className="bg-orb bg-orb--1" />
      <div className="bg-orb bg-orb--2" />

      {/* Sidebar */}
      <aside className={`dash-sidebar glass-strong ${!isSidebarOpen ? 'collapsed' : ''}`}>
        <div className="dash-sidebar__header">
          <div className="dash-sidebar__logo">
            <svg viewBox="0 0 32 32" fill="none" width="32" height="32">
              <rect x="2" y="2" width="12" height="12" rx="4" fill="#7c5cfc" />
              <rect x="18" y="2" width="12" height="12" rx="4" fill="#a78bfa" opacity="0.7" />
              <rect x="2" y="18" width="12" height="12" rx="4" fill="#818cf8" opacity="0.5" />
              <rect x="18" y="18" width="12" height="12" rx="4" fill="#c4b5fd" opacity="0.3" />
            </svg>
            {isSidebarOpen && <span className="logo-text">FlowBoard</span>}
          </div>
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!isSidebarOpen)}>
            {isSidebarOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>

        <nav className="dash-sidebar__nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-item__icon">{item.icon}</span>
              {isSidebarOpen && <span className="nav-item__label">{item.label}</span>}
              {location.pathname === item.path && <motion.div layoutId="activeNav" className="nav-item__indicator" />}
            </Link>
          ))}
        </nav>

        <div className="dash-sidebar__footer">
          <button className="logout-btn" onClick={handleLogout}>
            <FiLogOut />
            {isSidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="dash-content-wrapper">
        <header className="dash-top-nav glass">
          <div className="dash-top-nav__left">
            <h2 className="page-context">
              {navItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}
            </h2>
          </div>
          <div className="dash-top-nav__right">
            <button className="icon-btn" title="Notifications">
              <FiBell />
              <span className="badge-dot" />
            </button>
            <div className="user-profile-summary">
              <div className="user-info">
                <span className="user-name">{user?.email?.split('@')[0]}</span>
                <span className="user-role">{user?.role || 'Member'}</span>
              </div>
              <div className="user-avatar glass">
                <FiUser />
              </div>
            </div>
          </div>
        </header>

        <main className="dash-main-scrollable">
          {children}
        </main>
      </div>
    </div>
  );
}
