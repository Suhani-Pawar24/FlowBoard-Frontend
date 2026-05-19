import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiUsers, FiSearch, FiTrash2, FiShield, FiUser,
  FiCheckCircle, FiXCircle, FiChevronLeft, FiChevronRight, FiX
} from 'react-icons/fi';
import adminService from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './Admin.css';

const PAGE_SIZE = 20;

function ConfirmModal({ open, title, message, onConfirm, onCancel, danger = true }) {
  if (!open) return null;
  return (
    <div className="admin-modal-overlay" onClick={onCancel}>
      <motion.div className="admin-modal" onClick={e => e.stopPropagation()}
        initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div className="admin-modal__title">{danger ? <FiXCircle style={{ color: '#f87171' }} /> : <FiCheckCircle style={{ color: '#34d399' }} />}{title}</div>
        <div className="admin-modal__body">{message}</div>
        <div className="admin-modal__actions">
          <button className="admin-btn admin-btn--ghost" onClick={onCancel}>Cancel</button>
          <button className={`admin-btn ${danger ? 'admin-btn--danger' : 'admin-btn--success'}`} onClick={onConfirm}>Confirm</button>
        </div>
      </motion.div>
    </div>
  );
}

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterProvider, setFilterProvider] = useState('ALL');
  const [page, setPage] = useState(0);
  const [confirm, setConfirm] = useState(null); // { type, user }
  const { user: currentUser } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminService.getAllUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (e) {
      toast.error('Failed to load users');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return users.filter(u => {
      const q = search.toLowerCase();
      const matchSearch = !q || u.fullName?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
      const matchRole = filterRole === 'ALL' || u.role === filterRole;
      const matchStatus = filterStatus === 'ALL' || (filterStatus === 'ACTIVE' ? u.active : !u.active);
      const p = u.provider || 'LOCAL';
      const matchProvider = filterProvider === 'ALL' || 
          (filterProvider === 'SOCIAL' && p !== 'LOCAL') || 
          p === filterProvider;
      return matchSearch && matchRole && matchStatus && matchProvider;
    });
  }, [users, search, filterRole, filterStatus, filterProvider]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageData = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const act = async (type, u) => {
    try {
      if (type === 'suspend')     { await adminService.suspendUserAudit(u.userId);     toast.success(`${u.email} suspended`); }
      if (type === 'reactivate')  { await adminService.reactivateUserAudit(u.userId);  toast.success(`${u.email} reactivated`); }
      if (type === 'delete')      { await adminService.deleteUserAudit(u.userId);      toast.success('User deleted'); }
      if (type === 'makeAdmin')   { await adminService.changeUserRole(u.userId, 'ADMIN'); toast.success('Role changed to ADMIN'); }
      if (type === 'makeUser')    { await adminService.changeUserRole(u.userId, 'USER');  toast.success('Role changed to USER'); }
      load();
    } catch (e) {
      toast.error(e.message || 'Action failed');
    }
    setConfirm(null);
  };

  const confirmAction = (type, user) => {
    const messages = {
      suspend:    { title: 'Suspend User', msg: `Suspend ${user.email}? They will be unable to log in.`,  danger: true  },
      reactivate: { title: 'Reactivate User', msg: `Reactivate ${user.email}?`,                           danger: false },
      delete:     { title: 'Delete User', msg: `Permanently delete ${user.email}? This cannot be undone.`,danger: true  },
      makeAdmin:  { title: 'Promote to Admin', msg: `Give ${user.email} Platform Admin privileges?`,      danger: false },
      makeUser:   { title: 'Demote to User', msg: `Remove admin privileges from ${user.email}?`,          danger: true  },
    };
    setConfirm({ type, user, ...messages[type] });
  };

  return (
    <div>
      <ConfirmModal
        open={!!confirm}
        title={confirm?.title}
        message={confirm?.msg}
        danger={confirm?.danger}
        onConfirm={() => act(confirm.type, confirm.user)}
        onCancel={() => setConfirm(null)}
      />

      <div className="admin-page-header">
        <h1 className="admin-page-title"><FiUsers /> User Management</h1>
        <p className="admin-page-subtitle">{users.length} registered users · {users.filter(u => u.active).length} active</p>
      </div>

      <div className="admin-card">
        <div className="admin-card__header">
          <span className="admin-card__title"><FiUsers /> All Users</span>
          <button onClick={load} className="admin-btn admin-btn--ghost">Refresh</button>
        </div>
        <div className="admin-card__body">
          <div className="admin-filters">
            <div className="admin-search">
              <FiSearch />
              <input placeholder="Search by name or email..." value={search}
                onChange={e => { setSearch(e.target.value); setPage(0); }} />
            </div>
            <select className="admin-select" value={filterRole} onChange={e => { setFilterRole(e.target.value); setPage(0); }}>
              <option value="ALL">All Roles</option>
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>
            <select className="admin-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(0); }}>
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
            <select className="admin-select" value={filterProvider} onChange={e => { setFilterProvider(e.target.value); setPage(0); }}>
              <option value="ALL">All Providers</option>
              <option value="LOCAL">Local</option>
              <option value="SOCIAL">Any Social</option>
            </select>
          </div>

          {loading ? (
            <div className="admin-loading"><div className="admin-spinner" /><span>Loading...</span></div>
          ) : pageData.length === 0 ? (
            <div className="admin-empty"><FiUsers /><h3>No users found</h3></div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th><th>Email</th><th>Provider</th>
                    <th>Role</th><th>Status</th><th>Joined</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageData.map(u => {
                    const isSelf = currentUser && u.userId === currentUser.userId;
                    return (
                    <tr key={u.userId} style={isSelf ? { background: 'rgba(139,92,246,0.08)' } : {}}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <div className="admin-avatar">{(u.fullName || u.email || '?')[0].toUpperCase()}</div>
                          <span style={{ fontWeight: 500, color: '#e2e8f0' }}>
                            {u.fullName || '—'}
                            {isSelf && <span style={{ marginLeft: '0.4rem', fontSize: '0.72rem', color: '#a78bfa', fontWeight: 600 }}>(You)</span>}
                          </span>
                        </div>
                      </td>
                      <td style={{ color: '#94a3b8' }}>{u.email}</td>
                      <td>
                        <span className={`badge ${(u.provider && u.provider !== 'LOCAL') ? 'badge--blue' : 'badge--gray'}`}>
                          {u.provider || 'LOCAL'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${u.role === 'ADMIN' ? 'badge--purple' : 'badge--gray'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${u.active ? 'badge--green' : 'badge--red'}`}>
                          {u.active ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td style={{ color: '#64748b', fontSize: '0.8rem' }}>
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <div className="admin-btn-group">
                          {!isSelf && (u.active
                            ? <button className="admin-btn admin-btn--amber" onClick={() => confirmAction('suspend', u)}>Suspend</button>
                            : <button className="admin-btn admin-btn--success" onClick={() => confirmAction('reactivate', u)}>Activate</button>
                          )}
                          {!isSelf && (u.role === 'ADMIN'
                            ? <button className="admin-btn admin-btn--ghost" onClick={() => confirmAction('makeUser', u)}><FiUser /> Demote</button>
                            : <button className="admin-btn admin-btn--primary" onClick={() => confirmAction('makeAdmin', u)}><FiShield /> Promote</button>
                          )}
                          {!isSelf && (
                            <button className="admin-btn admin-btn--danger" onClick={() => confirmAction('delete', u)}><FiTrash2 /></button>
                          )}
                          {isSelf && <span style={{ color: '#64748b', fontSize: '0.78rem', fontStyle: 'italic' }}>Your account</span>}
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="admin-pagination">
            <button className="admin-page-btn" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
              <FiChevronLeft />
            </button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => (
              <button key={i} className={`admin-page-btn ${i === page ? 'admin-page-btn--active' : ''}`} onClick={() => setPage(i)}>
                {i + 1}
              </button>
            ))}
            <button className="admin-page-btn" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>
              <FiChevronRight />
            </button>
            <span style={{ color: '#64748b', fontSize: '0.82rem', marginLeft: '0.5rem' }}>
              {filtered.length} users
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
