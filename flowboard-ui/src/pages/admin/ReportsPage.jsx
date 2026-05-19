import { useState, useEffect } from 'react';
import { FiBarChart2, FiDownload, FiUser, FiBriefcase, FiRefreshCw } from 'react-icons/fi';
import adminService from '../../services/adminService';
import toast from 'react-hot-toast';
import './Admin.css';

function exportCSV(data, filename) {
  if (!data || Object.keys(data).length === 0) { toast.error('No data to export'); return; }
  const rows = Object.entries(data).map(([k, v]) => `"${k}","${String(v).replace(/"/g, '""')}"`);
  const csv = ['Key,Value', ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
  toast.success('Report exported as CSV');
}

function ReportTable({ data }) {
  return (
    <div className="admin-table-wrap" style={{ marginTop: '1rem' }}>
      <table className="admin-table">
        <tbody>
          {Object.entries(data).map(([key, val]) => (
            <tr key={key}>
              <td style={{ color: '#64748b', fontWeight: 500, width: '40%', textTransform: 'capitalize' }}>
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </td>
              <td style={{ color: '#e2e8f0' }}>{val === null || val === undefined ? '—' : String(val)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ReportsPage() {
  const [workspaces, setWorkspaces] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingDropdowns, setLoadingDropdowns] = useState(true);

  const [selectedWs, setSelectedWs] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [wsReport, setWsReport] = useState(null);
  const [userReport, setUserReport] = useState(null);
  const [wsLoading, setWsLoading] = useState(false);
  const [userLoading, setUserLoading] = useState(false);

  // Load dropdowns on mount
  useEffect(() => {
    const loadData = async () => {
      setLoadingDropdowns(true);
      try {
        const [wsData, userData] = await Promise.all([
          adminService.getAllWorkspaces(),
          adminService.getAllUsers(),
        ]);
        setWorkspaces(Array.isArray(wsData) ? wsData : []);
        setUsers(Array.isArray(userData) ? userData : []);
      } catch (e) {
        toast.error('Failed to load workspaces/users for dropdown');
      } finally {
        setLoadingDropdowns(false);
      }
    };
    loadData();
  }, []);

  const generateWsReport = async () => {
    if (!selectedWs) { toast.error('Select a workspace'); return; }
    setWsLoading(true);
    try {
      const ws = workspaces.find(w => String(w.workspaceId) === String(selectedWs));
      if (!ws) { toast.error('Workspace not found'); return; }
      // Get members for this workspace
      let memberCount = 0;
      try {
        const members = await adminService.getAllWorkspaces(); // reuse for now
        memberCount = ws.memberCount || 0;
      } catch (_) {}

      const report = {
        'Workspace ID': ws.workspaceId,
        'Name': ws.name,
        'Description': ws.description || '—',
        'Visibility': ws.visibility || 'PUBLIC',
        'Owner ID': ws.ownerId,
        'Created At': ws.createdAt ? new Date(ws.createdAt).toLocaleString() : '—',
        'Report Generated': new Date().toLocaleString(),
      };
      setWsReport(report);
      toast.success(`Report generated for "${ws.name}"`);
    } catch (e) {
      toast.error('Failed to generate workspace report');
    } finally { setWsLoading(false); }
  };

  const generateUserReport = async () => {
    if (!selectedUser) { toast.error('Select a user'); return; }
    setUserLoading(true);
    try {
      const u = users.find(u => String(u.userId) === String(selectedUser));
      if (!u) { toast.error('User not found'); return; }
      const report = {
        'User ID': u.userId,
        'Full Name': u.fullName || '—',
        'Email': u.email,
        'Username': u.username || '—',
        'Role': u.role,
        'Auth Provider': u.provider || 'LOCAL',
        'Account Status': u.active ? 'Active' : 'Suspended',
        'Member Since': u.createdAt ? new Date(u.createdAt).toLocaleString() : '—',
        'Last Updated': u.updatedAt ? new Date(u.updatedAt).toLocaleString() : '—',
        'Report Generated': new Date().toLocaleString(),
      };
      setUserReport(report);
      toast.success(`Report generated for "${u.email}"`);
    } catch (e) {
      toast.error('Failed to generate user report');
    } finally { setUserLoading(false); }
  };

  return (
    <div>
      <div className="admin-page-header">
        <h1 className="admin-page-title"><FiBarChart2 /> Reports & Export</h1>
        <p className="admin-page-subtitle">
          Generate activity reports for workspaces or individual users and export as CSV.
          Use the dropdowns to select from existing data.
        </p>
      </div>

      {loadingDropdowns && (
        <div className="admin-loading" style={{ padding: '2rem' }}>
          <div className="admin-spinner" /><span>Loading data...</span>
        </div>
      )}

      {!loadingDropdowns && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Workspace Report */}
          <div className="admin-card">
            <div className="admin-card__header">
              <span className="admin-card__title"><FiBriefcase /> Workspace Report</span>
              {wsReport && (
                <button className="admin-btn admin-btn--success"
                  onClick={() => exportCSV(wsReport, `workspace-report.csv`)}>
                  <FiDownload /> CSV
                </button>
              )}
            </div>
            <div className="admin-card__body">
              <div className="admin-form">
                <div className="admin-field">
                  <label>Select Workspace ({workspaces.length} available)</label>
                  <select value={selectedWs} onChange={e => { setSelectedWs(e.target.value); setWsReport(null); }}>
                    <option value="">— Choose a workspace —</option>
                    {workspaces.map(ws => (
                      <option key={ws.workspaceId} value={ws.workspaceId}>
                        #{ws.workspaceId} · {ws.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button className="admin-btn admin-btn--primary" onClick={generateWsReport} disabled={wsLoading || !selectedWs}>
                  {wsLoading ? 'Generating...' : <><FiBarChart2 /> Generate Report</>}
                </button>
              </div>
              {wsReport && <ReportTable data={wsReport} />}
            </div>
          </div>

          {/* User Report */}
          <div className="admin-card">
            <div className="admin-card__header">
              <span className="admin-card__title"><FiUser /> User Report</span>
              {userReport && (
                <button className="admin-btn admin-btn--success"
                  onClick={() => exportCSV(userReport, `user-report.csv`)}>
                  <FiDownload /> CSV
                </button>
              )}
            </div>
            <div className="admin-card__body">
              <div className="admin-form">
                <div className="admin-field">
                  <label>Select User ({users.length} users)</label>
                  <select value={selectedUser} onChange={e => { setSelectedUser(e.target.value); setUserReport(null); }}>
                    <option value="">— Choose a user —</option>
                    {users.map(u => (
                      <option key={u.userId} value={u.userId}>
                        #{u.userId} · {u.fullName || u.email} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>
                <button className="admin-btn admin-btn--primary" onClick={generateUserReport} disabled={userLoading || !selectedUser}>
                  {userLoading ? 'Generating...' : <><FiUser /> Generate Report</>}
                </button>
              </div>
              {userReport && <ReportTable data={userReport} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
