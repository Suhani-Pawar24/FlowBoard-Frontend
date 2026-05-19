import { useState, useEffect, useMemo } from 'react';
import { FiFileText, FiSearch, FiDownload, FiRefreshCw, FiChevronLeft, FiChevronRight, FiFilter } from 'react-icons/fi';
import adminService from '../../services/adminService';
import toast from 'react-hot-toast';
import './Admin.css';

const ACTION_OPTIONS = [
  'ALL', 'USER_SUSPENDED', 'USER_REACTIVATED', 'USER_DELETED',
  'ROLE_CHANGED', 'BROADCAST_SENT'
];

const ACTION_BADGE = {
  USER_SUSPENDED: 'badge--amber', USER_REACTIVATED: 'badge--green',
  USER_DELETED: 'badge--red', ROLE_CHANGED: 'badge--purple',
  BROADCAST_SENT: 'badge--blue'
};

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState('ALL');
  const [search, setSearch] = useState('');

  const load = async (p = page, a = action) => {
    setLoading(true);
    try {
      const data = await adminService.getAuditLogs({
        action: a === 'ALL' ? '' : a,
        page: p, size: 25
      });
      setLogs(data?.content || data || []);
      setTotal(data?.totalElements || 0);
      setTotalPages(data?.totalPages || 1);
    } catch (e) {
      toast.error('Failed to load audit logs');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(0, action); setPage(0); }, [action]);

  const handleExport = async () => {
    try {
      const csv = await adminService.exportAuditLogs();
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'audit-logs.csv'; a.click();
      URL.revokeObjectURL(url);
      toast.success('Audit log exported');
    } catch { toast.error('Export failed'); }
  };

  const displayed = useMemo(() => {
    if (!search) return logs;
    const q = search.toLowerCase();
    return logs.filter(l =>
      l.action?.toLowerCase().includes(q) ||
      l.targetName?.toLowerCase().includes(q) ||
      l.performedByEmail?.toLowerCase().includes(q)
    );
  }, [logs, search]);

  return (
    <div>
      <div className="admin-page-header">
        <h1 className="admin-page-title"><FiFileText /> Audit Logs</h1>
        <p className="admin-page-subtitle">Track all significant platform admin actions · {total} total entries</p>
      </div>

      <div className="admin-card">
        <div className="admin-card__header">
          <span className="admin-card__title"><FiFileText /> Log Entries</span>
          <div className="admin-card__actions">
            <button onClick={() => load(page, action)} className="admin-btn admin-btn--ghost"><FiRefreshCw /> Refresh</button>
            <button onClick={handleExport} className="admin-btn admin-btn--primary"><FiDownload /> Export CSV</button>
          </div>
        </div>
        <div className="admin-card__body">
          <div className="admin-filters">
            <div className="admin-search">
              <FiSearch />
              <input placeholder="Search by action, user, or target..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="admin-select" value={action} onChange={e => setAction(e.target.value)}>
              {ACTION_OPTIONS.map(a => <option key={a} value={a}>{a === 'ALL' ? 'All Actions' : a.replace(/_/g, ' ')}</option>)}
            </select>
          </div>

          {loading ? (
            <div className="admin-loading"><div className="admin-spinner" /><span>Loading logs...</span></div>
          ) : displayed.length === 0 ? (
            <div className="admin-empty"><FiFileText /><h3>No logs found</h3><p>Admin actions will appear here</p></div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Action</th><th>Performed By</th><th>Target</th>
                    <th>Target Name</th><th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {displayed.map(log => (
                    <tr key={log.id}>
                      <td>
                        <span className={`badge ${ACTION_BADGE[log.action] || 'badge--gray'}`}>
                          {log.action?.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                        {log.performedByEmail || `User #${log.performedBy}`}
                      </td>
                      <td>
                        {log.targetEntity && (
                          <span className="badge badge--gray">{log.targetEntity}</span>
                        )}
                      </td>
                      <td style={{ color: '#cbd5e1', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {log.targetName || '—'}
                      </td>
                      <td style={{ color: '#64748b', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                        {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="admin-pagination">
            <button className="admin-page-btn" disabled={page === 0} onClick={() => { setPage(p => p - 1); load(page - 1, action); }}>
              <FiChevronLeft />
            </button>
            <span style={{ color: '#94a3b8', fontSize: '0.85rem', padding: '0 0.75rem' }}>
              Page {page + 1} of {totalPages}
            </span>
            <button className="admin-page-btn" disabled={page >= totalPages - 1} onClick={() => { setPage(p => p + 1); load(page + 1, action); }}>
              <FiChevronRight />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
