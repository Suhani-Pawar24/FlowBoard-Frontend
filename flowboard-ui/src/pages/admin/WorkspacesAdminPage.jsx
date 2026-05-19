import { useState, useEffect, useMemo } from 'react';
import { FiBriefcase, FiSearch, FiTrash2, FiRefreshCw, FiUsers, FiTrello } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import adminService from '../../services/adminService';
import toast from 'react-hot-toast';
import './Admin.css';

export default function WorkspacesAdminPage() {
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [confirm, setConfirm] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminService.getAllWorkspaces();
      setWorkspaces(Array.isArray(data) ? data : []);
    } catch { toast.error('Failed to load workspaces'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    if (!search) return workspaces;
    const q = search.toLowerCase();
    return workspaces.filter(w => w.name?.toLowerCase().includes(q) || w.description?.toLowerCase().includes(q));
  }, [workspaces, search]);

  const handleDelete = async (ws) => {
    try {
      await adminService.adminDeleteWorkspace(ws.workspaceId);
      toast.success(`Workspace "${ws.name}" deleted`);
      load();
    } catch (e) { toast.error(e.message || 'Delete failed'); }
    setConfirm(null);
  };

  return (
    <div>
      {confirm && (
        <div className="admin-modal-overlay" onClick={() => setConfirm(null)}>
          <motion.div className="admin-modal" onClick={e => e.stopPropagation()}
            initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="admin-modal__title"><FiTrash2 style={{ color: '#f87171' }} /> Delete Workspace</div>
            <div className="admin-modal__body">
              Permanently delete <strong style={{ color: '#f1f5f9' }}>"{confirm.name}"</strong>?
              This will also remove all boards within it. This cannot be undone.
            </div>
            <div className="admin-modal__actions">
              <button className="admin-btn admin-btn--ghost" onClick={() => setConfirm(null)}>Cancel</button>
              <button className="admin-btn admin-btn--danger" onClick={() => handleDelete(confirm)}>Delete</button>
            </div>
          </motion.div>
        </div>
      )}

      <div className="admin-page-header">
        <h1 className="admin-page-title"><FiBriefcase /> Workspace Management</h1>
        <p className="admin-page-subtitle">{workspaces.length} workspaces across the platform</p>
      </div>

      <div className="admin-card">
        <div className="admin-card__header">
          <span className="admin-card__title"><FiBriefcase /> All Workspaces</span>
          <button onClick={load} className="admin-btn admin-btn--ghost"><FiRefreshCw /> Refresh</button>
        </div>
        <div className="admin-card__body">
          <div className="admin-filters">
            <div className="admin-search">
              <FiSearch />
              <input placeholder="Search workspaces..." value={search}
                onChange={e => setSearch(e.target.value)} />
            </div>
          </div>

          {loading ? (
            <div className="admin-loading"><div className="admin-spinner" /><span>Loading workspaces...</span></div>
          ) : filtered.length === 0 ? (
            <div className="admin-empty"><FiBriefcase /><h3>No workspaces found</h3></div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Workspace</th><th>Description</th><th>Visibility</th>
                    <th>Owner ID</th><th>Created</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(ws => (
                    <tr key={ws.workspaceId}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <div className="admin-avatar" style={{ background: 'linear-gradient(135deg, #059669, #10b981)' }}>
                            {(ws.name || 'W')[0].toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 600, color: '#e2e8f0' }}>{ws.name}</span>
                        </div>
                      </td>
                      <td style={{ color: '#64748b', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {ws.description || '—'}
                      </td>
                      <td>
                        <span className={`badge ${ws.visibility === 'PUBLIC' ? 'badge--green' : 'badge--amber'}`}>
                          {ws.visibility || 'PUBLIC'}
                        </span>
                      </td>
                      <td style={{ color: '#94a3b8' }}>#{ws.ownerId}</td>
                      <td style={{ color: '#64748b', fontSize: '0.8rem' }}>
                        {ws.createdAt ? new Date(ws.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <button className="admin-btn admin-btn--danger" onClick={() => setConfirm(ws)}>
                          <FiTrash2 /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
