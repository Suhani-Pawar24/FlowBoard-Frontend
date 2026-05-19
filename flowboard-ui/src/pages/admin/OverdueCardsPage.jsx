import { useState, useEffect } from 'react';
import { FiAlertTriangle, FiRefreshCw, FiSearch, FiExternalLink, FiMail } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';
import toast from 'react-hot-toast';
import './Admin.css';

function getDaysOverdue(dueDate) {
  if (!dueDate) return 0;
  const now = new Date();
  const due = new Date(dueDate);
  const diff = Math.floor((now - due) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export default function OverdueCardsPage() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reminding, setReminding] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminService.getOverdueCards();
      setCards(Array.isArray(data) ? data : []);
    } catch { toast.error('Failed to load overdue cards'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSendReminders = async () => {
    const assignedCount = cards.filter(c => c.assigneeId).length;
    if (assignedCount === 0) {
      toast.error('No overdue cards have assignees — nothing to remind.');
      return;
    }
    setReminding(true);
    const toastId = toast.loading(`Sending reminders to ${assignedCount} assignee(s)…`);
    try {
      const result = await adminService.sendOverdueReminders();
      toast.dismiss(toastId);
      if (result?.status === 'no_overdue' || result?.status === 'no_assignees') {
        toast(result.message || 'Nothing to remind.', { icon: 'ℹ️' });
      } else {
        toast.success(
          result?.message || `Reminders sent! ${result?.emailsSent ?? 0} email(s) dispatched.`,
          { duration: 5000 }
        );
      }
    } catch (e) {
      toast.dismiss(toastId);
      toast.error(e?.message || 'Failed to send reminders');
    } finally {
      setReminding(false);
    }
  };

  const filtered = cards.filter(c => {
    const q = search.toLowerCase();
    return !q || c.title?.toLowerCase().includes(q);
  });

  const getSeverityClass = (days) => {
    if (days >= 7) return 'badge--red';
    if (days >= 3) return 'badge--amber';
    return 'badge--purple';
  };

  const assignedOverdue = cards.filter(c => c.assigneeId).length;

  return (
    <div>
      <div className="admin-page-header">
        <h1 className="admin-page-title"><FiAlertTriangle /> Overdue Card Monitoring</h1>
        <p className="admin-page-subtitle">
          {cards.length} overdue cards requiring attention · SLA monitoring dashboard
        </p>
      </div>

      {/* Summary Stats */}
      <div className="admin-stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon--red"><FiAlertTriangle /></div>
          <div className="admin-stat-info">
            <span className="admin-stat-value">{cards.length}</span>
            <span className="admin-stat-label">Total Overdue</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon--amber"><FiAlertTriangle /></div>
          <div className="admin-stat-info">
            <span className="admin-stat-value">{cards.filter(c => getDaysOverdue(c.dueDate) >= 3).length}</span>
            <span className="admin-stat-label">3+ Days Overdue</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon--red"><FiAlertTriangle /></div>
          <div className="admin-stat-info">
            <span className="admin-stat-value">{cards.filter(c => getDaysOverdue(c.dueDate) >= 7).length}</span>
            <span className="admin-stat-label">Critical (7+ Days)</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon--blue"><FiMail /></div>
          <div className="admin-stat-info">
            <span className="admin-stat-value">{assignedOverdue}</span>
            <span className="admin-stat-label">With Assignees</span>
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card__header">
          <span className="admin-card__title"><FiAlertTriangle /> Overdue Cards</span>
          <div className="admin-card__actions">
            <button
              className="admin-btn admin-btn--primary"
              onClick={handleSendReminders}
              disabled={reminding || loading || assignedOverdue === 0}
              title={assignedOverdue === 0 ? 'No assignees on overdue cards' : `Send reminders to ${assignedOverdue} assignee(s)`}
            >
              {reminding ? (
                <><div className="admin-spinner" style={{ width: 14, height: 14, borderWidth: 2, display: 'inline-block', marginRight: 6 }} />Sending...</>
              ) : (
                <><FiMail /> Send Bulk Reminders ({assignedOverdue})</>
              )}
            </button>
            <button onClick={load} className="admin-btn admin-btn--ghost"><FiRefreshCw /> Refresh</button>
          </div>
        </div>
        <div className="admin-card__body">
          {/* Reminder info banner */}
          {assignedOverdue > 0 && (
            <div style={{
              background: 'rgba(251,191,36,0.08)',
              border: '1px solid rgba(251,191,36,0.25)',
              borderRadius: 8,
              padding: '0.65rem 1rem',
              marginBottom: '1rem',
              color: '#fbbf24',
              fontSize: '0.84rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <FiMail />
              <span>
                <strong>{assignedOverdue} card(s)</strong> have assignees — clicking "Send Bulk Reminders"
                will dispatch both a WebSocket notification and an email to each assignee.
              </span>
            </div>
          )}

          <div className="admin-filters">
            <div className="admin-search">
              <FiSearch />
              <input placeholder="Search by card title..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>

          {loading ? (
            <div className="admin-loading"><div className="admin-spinner" /><span>Loading overdue cards...</span></div>
          ) : filtered.length === 0 ? (
            <div className="admin-empty">
              <FiAlertTriangle />
              <h3>{search ? 'No cards match your search' : 'No overdue cards!'}</h3>
              <p>{!search && 'All cards are on track.'}</p>
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Card Title</th><th>Status</th><th>Priority</th>
                    <th>Due Date</th><th>Days Overdue</th><th>Assignee</th><th>Navigate</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(card => {
                    const days = getDaysOverdue(card.dueDate);
                    return (
                      <tr key={card.cardId}>
                        <td>
                          <span style={{ fontWeight: 500, color: '#e2e8f0' }}>{card.title}</span>
                        </td>
                        <td>
                          <span className="badge badge--gray">{card.status || 'TODO'}</span>
                        </td>
                        <td>
                          {card.priority && (
                            <span className={`badge ${card.priority === 'HIGH' ? 'badge--red' : card.priority === 'MEDIUM' ? 'badge--amber' : 'badge--gray'}`}>
                              {card.priority}
                            </span>
                          )}
                        </td>
                        <td style={{ color: '#f87171', fontSize: '0.85rem' }}>
                          {card.dueDate ? new Date(card.dueDate).toLocaleDateString() : '—'}
                        </td>
                        <td>
                          <span className={`badge ${getSeverityClass(days)}`}>
                            {days} day{days !== 1 ? 's' : ''} overdue
                          </span>
                        </td>
                        <td style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                          {card.assigneeId ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                              <FiMail size={12} style={{ color: '#7c5cfc' }} />
                              User #{card.assigneeId}
                            </span>
                          ) : (
                            <span style={{ color: '#475569' }}>— unassigned</span>
                          )}
                        </td>
                        <td>
                          {card.boardId && (
                            <Link to={`/boards/${card.boardId}`} className="admin-btn admin-btn--ghost" style={{ fontSize: '0.78rem' }}>
                              <FiExternalLink /> Open Board
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
