import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiCheck, FiX, FiArrowRight, FiShield } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Landing.css'; // Reusing Landing Page CSS for styling

const plans = [
  {
    name: 'Free',
    tier: 'FREE',
    price: '₹0',
    duration: 'Forever',
    description: 'Perfect for individuals and small starter projects.',
    features: [
      'Up to 5 Workspace Members',
      'Unlimited Boards',
      'Basic Task Management',
      'Community Support',
    ],
    missing: ['Advanced Analytics', 'Admin Security Controls', 'Priority Support'],
    btnText: 'Get Started',
    popular: false,
  },
  {
    name: 'Pro',
    tier: 'PRO',
    price: '₹1,500',
    duration: 'Per month',
    description: 'Ideal for growing teams needing more collaboration power.',
    features: [
      'Up to 50 Workspace Members',
      'Unlimited Boards & Cards',
      'Advanced Task Management',
      'Email Notifications',
      'Advanced Analytics',
    ],
    missing: ['Admin Security Controls', 'Priority Support'],
    btnText: 'Upgrade to Pro',
    popular: true,
  },
  {
    name: 'Enterprise',
    tier: 'ENTERPRISE',
    price: '₹5,000',
    duration: 'Per month',
    description: 'Maximum security and unlimited power for large organizations.',
    features: [
      'Unlimited Workspace Members',
      'Unlimited Boards & Cards',
      'Advanced Task Management',
      'Advanced Analytics',
      'Admin Security Controls',
      '24/7 Priority Support',
      'Custom SLA',
    ],
    missing: [],
    btnText: 'Contact Sales',
    popular: false,
  }
];

export default function PricingPage() {
  const navigate = useNavigate();
  const { authenticated } = useAuth();

  const handleAction = () => {
    if (authenticated) {
      navigate('/workspaces');
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="landing-page">
      {/* Background styling elements */}
      <div className="hero-glow hero-glow--1" />
      <div className="hero-glow hero-glow--2" />
      <div className="grid-bg" />

      {/* Nav */}
      <nav className="landing-nav glass-strong">
        <div className="nav-logo" onClick={() => navigate('/')}>
          <div className="logo-icon">
            <svg viewBox="0 0 32 32" fill="none" width="24" height="24">
              <rect x="2" y="2" width="12" height="12" rx="4" fill="#7c5cfc" />
              <rect x="18" y="2" width="12" height="12" rx="4" fill="#a78bfa" opacity="0.7" />
              <rect x="2" y="18" width="12" height="12" rx="4" fill="#818cf8" opacity="0.5" />
              <rect x="18" y="18" width="12" height="12" rx="4" fill="#c4b5fd" opacity="0.3" />
            </svg>
          </div>
          <span className="logo-text">FlowBoard</span>
        </div>
        <div className="nav-links">
          <button onClick={() => navigate('/')} className="nav-link">Home</button>
          {!authenticated ? (
            <button onClick={() => navigate('/login')} className="btn-signin">Sign In</button>
          ) : (
            <button onClick={() => navigate('/dashboard')} className="btn-getstarted">Go to App <FiArrowRight /></button>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="landing-main" style={{ paddingTop: '8rem', paddingBottom: '4rem' }}>
        <div className="hero-content" style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="hero-badge"
            style={{ margin: '0 auto 1.5rem auto' }}
          >
            <FiShield /> Simple, transparent pricing
          </motion.div>
          <motion.h1 
            className="hero-title"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          >
            Choose the right plan for your team
          </motion.h1>
          <motion.p 
            className="hero-subtitle"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
            style={{ maxWidth: '600px', margin: '0 auto' }}
          >
            Whether you are a solo developer or an enterprise organization, we have a plan that scales with you. Upgrade your workspace from the app settings anytime.
          </motion.p>
        </div>

        <div className="pricing-grid" style={{ display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap', maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`pricing-card glass-strong ${plan.popular ? 'popular' : ''}`}
              style={{
                flex: '1 1 300px',
                maxWidth: '350px',
                padding: '2rem',
                borderRadius: '24px',
                border: plan.popular ? '2px solid #818cf8' : '1px solid rgba(255,255,255,0.08)',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                background: plan.popular ? 'rgba(30, 27, 75, 0.4)' : 'rgba(15, 23, 42, 0.4)',
              }}
            >
              {plan.popular && (
                <div style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg, #818cf8, #c084fc)', padding: '4px 16px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600, color: '#fff' }}>
                  Most Popular
                </div>
              )}
              <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem', color: '#f8fafc' }}>{plan.name}</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1.5rem', minHeight: '40px' }}>{plan.description}</p>
              
              <div style={{ marginBottom: '2rem' }}>
                <span style={{ fontSize: '3rem', fontWeight: 800, color: '#fff' }}>{plan.price}</span>
                <span style={{ color: '#64748b', marginLeft: '0.5rem' }}>{plan.duration}</span>
              </div>

              <button 
                onClick={handleAction}
                className={plan.popular ? 'btn-getstarted' : 'btn-signin'}
                style={{ width: '100%', marginBottom: '2rem', justifyContent: 'center' }}
              >
                {plan.btnText}
              </button>

              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>What's included</p>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {plan.features.map(f => (
                    <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', color: '#cbd5e1', fontSize: '0.95rem' }}>
                      <FiCheck style={{ color: '#34d399', marginTop: '3px', flexShrink: 0 }} />
                      <span>{f}</span>
                    </li>
                  ))}
                  {plan.missing.map(m => (
                    <li key={m} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', color: '#475569', fontSize: '0.95rem' }}>
                      <FiX style={{ marginTop: '3px', flexShrink: 0 }} />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
