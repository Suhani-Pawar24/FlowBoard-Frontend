import api from './api';

const adminService = {
  // Users
  getAllUsers: async () => {
    const res = await api.get('/admin/users');
    return res.data;
  },
  suspendUser: async (userId) => {
    const res = await api.put(`/admin/users/${userId}/suspend`);
    return res.data;
  },
  activateUser: async (userId) => {
    const res = await api.put(`/admin/users/${userId}/activate`);
    return res.data;
  },
  deleteUser: async (userId) => {
    await api.delete(`/admin/users/${userId}`);
  },

  // Broadcasts
  sendBroadcast: async (message, title, targetRole) => {
    const res = await api.post('/admin/notifications/broadcast', { message, title, targetRole });
    return res.data;
  },
  getRecentBroadcasts: async () => {
    const res = await api.get('/admin/notifications/latest');
    return res.data;
  }
};

export default adminService;
