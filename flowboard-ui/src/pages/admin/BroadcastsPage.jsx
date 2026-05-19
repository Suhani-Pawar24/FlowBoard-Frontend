import { useState, useEffect } from 'react';
import { FiSend, FiClock, FiRefreshCw, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import adminService from '../../services/adminService';
import toast from 'react-hot-toast';
import './Admin.css';

export default function BroadcastsPage() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState('ALL');
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [histPage, setHistPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const loadHistory = async (p = 0) => {
    setLoadingHistory(true);
    try {
      const data = await adminService.getBroadcastHistory(p);
      setHistory(data?.content || (Array.isArray(data) ? data : []));
      setTotalPages(data?.totalPages || 1);
    } catch { toast.error('Failed to load broadcast history'); }
    finally { setLoadingHistory(false); }
  };

  useEffect(() => { loadHistory(0); }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) { toast.error('Message cannot be empty'); return; }
    setSending(true);
    try {
      await adminService.sendBroadcast(title || 'Platform Announcement', message, targetRole);
      toast.success('Broadcast sent!');
      setTitle(''); setMessage(''); setTargetRole('ALL');
      loadHistory(0);
    } catch (e) {
      toast.error(e.message || 'Failed to send');
    } finally { setSending(false); }
  };

  const ROLE_BADGE = { ALL: 'badge--purple', USER: 'badge--blue', ADMIN: 'badge--amber' };

  return (
    <div>
      <div className="admin-page-header">
        <h1 className="admin-page-title"><FiSend /> Broadcast Notifications</h1>
        <p className="admin-page-subtitle">Send platform-wide announcements to all or targeted user groups</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
        <div className="admin-card">
          <div className="admin-card__header">
            <span className="admin-card__title"><FiSend /> Compose Broadcast</span>
          </div>
          <div className="admin-card__body">
            <form onSubmit={handleSend} className="admin-form">
              <div className="admin-field">
                <label>Title</label>
                <input type="text" placeholder="Platform Announcement" value={title} onChange={e => setTitle(e.target.value)} />
              </div>
              <div className="admin-field">
                <label>Message <span style={{ color: '#f87171' }}>*</span></label>
                <textarea placeholder="Enter your message..." value={message} onChange={e => setMessage(e.target.value)} rows={5} required />
              </div>
              <div className="admin-field">
                <label>Target Audience</label>
                <select value={targetRole} onChange={e => setTargetRole(e.target.value)}>
                  <option value="ALL">All Users</option>
                  <option value="USER">Standard Users Only</option>
                  <option value="ADMIN">Admins Only</option>
                </select>
              </div>
              <button type="submit" className="admin-btn admin-btn--primary" style={{ padding: '0.7rem 1.5rem' }} disabled={sending}>
                {sending ? 'Sending...' : <><FiSend /> Send Broadcast</>}
              </button>
            </form>
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-card__header">
            <span className="admin-card__title"><FiClock /> Broadcast History</span>
            <button onClick={() => loadHistory(0)} className="admin-btn admin-btn--ghost"><FiRefreshCw /></button>
          </div>
          <div className="admin-card__body" style={{ padding: '0.75rem' }}>
            {loadingHistory ? (
              <div className="admin-loading" style={{ padding: '2rem' }}><div className="admin-spinner" /></div>
            ) : history.length === 0 ? (
              <div className="admin-empty" style={{ padding: '2rem' }}><FiSend /><p>No broadcasts yet</p></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {history.map((b, i) => (
                  <div key={b.id || i} style={{ padding: '0.85rem 1rem', background: 'rgba(15,23,42,0.6)', borderRadius: '10px', border: '1px solid rgba(99,102,241,0.1)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                      <span style={{ fontWeight: 600, color: '#e2e8f0', fontSize: '0.88rem' }}>{b.title}</span>
                      <span className={`badge ${ROLE_BADGE[b.targetRole] || 'badge--gray'}`}>{b.targetRole || 'ALL'}</span>
                    </div>
                    <p style={{ color: '#94a3b8', fontSize: '0.82rem', margin: '0 0 0.35rem' }}>
                      {(b.message || '').slice(0, 100)}{b.message?.length > 100 ? '…' : ''}
                    </p>
                    <span style={{ color: '#475569', fontSize: '0.75rem' }}>
                      {b.sentAt ? new Date(b.sentAt).toLocaleString() : '—'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          {totalPages > 1 && (
            <div className="admin-pagination">
              <button className="admin-page-btn" disabled={histPage === 0} onClick={() => { setHistPage(p => p - 1); loadHistory(histPage - 1); }}><FiChevronLeft /></button>
              <span style={{ color: '#94a3b8', fontSize: '0.82rem' }}>Page {histPage + 1} / {totalPages}</span>
              <button className="admin-page-btn" disabled={histPage >= totalPages - 1} onClick={() => { setHistPage(p => p + 1); loadHistory(histPage + 1); }}><FiChevronRight /></button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
