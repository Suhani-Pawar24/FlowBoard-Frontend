import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiPlusCircle, FiUsers, FiLayers, FiGrid,
  FiTrello, FiBarChart2, FiChevronRight, FiZap,
  FiStar, FiAlertCircle, FiLoader,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { getUserById } from '../services/api';
import { getOwnedWorkspaces, getJoinedWorkspaces } from '../services/workspaceService';
import boardService from '../services/boardService';
import './Dashboard.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, authenticated } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Real data state
  const [stats, setStats] = useState([
    { label: 'My Workspaces', value: '—', icon: <FiUsers />, color: '#7c5cfc' },
    { label: 'Active Boards', value: '—', icon: <FiTrello />, color: '#818cf8' },
    { label: 'Joined Workspaces', value: '—', icon: <FiLayers />, color: '#a78bfa' },
    { label: 'Total Boards', value: '—', icon: <FiBarChart2 />, color: '#c4b5fd' },
  ]);
  const [recentBoards, setRecentBoards] = useState([]);

  // Quick Actions wired to navigation
  const quickActions = [
    {
      icon: <FiPlusCircle />,
      label: 'New Workspace',
      desc: 'Create a team workspace',
      color: '#7c5cfc',
      onClick: () => navigate('/workspaces'),
    },
    {
      icon: <FiTrello />,
      label: 'My Boards',
      desc: 'View all your boards',
      color: '#818cf8',
      onClick: () => navigate('/boards'),
    },
    {
      icon: <FiUsers />,
      label: 'Workspaces',
      desc: 'Manage your workspaces',
      color: '#a78bfa',
      onClick: () => navigate('/workspaces'),
    },
    {
      icon: <FiGrid />,
      label: 'My Profile',
      desc: 'Update your account',
      color: '#c4b5fd',
      onClick: () => navigate('/profile'),
    },
  ];

  const BOARD_COLORS = ['#7c5cfc', '#818cf8', '#f87171', '#34d399', '#fbbf24', '#60a5fa', '#a78bfa'];

  const loadDashboardData = useCallback(async () => {
    if (!user?.userId) return;
    setLoading(true);
    setError(null);
    try {
      const [owned, joined] = await Promise.all([
        getOwnedWorkspaces(user.userId).catch(() => []),
        getJoinedWorkspaces(user.userId).catch(() => []),
      ]);

      const ownedList = Array.isArray(owned) ? owned : [];
      const joinedList = Array.isArray(joined) ? joined : [];

      // Deduplicate (joined may include owned)
      const allWorkspaceIds = new Set([
        ...ownedList.map((w) => w.workspaceId),
        ...joinedList.map((w) => w.workspaceId),
      ]);

      // Fetch boards for all workspaces
      const boardPromises = [...allWorkspaceIds].map((wid) =>
        boardService.getBoardsByWorkspace(wid).catch(() => [])
      );
      const boardsByWorkspace = await Promise.all(boardPromises);
      const allBoards = boardsByWorkspace.flat().filter(Boolean);

      // Also get boards where user is a direct member
      const memberBoards = await boardService.getBoardsByMember(user.userId).catch(() => []);
      const memberBoardList = Array.isArray(memberBoards) ? memberBoards : [];

      // Merge and deduplicate boards
      const boardMap = new Map();
      [...allBoards, ...memberBoardList].forEach((b) => {
        if (b?.boardId) boardMap.set(b.boardId, b);
      });
      const uniqueBoards = [...boardMap.values()];

      // Stats
      setStats([
        { label: 'My Workspaces', value: String(ownedList.length), icon: <FiUsers />, color: '#7c5cfc' },
        { label: 'Active Boards', value: String(uniqueBoards.length), icon: <FiTrello />, color: '#818cf8' },
        { label: 'Joined Workspaces', value: String(joinedList.length), icon: <FiLayers />, color: '#a78bfa' },
        { label: 'Total Workspaces', value: String(allWorkspaceIds.size), icon: <FiBarChart2 />, color: '#c4b5fd' },
      ]);

      // Recent boards — last 4, most recently created first
      const sorted = uniqueBoards
        .filter((b) => b?.name)
        .sort((a, b) => (b.boardId || 0) - (a.boardId || 0))
        .slice(0, 4);

      // Attach workspace name
      const wsMap = new Map();
      [...ownedList, ...joinedList].forEach((w) => wsMap.set(w.workspaceId, w.name));

      setRecentBoards(
        sorted.map((board, i) => ({
          ...board,
          workspaceName: wsMap.get(board.workspaceId) || 'Workspace',
          color: BOARD_COLORS[i % BOARD_COLORS.length],
        }))
      );
    } catch (err) {
      console.error('Dashboard load error:', err);
      setError('Failed to load dashboard data. Make sure backend services are running.');
    } finally {
      setLoading(false);
    }
  }, [user?.userId]);

  useEffect(() => {
    if (!authenticated) {
      navigate('/login', { replace: true });
      return;
    }
    // Fetch user's registered full name
    if (user?.userId) {
      getUserById(user.userId)
        .then(profile => {
          const name = profile?.fullName || profile?.username || user?.email?.split('@')[0] || 'User';
          setDisplayName(name);
        })
        .catch(() => {
          setDisplayName(user?.email?.split('@')[0] || 'User');
        });
    }
    loadDashboardData();
  }, [authenticated, navigate, loadDashboardData]);

  if (!authenticated) return null;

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
            Hii,{' '}
            <span className="dash-welcome__name">
              {displayName || user?.email?.split('@')[0] || 'User'}
            </span>{' '}
            👋
          </h1>
          <p className="dash-welcome__sub">
            Here's what's happening with your projects today.
          </p>
        </div>
        <div className="dash-welcome__actions">
          <motion.button
            className="dash-btn dash-btn--primary"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/workspaces')}
          >
            <FiPlusCircle />
            <span>New Workspace</span>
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
            <div className="dash-stat-card__icon" style={{ color: stat.color }}>
              {stat.icon}
            </div>
            <div className="dash-stat-card__info">
              <span className="dash-stat-card__value">
                {loading ? <FiLoader className="spin-icon" /> : stat.value}
              </span>
              <span className="dash-stat-card__label">{stat.label}</span>
            </div>
          </motion.div>
        ))}
      </motion.section>

      {/* Error Banner */}
      {error && (
        <motion.div
          className="dash-error-banner glass"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <FiAlertCircle />
          <span>{error}</span>
          <button onClick={loadDashboardData} className="dash-retry-btn">
            Retry
          </button>
        </motion.div>
      )}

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
              onClick={action.onClick}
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
          <button
            className="dash-section__view-all"
            onClick={() => navigate('/boards')}
          >
            View All <FiChevronRight />
          </button>
        </div>

        {loading ? (
          <div className="dash-loading-placeholder">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="dash-board-card glass dash-skeleton" />
            ))}
          </div>
        ) : recentBoards.length === 0 ? (
          <motion.div
            className="dash-empty glass"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <FiTrello size={32} />
            <p>No boards yet. Create a workspace and add your first board!</p>
            <button
              className="dash-btn dash-btn--primary"
              onClick={() => navigate('/workspaces')}
            >
              <FiPlusCircle /> Get Started
            </button>
          </motion.div>
        ) : (
          <div className="dash-boards-grid">
            {recentBoards.map((board, i) => (
              <motion.div
                className="dash-board-card glass"
                key={board.boardId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 + i * 0.08 }}
                whileHover={{ y: -6, boxShadow: 'var(--shadow-glow)', cursor: 'pointer' }}
                onClick={() => navigate(`/boards/${board.boardId}`)}
              >
                <div
                  className="dash-board-card__banner"
                  style={{
                    background: `linear-gradient(135deg, ${board.color}40, ${board.color}15)`,
                  }}
                >
                  <div
                    className="dash-board-card__banner-dot"
                    style={{ background: board.color }}
                  />
                </div>
                <div className="dash-board-card__body">
                  <h3 className="dash-board-card__name">{board.name}</h3>
                  <span className="dash-board-card__workspace">
                    {board.workspaceName}
                  </span>
                  <div className="dash-board-card__meta">
                    <span>
                      <FiGrid /> {board.status || 'Active'}
                    </span>
                    {board.visibility && (
                      <span style={{ textTransform: 'capitalize' }}>
                        {board.visibility.toLowerCase()}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.section>
    </>
  );
}
