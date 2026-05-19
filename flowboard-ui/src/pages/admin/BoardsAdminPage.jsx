import { useState, useEffect, useMemo } from 'react';
import { FiTrello, FiSearch, FiTrash2, FiRefreshCw, FiLock, FiUnlock } from 'react-icons/fi';
import { motion } from 'framer-motion';
import adminService from '../../services/adminService';
import toast from 'react-hot-toast';
import './Admin.css';

export default function BoardsAdminPage() {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [confirm, setConfirm] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminService.getAllBoards();
      setBoards(Array.isArray(data) ? data : []);
    } catch { toast.error('Failed to load boards'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return boards.filter(b => {
      const q = search.toLowerCase();
      const matchSearch = !q || b.name?.toLowerCase().includes(q);
      const matchStatus = filterStatus === 'ALL' || b.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [boards, search, filterStatus]);

  const handleDelete = async (board) => {
    try {
      await adminService.adminDeleteBoard(board.boardId);
      toast.success(`Board "${board.name}" deleted`);
      load();
    } catch (e) { toast.error(e.message || 'Delete failed'); }
    setConfirm(null);
  };

  const handleClose = async (board) => {
    try {
      await adminService.adminCloseBoard(board.boardId);
      toast.success(`Board "${board.name}" closed`);
      load();
    } catch (e) { toast.error(e.message || 'Failed to close board'); }
  };

  const handleReopen = async (board) => {
    try {
      await adminService.adminReopenBoard(board.boardId);
      toast.success(`Board "${board.name}" reopened`);
      load();
    } catch (e) { toast.error(e.message || 'Failed to reopen board'); }
  };

  return (
    <div>
      {confirm && (
        <div className="admin-modal-overlay" onClick={() => setConfirm(null)}>
          <motion.div className="admin-modal" onClick={e => e.stopPropagation()}
            initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="admin-modal__title"><FiTrash2 style={{ color: '#f87171' }} /> Delete Board</div>
            <div className="admin-modal__body">
              Permanently delete <strong style={{ color: '#f1f5f9' }}>"{confirm.name}"</strong>?
              All lists and cards will be removed. This cannot be undone.
            </div>
            <div className="admin-modal__actions">
              <button className="admin-btn admin-btn--ghost" onClick={() => setConfirm(null)}>Cancel</button>
              <button className="admin-btn admin-btn--danger" onClick={() => handleDelete(confirm)}>Delete Board</button>
            </div>
          </motion.div>
        </div>
      )}

      <div className="admin-page-header">
        <h1 className="admin-page-title"><FiTrello /> Board Management</h1>
        <p className="admin-page-subtitle">
          {boards.length} boards · {boards.filter(b => b.status !== 'CLOSED').length} open ·{' '}
          {boards.filter(b => b.status === 'CLOSED').length} closed
        </p>
      </div>

      <div className="admin-card">
        <div className="admin-card__header">
          <span className="admin-card__title"><FiTrello /> All Boards</span>
          <button onClick={load} className="admin-btn admin-btn--ghost"><FiRefreshCw /> Refresh</button>
        </div>
        <div className="admin-card__body">
          <div className="admin-filters">
            <div className="admin-search">
              <FiSearch />
              <input placeholder="Search boards..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="admin-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="ALL">All Status</option>
              <option value="OPEN">Open</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>

          {loading ? (
            <div className="admin-loading"><div className="admin-spinner" /><span>Loading boards...</span></div>
          ) : filtered.length === 0 ? (
            <div className="admin-empty"><FiTrello /><h3>No boards found</h3></div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Board</th><th>Workspace</th><th>Status</th>
                    <th>Visibility</th><th>Creator</th><th>Created</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(b => (
                    <tr key={b.boardId}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <div className="admin-avatar" style={{ background: 'linear-gradient(135deg, #7c3aed, #6366f1)', borderRadius: '8px' }}>
                            {(b.name || 'B')[0].toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 600, color: '#e2e8f0' }}>{b.name}</span>
                        </div>
                      </td>
                      <td style={{ color: '#64748b' }}>
                        {b.workspaceId ? `Workspace #${b.workspaceId}` : '—'}
                      </td>
                      <td>
                        <span className={`badge ${b.status === 'CLOSED' ? 'badge--red' : 'badge--green'}`}>
                          {b.status || 'OPEN'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${b.visibility === 'PUBLIC' ? 'badge--blue' : 'badge--gray'}`}>
                          {b.visibility || 'PRIVATE'}
                        </span>
                      </td>
                      <td style={{ color: '#94a3b8' }}>#{b.createdById}</td>
                      <td style={{ color: '#64748b', fontSize: '0.8rem' }}>
                        {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <div className="admin-btn-group">
                          {b.status === 'CLOSED'
                            ? <button className="admin-btn admin-btn--success" onClick={() => handleReopen(b)}>
                                <FiUnlock /> Reopen
                              </button>
                            : <button className="admin-btn admin-btn--amber" onClick={() => handleClose(b)}>
                                <FiLock /> Close
                              </button>
                          }
                          <button className="admin-btn admin-btn--danger" onClick={() => setConfirm(b)}>
                            <FiTrash2 />
                          </button>
                        </div>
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
