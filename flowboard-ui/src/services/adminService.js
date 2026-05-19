/**
 * adminService.js — Complete Admin API Service
 * All calls go through the API Gateway at localhost:8080
 */

import api from './api';

const BASE = '/admin';

const adminService = {
  // ─── ANALYTICS ───────────────────────────────────────────────────────────
  getAnalytics: () => api.get(`${BASE}/analytics`),

  // ─── USER MANAGEMENT ─────────────────────────────────────────────────────
  getAllUsers: () => api.get(`${BASE}/users`),
  getUserById: (id) => api.get(`${BASE}/users/${id}`),
  suspendUser: (id) => api.put(`${BASE}/users/${id}/suspend`),
  activateUser: (id) => api.put(`${BASE}/users/${id}/activate`),
  deleteUser: (id) => api.delete(`${BASE}/users/${id}`),

  // New actions endpoints with audit logging
  suspendUserAudit:    (id) => api.put(`${BASE}/users/actions/${id}/suspend`),
  reactivateUserAudit: (id) => api.put(`${BASE}/users/actions/${id}/reactivate`),
  deleteUserAudit:     (id) => api.delete(`${BASE}/users/actions/${id}`),
  changeUserRole:      (id, newRole) => api.put(`${BASE}/users/actions/${id}/role?newRole=${newRole}`),

  // ─── AUDIT LOGS ──────────────────────────────────────────────────────────
  getAuditLogs: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.action) qs.append('action', params.action);
    if (params.performedBy) qs.append('performedBy', params.performedBy);
    if (params.start) qs.append('start', params.start);
    if (params.end) qs.append('end', params.end);
    qs.append('page', params.page ?? 0);
    qs.append('size', params.size ?? 25);
    return api.get(`${BASE}/audit-logs?${qs.toString()}`);
  },
  exportAuditLogs: () => {
    const token = localStorage.getItem('flowboard_token') || sessionStorage.getItem('flowboard_token');
    return fetch('http://localhost:8080/admin/audit-logs/export', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r => r.text());
  },

  // ─── BROADCASTS ──────────────────────────────────────────────────────────
  sendBroadcast: async (title, message, targetRole) => {
    const token = localStorage.getItem('flowboard_token') || sessionStorage.getItem('flowboard_token');
    const res = await fetch('http://localhost:8080/admin/notifications/broadcast', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ title, message, targetRole })
    });
    if (!res.ok) {
      const text = await res.text();
      let errStr = `Request failed (${res.status})`;
      try { errStr = JSON.parse(text).message || errStr; } catch { errStr = text || errStr; }
      throw new Error(errStr);
    }
    return res.text().then(t => t ? JSON.parse(t) : {});
  },
  getBroadcastHistory: (page = 0) =>
    api.get(`${BASE}/notifications/broadcasts?page=${page}&size=20`),

  // ─── OVERDUE CARDS ───────────────────────────────────────────────────────
  getOverdueCards: () => api.get(`${BASE}/overdue-cards`),
  sendOverdueReminders: () => api.post(`${BASE}/overdue-cards/remind`, {}),


  // ─── WORKSPACES (proxy through workspace-service) ────────────────────────
  getAllWorkspaces: () => api.get('/workspaces/all'),
  adminDeleteWorkspace: (id) => api.delete(`/workspaces/${id}`),

  // ─── BOARDS (proxy through board-service) ────────────────────────────────
  getAllBoards: () => api.get('/boards/all'),
  adminDeleteBoard: (id) => api.delete(`/boards/${id}`),
  adminCloseBoard:  (id) => api.put(`/boards/${id}/close`),
  adminReopenBoard: (id) => api.put(`/boards/${id}/reopen`),
};

export default adminService;
