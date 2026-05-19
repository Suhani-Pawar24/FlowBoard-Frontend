import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiLock, FiCreditCard, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function RazorpayMockModal({ isOpen, onClose, onSuccess, amount, planName }) {
  const [step, setStep] = useState('form'); // 'form' | 'processing' | 'success'
  const [cardNumber, setCardNumber] = useState('4111 1111 1111 1111');
  const [expiry, setExpiry] = useState('12/26');
  const [cvv, setCvv] = useState('123');
  const [name, setName] = useState('');

  const formatCard = (val) => {
    return val.replace(/\D/g, '').substring(0, 16).replace(/(.{4})/g, '$1 ').trim();
  };

  const handlePay = async () => {
    if (!name.trim()) { toast.error('Please enter card holder name'); return; }
    setStep('processing');
    // Simulate processing delay
    await new Promise(r => setTimeout(r, 1800));
    setStep('success');
    await new Promise(r => setTimeout(r, 1200));
    onSuccess();
    onClose();
    setStep('form');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.75)' }}
            onClick={step === 'form' ? onClose : undefined}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            style={{
              position: 'relative', width: '380px', borderRadius: '16px', overflow: 'hidden',
              boxShadow: '0 25px 80px rgba(0,0,0,0.6)',
              fontFamily: "'Inter', -apple-system, sans-serif"
            }}
          >
            {/* Razorpay-style Header */}
            <div style={{ background: '#2d6be4', padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '32px', height: '32px', background: 'rgba(255,255,255,0.15)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '1rem' }}>💳</span>
                </div>
                <div>
                  <div style={{ color: '#fff', fontWeight: 700, fontSize: '1rem' }}>FlowBoard</div>
                  <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.75rem' }}>Secured by Razorpay</div>
                </div>
              </div>
              {step === 'form' && (
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px' }}>
                  <FiX size={18} />
                </button>
              )}
            </div>

            {/* Amount bar */}
            <div style={{ background: '#1a4ec4', padding: '0.6rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem' }}>Pay for </span>
              <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.85rem' }}>{planName} Plan — </span>
              <span style={{ color: '#7dd3fc', fontWeight: 700, fontSize: '0.9rem' }}>₹{(amount / 100).toLocaleString()}</span>
            </div>

            {/* Body */}
            <div style={{ background: '#fff', padding: '1.5rem' }}>
              {step === 'form' && (
                <div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#374151', marginBottom: '0.4rem' }}>CARD NUMBER</label>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #d1d5db', borderRadius: '8px', padding: '0.6rem 0.75rem', gap: '0.5rem', background: '#f9fafb' }}>
                      <FiCreditCard color="#6b7280" />
                      <input
                        value={cardNumber}
                        onChange={e => setCardNumber(formatCard(e.target.value))}
                        placeholder="1234 5678 9012 3456"
                        style={{ border: 'none', outline: 'none', flex: 1, background: 'transparent', fontSize: '0.9rem', fontFamily: 'monospace', letterSpacing: '0.05em', color: '#111827' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#374151', marginBottom: '0.4rem' }}>EXPIRY DATE</label>
                      <input
                        value={expiry}
                        onChange={e => setExpiry(e.target.value)}
                        placeholder="MM/YY"
                        style={{ width: '100%', border: '1.5px solid #d1d5db', borderRadius: '8px', padding: '0.6rem 0.75rem', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', background: '#f9fafb', color: '#111827' }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#374151', marginBottom: '0.4rem' }}>CVV</label>
                      <input
                        value={cvv}
                        onChange={e => setCvv(e.target.value.replace(/\D/g, '').substring(0, 3))}
                        placeholder="•••"
                        type="password"
                        style={{ width: '100%', border: '1.5px solid #d1d5db', borderRadius: '8px', padding: '0.6rem 0.75rem', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', background: '#f9fafb', color: '#111827' }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#374151', marginBottom: '0.4rem' }}>CARD HOLDER NAME</label>
                    <input
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Name on card"
                      style={{ width: '100%', border: '1.5px solid #d1d5db', borderRadius: '8px', padding: '0.6rem 0.75rem', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', background: '#f9fafb', color: '#111827' }}
                    />
                  </div>

                  <button
                    onClick={handlePay}
                    style={{
                      width: '100%', padding: '0.85rem', borderRadius: '10px',
                      background: 'linear-gradient(135deg, #2d6be4, #1a4ec4)',
                      border: 'none', color: '#fff', fontWeight: 700, fontSize: '1rem',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                      boxShadow: '0 4px 15px rgba(45,107,228,0.4)'
                    }}
                  >
                    <FiLock /> Pay ₹{(amount / 100).toLocaleString()}
                  </button>

                  <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.72rem', color: '#9ca3af', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                    <FiLock size={11} /> Secured by 256-bit SSL encryption · Powered by Razorpay
                  </div>
                </div>
              )}

              {step === 'processing' && (
                <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                  <div style={{
                    width: '48px', height: '48px', border: '3px solid #e5e7eb',
                    borderTopColor: '#2d6be4', borderRadius: '50%', margin: '0 auto 1rem auto',
                    animation: 'spin 0.8s linear infinite'
                  }} />
                  <p style={{ color: '#374151', fontWeight: 600 }}>Processing payment...</p>
                  <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>Please do not close this window</p>
                  <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                </div>
              )}

              {step === 'success' && (
                <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                  <div style={{
                    width: '56px', height: '56px', background: '#d1fae5', borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto'
                  }}>
                    <FiCheck size={28} color="#059669" />
                  </div>
                  <p style={{ color: '#374151', fontWeight: 700, fontSize: '1.1rem' }}>Payment Successful!</p>
                  <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>Your workspace has been upgraded to {planName}</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
