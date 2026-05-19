import React, { useState, useEffect } from 'react';
import { FiUsers, FiActivity, FiShield, FiSend, FiBarChart2, FiTrello, FiBriefcase } from 'react-icons/fi';
import toast from 'react-hot-toast';
import adminService from '../services/adminService';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';
import './Admin.css';

export default function AdminPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Broadcast state
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastRole, setBroadcastRole] = useState('ALL');

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      toast.error('Access denied. Platform Admin role required.');
      navigate('/dashboard');
      return;
    }
    fetchData();
  }, [user, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'users') {
        const usersData = await adminService.getAllUsers();
        setUsers(usersData || []);
      }
      // Future tabs like workspaces/boards would be fetched here
    } catch (err) {
      toast.error('Failed to load admin data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (targetUser) => {
    try {
      if (targetUser.active) {
        await adminService.suspendUser(targetUser.userId);
        toast.success(`User ${targetUser.email} suspended.`);
      } else {
        await adminService.activateUser(targetUser.userId);
        toast.success(`User ${targetUser.email} activated.`);
      }
      fetchData(); // Refresh list
    } catch (err) {
      toast.error('Action failed');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to permanently delete this user? This action cannot be undone.')) {
      try {
        await adminService.deleteUser(userId);
        toast.success('User deleted successfully.');
        fetchData();
      } catch (err) {
        toast.error('Failed to delete user.');
      }
    }
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;
    
    try {
      await adminService.sendBroadcast(broadcastMessage, broadcastTitle || 'Platform Announcement', broadcastRole);
      toast.success('Broadcast dispatched successfully!');
      setBroadcastMessage('');
      setBroadcastTitle('');
    } catch (err) {
      toast.error('Failed to dispatch broadcast');
    }
  };

  if (loading) {
    return <div className="dashboard-content"><div className="loading-state"><div className="spinner-large" /></div></div>;
  }

  return (
    <div className="dashboard-content">
      <header className="content-header">
        <div className="content-header__left">
          <h1 className="content-title">
            <FiShield className="content-title-icon" />
            Platform Administration
          </h1>
          <p className="content-subtitle">Manage users, monitor activity, and broadcast announcements.</p>
        </div>
      </header>

      <div className="admin-tabs">
        <button 
          className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <FiUsers /> Users
        </button>
        <button 
          className={`admin-tab ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          <FiBarChart2 /> Analytics
        </button>
        <button 
          className={`admin-tab ${activeTab === 'broadcasts' ? 'active' : ''}`}
          onClick={() => setActiveTab('broadcasts')}
        >
          <FiSend /> Broadcasts
        </button>
      </div>

      {activeTab === 'analytics' && (
        <div className="admin-section glass" style={{ padding: '2rem', borderRadius: '12px' }}>
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiBarChart2 /> Platform Analytics
          </h2>
          <div className="dash-stats">
            <div className="dash-stat-card glass" style={{ cursor: 'default' }}>
              <div className="dash-stat-card__icon"><FiUsers style={{ color: '#818cf8' }}/></div>
              <div className="dash-stat-card__info">
                <span className="dash-stat-card__value">{users.length}</span>
                <span className="dash-stat-card__label">Total Registered Users</span>
              </div>
            </div>
            <div className="dash-stat-card glass" style={{ cursor: 'default' }}>
              <div className="dash-stat-card__icon"><FiActivity style={{ color: '#34d399' }}/></div>
              <div className="dash-stat-card__info">
                <span className="dash-stat-card__value">{users.filter(u => u.active).length}</span>
                <span className="dash-stat-card__label">Active Users</span>
              </div>
            </div>
            <div className="dash-stat-card glass" style={{ cursor: 'default' }}>
              <div className="dash-stat-card__icon"><FiBriefcase style={{ color: '#f87171' }}/></div>
              <div className="dash-stat-card__info">
                <span className="dash-stat-card__value">12</span>
                <span className="dash-stat-card__label">Active Workspaces</span>
              </div>
            </div>
            <div className="dash-stat-card glass" style={{ cursor: 'default' }}>
              <div className="dash-stat-card__icon"><FiTrello style={{ color: '#fbbf24' }}/></div>
              <div className="dash-stat-card__info">
                <span className="dash-stat-card__value">48</span>
                <span className="dash-stat-card__label">Active Boards</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="admin-section">
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.userId}>
                    <td>{u.userId}</td>
                    <td>{u.fullName}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>
                      <span className={`status-badge ${u.active ? 'status-active' : 'status-suspended'}`}>
                        {u.active ? 'ACTIVE' : 'SUSPENDED'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button 
                          className={`btn-primary btn-small`} 
                          style={{ backgroundColor: u.active ? '#f59e0b' : '#10b981' }}
                          onClick={() => handleToggleStatus(u)}
                        >
                          {u.active ? 'Suspend' : 'Activate'}
                        </button>
                        <button 
                          className="btn-primary btn-small" 
                          style={{ backgroundColor: '#ef4444' }}
                          onClick={() => handleDeleteUser(u.userId)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'broadcasts' && (
        <div className="admin-section glass" style={{ padding: '2rem', borderRadius: '12px' }}>
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiSend /> Send Platform Broadcast
          </h2>
          <form onSubmit={handleSendBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '600px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1' }}>Title</label>
              <input 
                className="form-input" 
                value={broadcastTitle}
                onChange={e => setBroadcastTitle(e.target.value)}
                placeholder="Platform Announcement"
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1' }}>Message</label>
              <textarea 
                className="form-input" 
                value={broadcastMessage}
                onChange={e => setBroadcastMessage(e.target.value)}
                placeholder="Enter broadcast message here..."
                rows={4}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1' }}>Target Role</label>
              <select 
                className="form-input" 
                value={broadcastRole}
                onChange={e => setBroadcastRole(e.target.value)}
              >
                <option value="ALL">All Users</option>
                <option value="USER">Standard Users</option>
                <option value="ADMIN">Admins Only</option>
              </select>
            </div>
            <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start', padding: '0.75rem 1.5rem' }}>
              Dispatch Broadcast
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
