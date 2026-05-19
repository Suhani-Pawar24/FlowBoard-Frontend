import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import {
  FiUsers, FiGrid, FiTrello, FiBriefcase, FiAlertTriangle,
  FiActivity, FiRefreshCw, FiArrowRight
} from 'react-icons/fi';
import adminService from '../../services/adminService';
import toast from 'react-hot-toast';
import './Admin.css';

const ACTION_COLORS = {
  USER_SUSPENDED: '#f87171', USER_DELETED: '#ef4444', ROLE_CHANGED: '#fbbf24',
  USER_REACTIVATED: '#34d399', BROADCAST_SENT: '#60a5fa', DEFAULT: '#818cf8'
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminService.getAnalytics();
      setStats(data);
    } catch (e) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return (
    <div className="admin-loading">
      <div className="admin-spinner" />
      <span>Loading platform analytics...</span>
    </div>
  );

  const statCards = [
    { label: 'Total Users',       value: stats?.totalUsers ?? 0,      icon: <FiUsers />,        cls: 'purple' },
    { label: 'Active Users',      value: stats?.activeUsers ?? 0,     icon: <FiActivity />,     cls: 'green'  },
    { label: 'Workspaces',        value: stats?.totalWorkspaces ?? 0,  icon: <FiBriefcase />,    cls: 'blue'   },
    { label: 'Total Boards',      value: stats?.totalBoards ?? 0,     icon: <FiTrello />,       cls: 'amber'  },
    { label: 'Overdue Cards',     value: stats?.overdueCards ?? 0,    icon: <FiAlertTriangle />,cls: 'red'    },
  ];

  const chartData = (stats?.activityLast7Days || []).map(d => ({
    date: d.date ? d.date.slice(5) : '', // MM-DD
    actions: Number(d.count)
  }));

  // Fill missing days
  if (chartData.length < 7) {
    const today = new Date();
    const filled = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = `${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      const existing = chartData.find(c => c.date === key);
      filled.push({ date: key, actions: existing?.actions ?? 0 });
    }
    chartData.splice(0, chartData.length, ...filled);
  }

  return (
    <div>
      <div className="admin-page-header">
        <h1 className="admin-page-title"><FiGrid /> Platform Dashboard</h1>
        <p className="admin-page-subtitle">Real-time overview of the FlowBoard platform</p>
      </div>

      {/* Stat Cards */}
      <div className="admin-stats-grid">
        {statCards.map(s => (
          <div key={s.label} className="admin-stat-card">
            <div className={`admin-stat-icon admin-stat-icon--${s.cls}`}>{s.icon}</div>
            <div className="admin-stat-info">
              <span className="admin-stat-value">{s.value}</span>
              <span className="admin-stat-label">{s.label}</span>
            </div>
          </div>
        ))}
        <button
          onClick={load}
          className="admin-stat-card"
          style={{ cursor: 'pointer', justifyContent: 'center', color: '#64748b', flexDirection: 'column', gap: '0.4rem' }}
        >
          <FiRefreshCw size={20} />
          <span style={{ fontSize: '0.78rem' }}>Refresh</span>
        </button>
      </div>

      {/* Charts + Activity */}
      <div className="admin-charts-grid">
        {/* Activity Chart */}
        <div className="admin-card">
          <div className="admin-card__header">
            <span className="admin-card__title"><FiActivity /> Activity — Last 7 Days</span>
          </div>
          <div className="admin-card__body" style={{ height: 240, minHeight: 240 }}>
            <ResponsiveContainer width="99%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#0d1117', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 8, color: '#e2e8f0' }}
                />
                <Bar dataKey="actions" fill="#818cf8" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="admin-card">
          <div className="admin-card__header">
            <span className="admin-card__title"><FiActivity /> Recent Activity</span>
            <Link to="/admin/audit-logs" className="admin-btn admin-btn--ghost" style={{ fontSize: '0.78rem' }}>
              View All <FiArrowRight size={12} />
            </Link>
          </div>
          <div className="admin-card__body">
            {(stats?.recentActivity || []).length === 0 ? (
              <div className="admin-empty" style={{ padding: '1.5rem' }}>
                <p>No activity yet</p>
              </div>
            ) : (
              <div className="admin-activity-feed">
                {(stats?.recentActivity || []).slice(0, 8).map((item, i) => (
                  <div key={i} className="admin-activity-item">
                    <div
                      className="admin-activity-dot"
                      onClick={() => item.boardId && navigate(`/boards/${item.boardId}`)}
                      style={{ background: ACTION_COLORS[item.action] || ACTION_COLORS.DEFAULT, cursor: item.boardId ? 'pointer' : 'default' }}
                    />
                    <div className="admin-activity-content">
                      <div className="admin-activity-action">{item.action?.replace(/_/g, ' ')}</div>
                      <div className="admin-activity-meta">
                        {item.targetName} · {item.timestamp ? new Date(item.timestamp).toLocaleString() : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="admin-card">
        <div className="admin-card__header">
          <span className="admin-card__title">Quick Navigation</span>
        </div>
        <div className="admin-card__body" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {[
            { to: '/admin/users',         label: 'Manage Users',       icon: <FiUsers /> },
            { to: '/admin/workspaces',    label: 'Workspaces',         icon: <FiBriefcase /> },
            { to: '/admin/boards',        label: 'Boards',             icon: <FiTrello /> },
            { to: '/admin/audit-logs',    label: 'Audit Logs',         icon: <FiActivity /> },
            { to: '/admin/broadcasts',    label: 'Send Broadcast',     icon: <FiGrid /> },
            { to: '/admin/overdue-cards', label: 'Overdue Cards',      icon: <FiAlertTriangle /> },
          ].map(link => (
            <Link key={link.to} to={link.to} className="admin-btn admin-btn--primary" style={{ padding: '0.6rem 1rem' }}>
              {link.icon} {link.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
