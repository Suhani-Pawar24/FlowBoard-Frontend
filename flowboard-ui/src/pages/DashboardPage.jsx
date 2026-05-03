import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiLogOut, FiUser, FiGrid, FiPlusCircle, FiSearch,
  FiBell, FiSettings, FiTrello, FiUsers, FiCalendar,
  FiBarChart2, FiChevronRight, FiLayers, FiZap, FiStar,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Dashboard.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout, authenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    if (!authenticated) {
      navigate('/login', { replace: true });
      return;
    }
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, [authenticated, navigate]);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out successfully');
    navigate('/login', { replace: true });
  };

  if (!authenticated) return null;

  const quickActions = [
    { icon: <FiPlusCircle />, label: 'New Board', desc: 'Create a Kanban board', color: '#7c5cfc' },
    { icon: <FiUsers />, label: 'New Workspace', desc: 'Organise your team', color: '#818cf8' },
    { icon: <FiLayers />, label: 'New Card', desc: 'Add a task to a board', color: '#a78bfa' },
    { icon: <FiCalendar />, label: 'Schedule', desc: 'View upcoming due dates', color: '#c4b5fd' },
  ];

  const recentBoards = [
    { name: 'Sprint Planning', workspace: 'Engineering', cards: 24, members: 5, color: '#7c5cfc' },
    { name: 'UI Redesign', workspace: 'Design Team', cards: 18, members: 3, color: '#818cf8' },
    { name: 'Bug Tracker', workspace: 'QA', cards: 42, members: 8, color: '#f87171' },
    { name: 'Product Roadmap', workspace: 'Management', cards: 15, members: 4, color: '#34d399' },
  ];

  const stats = [
    { label: 'Active Boards', value: '12', icon: <FiTrello />, change: '+3', trend: 'up' },
    { label: 'Tasks In Progress', value: '47', icon: <FiGrid />, change: '+12', trend: 'up' },
    { label: 'Team Members', value: '24', icon: <FiUsers />, change: '+5', trend: 'up' },
    { label: 'Completed Today', value: '8', icon: <FiStar />, change: '+8', trend: 'up' },
  ];

  return (
    <>
      {/* Welcome Section */}
      <motion.section
        className="dash-welcome"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="dash-welcome__text">
          <h1 className="dash-welcome__greeting">
            {greeting}, <span className="dash-welcome__name">{user?.email?.split('@')[0] || 'User'}</span> 👋
          </h1>
          <p className="dash-welcome__sub">Here's what's happening with your projects today.</p>
        </div>
        <div className="dash-welcome__actions">
          <motion.button
            className="dash-btn dash-btn--primary"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <FiPlusCircle />
            <span>New Board</span>
          </motion.button>
        </div>
      </motion.section>

      {/* Stats Grid */}
      <motion.section
        className="dash-stats"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {stats.map((stat, i) => (
          <motion.div
            className="dash-stat-card glass"
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + i * 0.08 }}
            whileHover={{ y: -4, boxShadow: 'var(--shadow-glow)' }}
          >
            <div className="dash-stat-card__icon">{stat.icon}</div>
            <div className="dash-stat-card__info">
              <span className="dash-stat-card__value">{stat.value}</span>
              <span className="dash-stat-card__label">{stat.label}</span>
            </div>
            <span className="dash-stat-card__change dash-stat-card__change--up">
              {stat.change}
            </span>
          </motion.div>
        ))}
      </motion.section>

      {/* Quick Actions */}
      <motion.section
        className="dash-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
      >
        <h2 className="dash-section__title">
          <FiZap className="dash-section__title-icon" />
          Quick Actions
        </h2>
        <div className="dash-quick-actions">
          {quickActions.map((action, i) => (
            <motion.button
              className="dash-quick-card glass"
              key={action.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + i * 0.08 }}
              whileHover={{ y: -4, borderColor: action.color }}
            >
              <div className="dash-quick-card__icon" style={{ color: action.color }}>
                {action.icon}
              </div>
              <div className="dash-quick-card__text">
                <span className="dash-quick-card__label">{action.label}</span>
                <span className="dash-quick-card__desc">{action.desc}</span>
              </div>
              <FiChevronRight className="dash-quick-card__arrow" />
            </motion.button>
          ))}
        </div>
      </motion.section>

      {/* Recent Boards */}
      <motion.section
        className="dash-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="dash-section__header">
          <h2 className="dash-section__title">
            <FiTrello className="dash-section__title-icon" />
            Recent Boards
          </h2>
          <button className="dash-section__view-all">
            View All <FiChevronRight />
          </button>
        </div>
        <div className="dash-boards-grid">
          {recentBoards.map((board, i) => (
            <motion.div
              className="dash-board-card glass"
              key={board.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 + i * 0.08 }}
              whileHover={{ y: -6, boxShadow: 'var(--shadow-glow)' }}
            >
              <div className="dash-board-card__banner" style={{ background: `linear-gradient(135deg, ${board.color}40, ${board.color}15)` }}>
                <div className="dash-board-card__banner-dot" style={{ background: board.color }} />
              </div>
              <div className="dash-board-card__body">
                <h3 className="dash-board-card__name">{board.name}</h3>
                <span className="dash-board-card__workspace">{board.workspace}</span>
                <div className="dash-board-card__meta">
                  <span><FiGrid /> {board.cards} cards</span>
                  <span><FiUsers /> {board.members}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Activity Timeline */}
      <motion.section
        className="dash-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65 }}
      >
        <h2 className="dash-section__title">
          <FiBarChart2 className="dash-section__title-icon" />
          Recent Activity
        </h2>
        <div className="dash-activity glass">
          {[
            { time: '2 min ago', action: 'moved card "Auth Service Fix" to Done', user: 'You', color: '#34d399' },
            { time: '15 min ago', action: 'commented on "Dashboard UI"', user: 'You', color: '#60a5fa' },
            { time: '1 hour ago', action: 'created card "API Gateway Config"', user: 'You', color: '#a78bfa' },
            { time: '3 hours ago', action: 'joined workspace "Engineering"', user: 'You', color: '#fbbf24' },
          ].map((item, i) => (
            <div className="dash-activity__item" key={i}>
              <div className="dash-activity__dot" style={{ background: item.color }} />
              <div className="dash-activity__content">
                <p><strong>{item.user}</strong> {item.action}</p>
                <span className="dash-activity__time">{item.time}</span>
              </div>
            </div>
          ))}
        </div>
      </motion.section>
    </>
  );
}

