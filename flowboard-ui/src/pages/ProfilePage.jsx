import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiUser, FiMail, FiLock, FiSave, FiArrowLeft,
  FiEdit3, FiShield, FiTrash2, FiCheck,
  FiCreditCard, FiCalendar, FiEye, FiEyeOff, FiBell
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import {
  changePassword, updateUserProfile, deactivateAccount,
  getUserProfile,
} from '../services/api';
import './Profile.css';

const TOKEN = () =>
  localStorage.getItem('flowboard_token') ||
  sessionStorage.getItem('flowboard_token') || '';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, authenticated, logout, setUser } = useAuth();

  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.pathname === '/settings' ? 'security' : 'profile');

  // Also update activeTab if location changes while component is mounted
  useEffect(() => {
    setActiveTab(location.pathname === '/settings' ? 'security' : 'profile');
  }, [location.pathname]);

  const [profileLoading, setProfileLoading] = useState(true);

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
  const [showPasswords, setShowPasswords] = useState({ current: false, next: false, confirm: false });
  const toggleShow = (key) => setShowPasswords(p => ({ ...p, [key]: !p[key] }));

  // Activity state
  const [assignedCards, setAssignedCards] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);

  // Notifications state
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);

  /* ── Load real profile on mount ── */
  useEffect(() => {
    if (!authenticated) { navigate('/login', { replace: true }); return; }
    loadProfile();
  }, [authenticated]);

  const loadProfile = async () => {
    setProfileLoading(true);
    try {
      const data = await getUserProfile();
      setProfileForm({
        fullName:  data.fullName  || '',
        username:  data.username  || '',
        avatarUrl: data.avatarUrl || '',
      });
    } catch (err) {
      // Fallback to stored user data
      setProfileForm({
        fullName:  user?.fullName  || '',
        username:  user?.username  || '',
        avatarUrl: user?.avatarUrl || '',
      });
    } finally {
      setProfileLoading(false);
    }
  };

  /* ── Load activity (assigned cards) ── */
  useEffect(() => {
    if (activeTab === 'activity' && user?.userId) {
      loadAssignedCards();
    }
  }, [activeTab]);

  const loadAssignedCards = async () => {
    setActivityLoading(true);
    try {
      const res = await fetch(
        `http://localhost:8080/cards/assignee/${user.userId}`,
        { headers: { Authorization: `Bearer ${TOKEN()}` } }
      );
      if (res.ok) {
        const data = await res.json();
        setAssignedCards(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error('Failed to load assigned cards', e);
    } finally {
      setActivityLoading(false);
    }
  };

  /* ── Load notifications ── */
  useEffect(() => {
    if (activeTab === 'notifications' && user?.userId) {
      loadNotifications();
    }
  }, [activeTab, user?.userId]);

  const loadNotifications = async () => {
    setNotificationsLoading(true);
    try {
      const res = await fetch(
        `http://localhost:8080/notifications/recipient/${user.userId}`,
        { headers: { Authorization: `Bearer ${TOKEN()}` } }
      );
      if (res.ok) {
        const data = await res.json();
        setNotifications(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error('Failed to load notifications', e);
    } finally {
      setNotificationsLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      const res = await fetch(`http://localhost:8080/notifications/${id}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${TOKEN()}` }
      });
      if (res.ok) {
        setNotifications(notifications.map(n => 
          n.notificationId === id ? { ...n, read: true } : n
        ));
      }
    } catch (err) {
      console.error('Error marking as read', err);
    }
  };

  if (!authenticated) return null;

  const updateField = (form, setForm) => (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  /* ── Save Profile ── */
  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.fullName.trim()) {
      toast.error('Full name is required');
      return;
    }
    setSaving(true);
    try {
      const updated = await updateUserProfile(user.userId, {
        fullName:  profileForm.fullName.trim(),
        username:  profileForm.username.trim() || undefined,
        avatarUrl: profileForm.avatarUrl.trim() || undefined,
      });
      // Update the AuthContext so header/sidebar reflects the change immediately
      if (setUser) {
        setUser((prev) => ({ ...prev, fullName: updated?.fullName || profileForm.fullName }));
      }
      toast.success('Profile updated! ✨');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  /* ── Change Password ── */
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
        email:           user.email,
        currentPassword: passwordForm.currentPassword,
        newPassword:     passwordForm.newPassword,
      });
      toast.success('Password changed successfully 🔐');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  /* ── Deactivate ── */
  const handleDeactivate = async () => {
    if (!window.confirm(
      'Are you sure? Your account will be disabled. An admin can reactivate it.'
    )) return;
    try {
      await deactivateAccount(user.userId);
      toast.success('Account deactivated');
      await logout();
      navigate('/login');
    } catch (err) {
      toast.error(err.message || 'Failed to deactivate');
    }
  };

  /* ── Helpers ── */
  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
  };

  const priorityColor = { LOW: '#10b981', MEDIUM: '#f59e0b', HIGH: '#f97316', CRITICAL: '#ef4444' };
  const statusLabel = { TO_DO: 'To Do', IN_PROGRESS: 'In Progress', IN_REVIEW: 'In Review', DONE: 'Done' };

  const tabs = [
    { id: 'profile',  label: 'Profile',     icon: <FiUser /> },
    { id: 'security', label: 'Security',    icon: <FiLock /> },
    { id: 'activity', label: 'My Cards',    icon: <FiCreditCard /> },
    { id: 'notifications', label: 'Notifications', icon: <FiBell /> },
    { id: 'danger',   label: 'Danger Zone', icon: <FiTrash2 /> },
  ];

  return (
    <div className="profile-main">
      {/* ── Sidebar ── */}
      <motion.nav
        className="profile-tabs glass"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        {/* Back button */}
        <button
          className="profile-back-btn"
          onClick={() => navigate(-1)}
        >
          <FiArrowLeft /> Back
        </button>

        {/* Avatar */}
        <div className="profile-tabs__avatar">
          <div className="profile-tabs__avatar-circle">
            {profileForm.avatarUrl
              ? <img src={profileForm.avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              : <span style={{ fontSize: '1.4rem', fontWeight: 700 }}>{getInitials(profileForm.fullName || user?.email)}</span>
            }
          </div>
          <div className="profile-tabs__avatar-info">
            <span className="profile-tabs__name">{profileForm.fullName || user?.email?.split('@')[0]}</span>
            <span className="profile-tabs__role">{user?.role || 'USER'}</span>
          </div>
        </div>

        {/* Tab buttons */}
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

      {/* ── Content ── */}
      <AnimatePresence mode="wait">
        <motion.div
          className="profile-content"
          key={activeTab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >

          {/* ─ Profile Tab ─ */}
          {activeTab === 'profile' && (
            <div className="profile-card glass">
              <div className="profile-card__header">
                <FiEdit3 className="profile-card__header-icon" />
                <div>
                  <h2>Personal Information</h2>
                  <p>Update your name, username, and avatar URL.</p>
                </div>
              </div>

              {profileLoading ? (
                <div className="profile-skeleton-group">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="profile-skeleton-field">
                      <div className="skeleton skeleton-label" />
                      <div className="skeleton skeleton-input" />
                    </div>
                  ))}
                </div>
              ) : (
                <form className="profile-form" onSubmit={handleProfileSave}>
                  {/* Email — read only */}
                  <div className="profile-field">
                    <label className="profile-field__label">Email Address</label>
                    <div className="profile-field__static">
                      <FiMail />
                      <span>{user?.email}</span>
                      <span className="profile-field__badge">Verified</span>
                    </div>
                  </div>

                  {/* Full Name */}
                  <div className="profile-field">
                    <label htmlFor="profile-fullname" className="profile-field__label">Full Name</label>
                    <input
                      id="profile-fullname"
                      type="text"
                      className="profile-field__input"
                      value={profileForm.fullName}
                      onChange={updateField(profileForm, setProfileForm)('fullName')}
                      placeholder="Enter your full name"
                    />
                  </div>

                  {/* Username */}
                  <div className="profile-field">
                    <label htmlFor="profile-username" className="profile-field__label">Username</label>
                    <div className="profile-field__input-wrapper">
                      <span className="profile-field__prefix">@</span>
                      <input
                        id="profile-username"
                        type="text"
                        className="profile-field__input profile-field__input--prefixed"
                        value={profileForm.username}
                        onChange={updateField(profileForm, setProfileForm)('username')}
                        placeholder="your-username"
                      />
                    </div>
                  </div>

                  {/* Avatar URL */}
                  <div className="profile-field">
                    <label htmlFor="profile-avatar" className="profile-field__label">Avatar URL</label>
                    <input
                      id="profile-avatar"
                      type="url"
                      className="profile-field__input"
                      value={profileForm.avatarUrl}
                      onChange={updateField(profileForm, setProfileForm)('avatarUrl')}
                      placeholder="https://example.com/avatar.png"
                    />
                    {profileForm.avatarUrl && (
                      <img
                        src={profileForm.avatarUrl}
                        alt="preview"
                        style={{ width: 48, height: 48, borderRadius: '50%', marginTop: 8, objectFit: 'cover', border: '2px solid rgba(255,255,255,0.15)' }}
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    )}
                  </div>

                  {/* Role — read only */}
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
              )}
            </div>
          )}

          {/* ─ Security Tab ─ */}
          {activeTab === 'security' && (
            <div className="profile-card glass">
              <div className="profile-card__header">
                <FiLock className="profile-card__header-icon" />
                <div>
                  <h2>Change Password</h2>
                  <p>Use a strong password to keep your account safe.</p>
                </div>
              </div>

              <form className="profile-form" onSubmit={handlePasswordChange}>
                <div className="profile-field">
                  <label htmlFor="current-password" className="profile-field__label">Current Password</label>
                  <div className="pw-field-wrap">
                    <input
                      id="current-password"
                      type={showPasswords.current ? 'text' : 'password'}
                      className="profile-field__input"
                      value={passwordForm.currentPassword}
                      onChange={updateField(passwordForm, setPasswordForm)('currentPassword')}
                      placeholder="Enter your current password"
                      required
                      autoComplete="current-password"
                    />
                    <button type="button" className="pw-eye" onClick={() => toggleShow('current')} tabIndex={-1}>
                      {showPasswords.current ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                    </button>
                  </div>
                  <span className="pw-hint">This is the password you use to log in</span>
                </div>

                {/* New password */}
                <div className="profile-field">
                  <label htmlFor="new-password" className="profile-field__label">New Password</label>
                  <div className="pw-field-wrap">
                    <input
                      id="new-password"
                      type={showPasswords.next ? 'text' : 'password'}
                      className="profile-field__input"
                      value={passwordForm.newPassword}
                      onChange={updateField(passwordForm, setPasswordForm)('newPassword')}
                      placeholder="Minimum 6 characters"
                      minLength={6}
                      required
                      autoComplete="new-password"
                    />
                    <button type="button" className="pw-eye" onClick={() => toggleShow('next')} tabIndex={-1}>
                      {showPasswords.next ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Confirm password */}
                <div className="profile-field">
                  <label htmlFor="confirm-new-password" className="profile-field__label">Confirm New Password</label>
                  <div className="pw-field-wrap">
                    <input
                      id="confirm-new-password"
                      type={showPasswords.confirm ? 'text' : 'password'}
                      className="profile-field__input"
                      value={passwordForm.confirmPassword}
                      onChange={updateField(passwordForm, setPasswordForm)('confirmPassword')}
                      placeholder="Re-enter new password"
                      required
                      autoComplete="new-password"
                    />
                    <button type="button" className="pw-eye" onClick={() => toggleShow('confirm')} tabIndex={-1}>
                      {showPasswords.confirm ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                    </button>
                  </div>
                  {passwordForm.confirmPassword && passwordForm.newPassword === passwordForm.confirmPassword && (
                    <span className="profile-field__check"><FiCheck /> Passwords match</span>
                  )}
                  {passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword && (
                    <span className="profile-field__check" style={{ color: '#ef4444' }}>✕ Passwords do not match</span>
                  )}
                </div>

                <motion.button
                  type="submit"
                  className="profile-save-btn"
                  disabled={saving || (passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {saving ? <div className="auth-spinner" /> : <><FiLock /><span>Update Password</span></>}
                </motion.button>
              </form>
            </div>
          )}

          {/* ─ My Cards (Activity) Tab ─ */}
          {activeTab === 'activity' && (
            <div className="profile-card glass">
              <div className="profile-card__header">
                <FiCreditCard className="profile-card__header-icon" />
                <div>
                  <h2>My Assigned Cards</h2>
                  <p>All cards currently assigned to you across all boards.</p>
                </div>
              </div>

              {activityLoading ? (
                <div className="profile-skeleton-group">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="skeleton" style={{ height: 60, borderRadius: 8, marginBottom: 8 }} />
                  ))}
                </div>
              ) : assignedCards.length === 0 ? (
                <div className="profile-empty-state">
                  <FiCreditCard size={40} style={{ opacity: 0.2, marginBottom: 12 }} />
                  <p>No cards assigned to you yet.</p>
                </div>
              ) : (
                <div className="profile-cards-list">
                  {assignedCards.map(c => (
                    <div key={c.cardId} className="profile-card-item">
                      <div className="profile-card-item__left">
                        <span
                          className="profile-card-item__priority"
                          style={{ background: (priorityColor[c.priority] || '#818cf8') + '22', color: priorityColor[c.priority] || '#818cf8' }}
                        >
                          {c.priority}
                        </span>
                        <span className="profile-card-item__title">{c.title}</span>
                      </div>
                      <div className="profile-card-item__right">
                        <span className="profile-card-item__status">{statusLabel[c.status] || c.status}</span>
                        {c.dueDate && (
                          <span className="profile-card-item__due">
                            <FiCalendar size={11} />
                            {new Date(c.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ─ Notifications Tab ─ */}
          {activeTab === 'notifications' && (
            <div className="profile-card glass">
              <div className="profile-card__header">
                <FiBell className="profile-card__header-icon" />
                <div>
                  <h2>Notifications</h2>
                  <p>All your past and present notifications.</p>
                </div>
              </div>

              {notificationsLoading ? (
                <div className="profile-skeleton-group">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="skeleton" style={{ height: 60, borderRadius: 8, marginBottom: 8 }} />
                  ))}
                </div>
              ) : notifications.length === 0 ? (
                <div className="profile-empty-state">
                  <FiBell size={40} style={{ opacity: 0.2, marginBottom: 12 }} />
                  <p>No notifications yet.</p>
                </div>
              ) : (
                <div className="profile-cards-list">
                  {notifications.map(n => (
                    <div key={n.notificationId} className={`profile-card-item ${!n.read ? 'unread' : ''}`} style={{ opacity: n.read ? 0.7 : 1 }}>
                      <div className="profile-card-item__left">
                        <span className="profile-card-item__priority" style={{ background: 'rgba(129, 140, 248, 0.1)', color: '#818cf8', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px' }}>
                          <FiBell size={16} />
                        </span>
                        <div>
                           <span className="profile-card-item__title" style={{ display: 'block', fontSize: '0.95rem' }}>{n.message}</span>
                           <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                             {new Date(n.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                           </span>
                        </div>
                      </div>
                      <div className="profile-card-item__right">
                        {!n.read && (
                          <button 
                            onClick={() => handleMarkAsRead(n.notificationId)}
                            style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', cursor: 'pointer' }}
                          >
                            Mark as Read
                          </button>
                        )}
                        {n.read && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Read</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ─ Danger Zone ─ */}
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
      </AnimatePresence>
    </div>
  );
}
