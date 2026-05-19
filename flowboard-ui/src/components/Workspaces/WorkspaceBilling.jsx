import { useState, useEffect } from 'react';
import { FiCreditCard, FiCheck, FiArrowRight, FiActivity, FiRefreshCw, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { loadRazorpay } from '../../utils/razorpayLoader';
import { useAuth } from '../../context/AuthContext';
import RazorpayMockModal from './RazorpayMockModal';

export default function WorkspaceBilling({ workspaceId, isAuthorized, onDelete }) {
  const { user, token } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [serviceDown, setServiceDown] = useState(false);
  const [mockModal, setMockModal] = useState({ open: false, orderId: null, amount: 0, tier: '' });

  // Prefer token from AuthContext; fall back to storage as a safety net
  const TOKEN = token
    || localStorage.getItem('flowboard_token')
    || sessionStorage.getItem('flowboard_token');

  useEffect(() => {
    if (workspaceId) fetchBillingData();
  }, [workspaceId]);

  const fetchBillingData = async () => {
    try {
      setLoading(true);
      setServiceDown(false);
      const [subRes, histRes] = await Promise.all([
        fetch(`http://localhost:8080/payments/workspace/${workspaceId}/subscription`, {
          headers: { Authorization: `Bearer ${TOKEN}` }
        }),
        fetch(`http://localhost:8080/payments/workspace/${workspaceId}/history`, {
          headers: { Authorization: `Bearer ${TOKEN}` }
        })
      ]);
      if (subRes.ok) setSubscription(await subRes.json());
      if (histRes.ok) setHistory(await histRes.json());
    } catch (err) {
      // Payment-service is down → show default FREE plan view, don't leave UI blank
      setServiceDown(true);
      console.warn('Payment service unreachable:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const simulateDemoPayment = async (orderId, tier) => {
    try {
      const verifyRes = await fetch('http://localhost:8080/payments/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${TOKEN}`
        },
        body: JSON.stringify({
          razorpayOrderId: orderId,
          razorpayPaymentId: 'pay_DEMO_' + Date.now(),
          razorpaySignature: 'demo_signature'
        })
      });
      if (verifyRes.ok) {
        toast.success(`✅ Successfully upgraded to ${tier}!`);
        fetchBillingData();
      } else {
        const errData = await verifyRes.json().catch(() => ({}));
        throw new Error(errData.error || 'Demo verification failed');
      }
    } catch (e) {
      toast.error('Payment failed: ' + e.message);
    }
  };

  const handleUpgrade = async (tier) => {
    if (!isAuthorized) {
      toast.error('Only workspace owners or admins can upgrade plans');
      return;
    }
    setProcessing(true);
    try {
      // Step 1: Create order on backend
      const orderRes = await fetch('http://localhost:8080/payments/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${TOKEN}`
        },
        body: JSON.stringify({
          workspaceId,
          userId: user?.userId,
          targetTier: tier
        })
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || 'Order creation failed');

      // Step 2: If DEMO order (no real Razorpay key), show our mock payment UI
      if (orderData.orderId && orderData.orderId.startsWith('order_DEMO')) {
        setProcessing(false);
        setMockModal({ open: true, orderId: orderData.orderId, amount: orderData.amount, tier });
        return;
      }

      // Step 3: Real Razorpay — load SDK and open checkout popup
      const isSdkReady = await loadRazorpay();
      if (!isSdkReady) {
        toast.error('Failed to load payment gateway');
        return;
      }

      const options = {
        key: 'rzp_test_So00bf10zdkL9B',
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'FlowBoard',
        description: `Upgrade Workspace to ${tier} Plan`,
        order_id: orderData.orderId,
        handler: async function (response) {
          try {
            const verifyRes = await fetch('http://localhost:8080/payments/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${TOKEN}`
              },
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature
              })
            });
            if (verifyRes.ok) {
              toast.success(`🎉 Successfully upgraded to ${tier}!`);
              fetchBillingData();
            } else {
              throw new Error('Verification failed');
            }
          } catch (e) {
            toast.error('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          // AuthContext user only stores { userId, email, role } — use email
          email: user?.email
        },
        theme: { color: '#818cf8' }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (err) {
      toast.error(err.message || 'Payment initiation failed');
    } finally {
      setProcessing(false);
    }
  };

  // ── Loading state ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="manage-loading" style={{ padding: '3rem', textAlign: 'center' }}>
        <div style={{ width: '36px', height: '36px', border: '3px solid rgba(129,140,248,0.2)', borderTopColor: '#818cf8', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Loading billing details…</p>
      </div>
    );
  }

  const currentTier = subscription?.tier || 'FREE';

  // ── Service-down fallback ──────────────────────────────────────────────────
  if (serviceDown) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', background: 'rgba(248,113,113,0.05)', borderRadius: '12px', border: '1px solid rgba(248,113,113,0.2)' }}>
        <p style={{ color: '#f87171', fontWeight: 600, marginBottom: '0.5rem' }}>⚠️ Billing service is currently unavailable</p>
        <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
          The payment service may not be running. Start it via <code style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px' }}>start-all-services.ps1</code> and try again.
        </p>
        <button
          onClick={fetchBillingData}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            background: 'rgba(129,140,248,0.1)', border: '1px solid rgba(129,140,248,0.3)',
            borderRadius: '8px', padding: '0.5rem 1.2rem', color: '#818cf8',
            fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem'
          }}
        >
          <FiRefreshCw /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="billing-section">
      {/* ── Current Plan ─────────────────────────────────────────────────── */}
      <div className="current-plan-card glass-strong" style={{ padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem', border: '1px solid rgba(129, 140, 248, 0.3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#f8fafc', marginBottom: '0.75rem' }}>Current Plan</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{
                background: currentTier === 'FREE' ? '#475569' : currentTier === 'PRO' ? 'linear-gradient(135deg, #818cf8, #c084fc)' : 'linear-gradient(135deg, #f59e0b, #ef4444)',
                padding: '4px 14px', borderRadius: '8px', color: '#fff', fontWeight: 700, fontSize: '0.9rem',
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem'
              }}>
                <FiActivity /> {currentTier}
              </span>
              {currentTier !== 'FREE' && (
                <span style={{ color: '#34d399', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <FiCheck /> Active
                </span>
              )}
            </div>
            {subscription?.validUntil && currentTier !== 'FREE' && (
              <p style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#94a3b8' }}>
                Next billing date: {new Date(subscription.validUntil).toLocaleDateString()}
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {/* Refresh button */}
            <button
              onClick={fetchBillingData}
              title="Refresh billing data"
              style={{
                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px', padding: '0.5rem', color: '#64748b',
                cursor: 'pointer', display: 'flex', alignItems: 'center'
              }}
            >
              <FiRefreshCw size={14} />
            </button>

            {isAuthorized && currentTier === 'FREE' && (
              <button
                onClick={() => handleUpgrade('PRO')}
                disabled={processing}
                style={{
                  background: 'linear-gradient(135deg, #818cf8, #c084fc)',
                  border: 'none', borderRadius: '10px',
                  padding: '0.6rem 1.4rem', color: '#fff',
                  fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer',
                  opacity: processing ? 0.6 : 1, transition: 'opacity 0.2s'
                }}
              >
                {processing ? 'Processing…' : '⚡ Upgrade to PRO'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Available Upgrades ────────────────────────────────────────────── */}
      <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#e2e8f0', marginBottom: '1rem' }}>Available Upgrades</h3>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <div className="glass" style={{ flex: '1 1 200px', maxWidth: '340px', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(129,140,248,0.2)' }}>
          <h4 style={{ color: '#c084fc', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>PRO Plan</h4>
          <p style={{ fontSize: '1.5rem', color: '#fff', fontWeight: 800, marginBottom: '1rem' }}>
            ₹1,500 <span style={{ fontSize: '0.8rem', color: '#64748b' }}>/ mo</span>
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem 0', fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <li><FiCheck style={{ color: '#34d399', marginRight: '6px' }} />Up to 50 members</li>
            <li><FiCheck style={{ color: '#34d399', marginRight: '6px' }} />Unlimited boards</li>
            <li><FiCheck style={{ color: '#34d399', marginRight: '6px' }} />Email notifications</li>
            <li><FiCheck style={{ color: '#34d399', marginRight: '6px' }} />Advanced analytics</li>
          </ul>
          {isAuthorized && currentTier === 'FREE' && (
            <button
              onClick={() => handleUpgrade('PRO')}
              disabled={processing}
              style={{
                width: '100%', padding: '0.6rem', borderRadius: '8px',
                background: 'linear-gradient(135deg, #818cf8, #c084fc)',
                border: 'none', color: '#fff', fontWeight: 600,
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                opacity: processing ? 0.6 : 1
              }}
            >
              Upgrade <FiArrowRight />
            </button>
          )}
          {currentTier === 'PRO' && (
            <div style={{ textAlign: 'center', color: '#34d399', fontWeight: 600, fontSize: '0.9rem' }}>✓ Current Plan</div>
          )}
        </div>
      </div>

      {/* ── Billing History ───────────────────────────────────────────────── */}
      <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#e2e8f0', marginBottom: '1rem' }}>Billing History</h3>
      {history.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', color: '#64748b', fontSize: '0.9rem' }}>
          No past transactions found.
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Order ID</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map(txn => (
                <tr key={txn.id}>
                  <td>{new Date(txn.createdAt).toLocaleDateString()}</td>
                  <td style={{ fontFamily: 'monospace', color: '#94a3b8', fontSize: '0.8rem' }}>{txn.razorpayOrderId}</td>
                  <td><span className="role-badge role-admin">{txn.targetTier}</span></td>
                  <td>₹{(txn.amount / 100).toLocaleString()}</td>
                  <td>
                    <span style={{
                      padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600,
                      background: txn.status === 'SUCCESS' ? 'rgba(52,211,153,0.1)' : txn.status === 'CREATED' ? 'rgba(251,191,36,0.1)' : 'rgba(248,113,113,0.1)',
                      color: txn.status === 'SUCCESS' ? '#34d399' : txn.status === 'CREATED' ? '#fbbf24' : '#f87171'
                    }}>
                      {txn.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <RazorpayMockModal
        isOpen={mockModal.open}
        onClose={() => setMockModal({ open: false, orderId: null, amount: 0, tier: '' })}
        onSuccess={() => simulateDemoPayment(mockModal.orderId, mockModal.tier)}
        amount={mockModal.amount}
        planName={mockModal.tier}
      />

    </div>
  );
}
