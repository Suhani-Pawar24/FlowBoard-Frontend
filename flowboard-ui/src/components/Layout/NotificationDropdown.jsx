import { useState, useEffect, useRef, useCallback } from 'react';
import { FiBell, FiCheck } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api, { getStoredToken } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useWebSocket } from '../../context/WebSocketContext';

export default function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [broadcastModal, setBroadcastModal] = useState(null);
  const dropdownRef = useRef(null);
  const subscriptionRef = useRef(null);

  // IDs of SYSTEM notifications already shown as modal — prevents re-showing
  const shownIds = useRef(new Set());

  // Use AuthContext so userId is reactive (updates when user logs in/out)
  const { user } = useAuth();
  const userId = user?.userId;

  const clients = useWebSocket();
  const notification = clients?.notification;

  // ─── Fetch helpers ─────────────────────────────────────────────────────────

  const fetchUnreadCount = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await api.get(`/notifications/recipient/${userId}/unread/count`);
      setUnreadCount(typeof data?.count === 'number' ? data.count : 0);
    } catch (e) {
      console.error('[NotificationDropdown] fetchUnreadCount failed:', e.message);
    }
  }, [userId]);

  const fetchUnreadNotifications = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await api.get(`/notifications/recipient/${userId}/unread`);
      const seen = new Map();
      (data || []).forEach(n => {
        if (!seen.has(n.message) || n.notificationId > seen.get(n.message).notificationId) {
          seen.set(n.message, n);
        }
      });
      setNotifications([...seen.values()]);
    } catch (e) {
      console.error('[NotificationDropdown] fetchUnreadNotifications failed:', e.message);
    }
  }, [userId]);

  // ─── Show broadcast modal helper ───────────────────────────────────────────

  const tryShowBroadcast = useCallback((notif) => {
    if (!notif || shownIds.current.has(notif.notificationId)) return;
    shownIds.current.add(notif.notificationId);
    setBroadcastModal({
      title: notif.title || 'System Announcement',
      message: notif.message || 'You have a new message from the administrator.',
      notificationId: notif.notificationId
    });
  }, []);

  // ─── Close on outside click ────────────────────────────────────────────────

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ─── Mount: load count ─────────────────────────────────────────────────────

  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount]);

  // ─── POLLING — the guaranteed delivery mechanism ──────────────────────────
  // Polls every 3 seconds. Shows modal for any new SYSTEM notification.

  useEffect(() => {
    if (!userId) return; // Don't poll if not authenticated

    let cancelled = false;

    const checkBroadcasts = async () => {
      // Guard: ensure token is present before making API call
      const token = getStoredToken();
      if (!token) {
        console.warn('[NotificationDropdown] No token found — skipping broadcast poll');
        return;
      }

      try {
        const data = await api.get(`/notifications/recipient/${userId}/unread`, {
          headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache', 'Expires': '0' }
        });
        if (cancelled) return;

        const systemNotifs = (data || []).filter(n => n.type === 'SYSTEM');

        // Find ones we haven't shown yet
        const unseen = systemNotifs.filter(n => !shownIds.current.has(n.notificationId));

        if (unseen.length > 0) {
          // Update count when new stuff found
          fetchUnreadCount();
          // Show the most recent unseen broadcast
          const latest = unseen.reduce((a, b) =>
            (a.notificationId > b.notificationId ? a : b)
          );
          console.log('[NotificationDropdown] New broadcast found:', latest.title, 'id:', latest.notificationId);
          tryShowBroadcast(latest);
        } else {
          // Mark all existing SYSTEM notifs as "seen" so we don't re-show on page load
          systemNotifs.forEach(n => shownIds.current.add(n.notificationId));
        }
      } catch (e) {
        console.error('[NotificationDropdown] Broadcast poll failed:', e.message);
      }
    };

    // Small initial delay so auth token is guaranteed to be in memory
    const initialTimer = setTimeout(() => {
      checkBroadcasts();
    }, 500);

    // Then poll every 3 seconds
    const interval = setInterval(checkBroadcasts, 3000);

    return () => {
      cancelled = true;
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [userId, fetchUnreadCount, tryShowBroadcast]);

  // ─── WebSocket — instant delivery on top of polling ───────────────────────

  useEffect(() => {
    if (!notification || !userId) return;

    const doSubscribe = () => {
      if (subscriptionRef.current) {
        try { subscriptionRef.current.unsubscribe(); } catch (_) {}
        subscriptionRef.current = null;
      }
      subscriptionRef.current = notification.subscribe(
        `/topic/notifications.${userId}`,
        (msg) => {
          if (!msg.body) return;
          fetchUnreadCount();
          setIsOpen(open => { if (open) fetchUnreadNotifications(); return open; });
          try {
            const body = JSON.parse(msg.body);
            if (body.type === 'SYSTEM') {
              const notif = {
                notificationId: body.entityId,
                title: body.title,
                message: body.message
              };
              console.log('[NotificationDropdown] WS broadcast received:', notif.title);
              tryShowBroadcast(notif);
            }
          } catch (_) {}
        }
      );
    };

    const prevOnConnect = notification.onConnect;
    notification.onConnect = (frame) => {
      if (prevOnConnect) prevOnConnect(frame);
      doSubscribe();
    };

    if (notification.connected) {
      doSubscribe();
    }

    return () => {
      if (subscriptionRef.current) {
        try { subscriptionRef.current.unsubscribe(); } catch (_) {}
        subscriptionRef.current = null;
      }
      notification.onConnect = prevOnConnect || null;
    };
  }, [userId, notification, fetchUnreadCount, fetchUnreadNotifications, tryShowBroadcast]);

  // ─── Open dropdown ─────────────────────────────────────────────────────────

  useEffect(() => {
    if (isOpen) fetchUnreadNotifications();
  }, [isOpen, fetchUnreadNotifications]);

  // ─── Actions ───────────────────────────────────────────────────────────────

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.filter(n => n.notificationId !== id));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (e) {}
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put(`/notifications/recipient/${userId}/read-all`);
      setNotifications([]);
      setUnreadCount(0);
      toast.success('All marked as read');
    } catch (e) {}
  };

  const handleAcknowledgeBroadcast = async () => {
    if (broadcastModal?.notificationId) {
      try {
        await api.put(`/notifications/${broadcastModal.notificationId}/read`);
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch (e) {}
    }
    setBroadcastModal(null);
  };

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="notification-dropdown-container" ref={dropdownRef} style={{ position: 'relative' }}>
      <button
        className="icon-btn"
        title="Notifications"
        onClick={() => setIsOpen(!isOpen)}
        style={{ position: 'relative' }}
      >
        <FiBell />
        {unreadCount > 0 && (
          <span className="badge-dot" style={{
            position: 'absolute', top: 0, right: 0, background: '#f87171',
            color: '#fff', fontSize: '10px', width: '16px', height: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            borderRadius: '50%', fontWeight: 'bold'
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="glass-strong"
            style={{
              position: 'absolute', top: '120%', right: 0, width: '320px',
              maxHeight: '400px', borderRadius: '12px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.6)', zIndex: 1000,
              display: 'flex', flexDirection: 'column', overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.1)'
            }}
          >
            <div style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ margin: 0, fontSize: '1rem', color: '#f0f0f5' }}>Notifications</h4>
              {notifications.length > 0 && (
                <button onClick={handleMarkAllRead}
                  style={{ background: 'transparent', border: 'none', color: '#a78bfa', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <FiCheck /> Mark all read
                </button>
              )}
            </div>
            <div style={{ padding: '8px', overflowY: 'auto', flex: 1, maxHeight: '300px' }}>
              {notifications.length === 0 ? (
                <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                  <FiBell size={24} style={{ opacity: 0.3, marginBottom: '8px' }} />
                  <p style={{ margin: 0 }}>You're all caught up!</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {notifications.map(n => (
                    <div key={n.notificationId} style={{ padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', gap: '12px' }}>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: '0 0 4px 0', fontSize: '0.9rem', color: '#f0f0f5', lineHeight: '1.4' }}>{n.message}</p>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{new Date(n.createdAt).toLocaleString()}</span>
                      </div>
                      <button onClick={() => handleMarkAsRead(n.notificationId)}
                        style={{ background: 'transparent', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', padding: '4px', alignSelf: 'flex-start' }}
                        title="Mark as read">
                        <FiCheck size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Broadcast Modal ── */}
      <AnimatePresence>
        {broadcastModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}>
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="glass-strong"
              style={{ background: 'linear-gradient(145deg, rgba(30,30,47,0.95), rgba(20,20,30,0.95))', padding: '30px', borderRadius: '16px', maxWidth: '500px', width: '90%', border: '1px solid rgba(139, 92, 246, 0.4)', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                <div style={{ background: 'rgba(139, 92, 246, 0.2)', padding: '16px', borderRadius: '50%', color: '#a78bfa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FiBell size={28} />
                </div>
                <h2 style={{ margin: 0, color: '#f8fafc', fontSize: '1.4rem', fontWeight: 600 }}>{broadcastModal.title}</h2>
              </div>
              <p style={{ color: '#cbd5e1', lineHeight: 1.6, fontSize: '1.05rem', marginBottom: '30px', whiteSpace: 'pre-wrap' }}>
                {broadcastModal.message}
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={handleAcknowledgeBroadcast}
                  style={{ background: 'linear-gradient(to right, #7c5cfc, #6366f1)', color: 'white', border: 'none', padding: '12px 28px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '1rem', boxShadow: '0 4px 15px rgba(124, 92, 252, 0.4)' }}
                >
                  Acknowledge
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
