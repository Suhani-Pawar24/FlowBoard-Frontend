import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiUser, FiMail, FiLock, FiSave, FiArrowLeft,
  FiEdit3, FiShield, FiActivity, FiTrash2, FiCheck,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { changePassword, updateUserProfile, deactivateAccount } from '../services/api';
import './Profile.css';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, authenticated, logout, setUser } = useAuth();

  const [activeTab, setActiveTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    username: '',
    avatarUrl: '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authenticated) {
      navigate('/login', { replace: true });
    }
  }, [authenticated, navigate]);

  if (!authenticated) return null;

  const updateProfile = (key) => (e) => setProfileForm((f) => ({ ...f, [key]: e.target.value }));
  const updatePassword = (key) => (e) => setPasswordForm((f) => ({ ...f, [key]: e.target.value }));

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.fullName.trim()) {
      toast.error('Full name is required');
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile(user.userId, {
        fullName: profileForm.fullName,
        username: profileForm.username || undefined,
        avatarUrl: profileForm.avatarUrl || undefined,
      });
      toast.success('Profile updated! ✨');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSaving(true);
    try {
      await changePassword({
        email: user.email,
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password changed successfully 🔐');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!window.confirm('Are you sure you want to deactivate your account? This action can be reversed by an admin.')) return;
    try {
      await deactivateAccount(user.userId);
      toast.success('Account deactivated');
      await logout();
      navigate('/login');
    } catch (err) {
      toast.error(err.message || 'Failed to deactivate');
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <FiUser /> },
    { id: 'security', label: 'Security', icon: <FiShield /> },
    { id: 'activity', label: 'Activity', icon: <FiActivity /> },
    { id: 'danger', label: 'Danger Zone', icon: <FiTrash2 /> },
  ];

  return (
    <div className="profile-main">
      {/* Sidebar Tabs */}
      <motion.nav
        className="profile-tabs glass"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <div className="profile-tabs__avatar">
          <div className="profile-tabs__avatar-circle">
            <FiUser />
          </div>
          <div className="profile-tabs__avatar-info">
            <span className="profile-tabs__name">{user?.email?.split('@')[0]}</span>
            <span className="profile-tabs__role">{user?.role || 'USER'}</span>
          </div>
        </div>

        <div className="profile-tabs__list">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`profile-tabs__item ${activeTab === tab.id ? 'profile-tabs__item--active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </motion.nav>

      {/* Content Area */}
      <motion.div
        className="profile-content"
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="profile-card glass">
            <div className="profile-card__header">
              <FiEdit3 className="profile-card__header-icon" />
              <div>
                <h2>Personal Information</h2>
                <p>Update your name, username, and avatar.</p>
              </div>
            </div>

            <form className="profile-form" onSubmit={handleProfileSave}>
              <div className="profile-field">
                <label className="profile-field__label">Email Address</label>
                <div className="profile-field__static">
                  <FiMail />
                  <span>{user?.email}</span>
                  <span className="profile-field__badge">Verified</span>
                </div>
              </div>

              <div className="profile-field">
                <label htmlFor="profile-fullname" className="profile-field__label">Full Name</label>
                <input
                  id="profile-fullname"
                  type="text"
                  className="profile-field__input"
                  value={profileForm.fullName}
                  onChange={updateProfile('fullName')}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-username" className="profile-field__label">Username</label>
                <div className="profile-field__input-wrapper">
                  <span className="profile-field__prefix">@</span>
                  <input
                    id="profile-username"
                    type="text"
                    className="profile-field__input profile-field__input--prefixed"
                    value={profileForm.username}
                    onChange={updateProfile('username')}
                    placeholder="your-username"
                  />
                </div>
              </div>

              <div className="profile-field">
                <label htmlFor="profile-avatar" className="profile-field__label">Avatar URL</label>
                <input
                  id="profile-avatar"
                  type="url"
                  className="profile-field__input"
                  value={profileForm.avatarUrl}
                  onChange={updateProfile('avatarUrl')}
                  placeholder="https://example.com/avatar.png"
                />
              </div>

              <div className="profile-field">
                <label className="profile-field__label">Role</label>
                <div className="profile-field__static">
                  <FiShield />
                  <span>{user?.role || 'USER'}</span>
                </div>
              </div>

              <motion.button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {saving ? <div className="auth-spinner" /> : <><FiSave /><span>Save Changes</span></>}
              </motion.button>
            </form>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="profile-card glass">
            <div className="profile-card__header">
              <FiLock className="profile-card__header-icon" />
              <div>
                <h2>Change Password</h2>
                <p>Ensure your account stays secure by using a strong password.</p>
              </div>
            </div>

            <form className="profile-form" onSubmit={handlePasswordChange}>
              <div className="profile-field">
                <label htmlFor="current-password" className="profile-field__label">Current Password</label>
                <input
                  id="current-password"
                  type="password"
                  className="profile-field__input"
                  value={passwordForm.currentPassword}
                  onChange={updatePassword('currentPassword')}
                  placeholder="Enter current password"
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="new-password" className="profile-field__label">New Password</label>
                <input
                  id="new-password"
                  type="password"
                  className="profile-field__input"
                  value={passwordForm.newPassword}
                  onChange={updatePassword('newPassword')}
                  placeholder="Min 6 characters"
                  minLength={6}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="confirm-new-password" className="profile-field__label">Confirm New Password</label>
                <input
                  id="confirm-new-password"
                  type="password"
                  className="profile-field__input"
                  value={passwordForm.confirmPassword}
                  onChange={updatePassword('confirmPassword')}
                  placeholder="Re-enter new password"
                  required
                />
                {passwordForm.confirmPassword && passwordForm.newPassword === passwordForm.confirmPassword && (
                  <span className="profile-field__check"><FiCheck /> Match</span>
                )}
              </div>

              <motion.button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {saving ? <div className="auth-spinner" /> : <><FiLock /><span>Update Password</span></>}
              </motion.button>
            </form>
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === 'activity' && (
          <div className="profile-card glass">
            <div className="profile-card__header">
              <FiActivity className="profile-card__header-icon" />
              <div>
                <h2>Account Activity</h2>
                <p>Recent actions and login sessions.</p>
              </div>
            </div>

            <div className="profile-activity-list">
              {[
                { action: 'Logged in', time: 'Just now', icon: '🔑', color: '#34d399' },
                { action: 'Password changed', time: '2 days ago', icon: '🔐', color: '#fbbf24' },
                { action: 'Profile updated', time: '1 week ago', icon: '✏️', color: '#60a5fa' },
                { action: 'Account created', time: 'Mar 15, 2026', icon: '🎉', color: '#a78bfa' },
              ].map((item, i) => (
                <div className="profile-activity-item" key={i}>
                  <div className="profile-activity-item__icon">{item.icon}</div>
                  <div className="profile-activity-item__info">
                    <span className="profile-activity-item__action">{item.action}</span>
                    <span className="profile-activity-item__time">{item.time}</span>
                  </div>
                  <div className="profile-activity-item__dot" style={{ background: item.color }} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Danger Zone */}
        {activeTab === 'danger' && (
          <div className="profile-card glass profile-card--danger">
            <div className="profile-card__header">
              <FiTrash2 className="profile-card__header-icon profile-card__header-icon--danger" />
              <div>
                <h2>Danger Zone</h2>
                <p>Irreversible and destructive actions.</p>
              </div>
            </div>

            <div className="profile-danger-section">
              <div className="profile-danger-item">
                <div>
                  <h3>Deactivate Account</h3>
                  <p>Your account will be disabled. A platform admin can reactivate it later.</p>
                </div>
                <motion.button
                  className="profile-danger-btn"
                  onClick={handleDeactivate}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <FiTrash2 />
                  <span>Deactivate</span>
                </motion.button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
