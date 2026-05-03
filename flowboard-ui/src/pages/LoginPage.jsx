import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';
import { FiArrowRight, FiZap } from 'react-icons/fi';
import { FaGoogle, FaGithub } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const GOOGLE_OAUTH_URL = 'http://localhost:8080/oauth2/authorization/google';
const GITHUB_OAUTH_URL = 'http://localhost:8080/oauth2/authorization/github';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, loading, authenticated, setUser, setToken } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [oauthLoading, setOauthLoading] = useState(false);

  // Handle Google OAuth2 redirect: ?token=...&provider=google
  useEffect(() => {
    const token = searchParams.get('token');
    const provider = searchParams.get('provider');
    const error = searchParams.get('error');

    if (error === 'oauth_failed') {
      toast.error('Google sign-in failed. Please try again.');
      return;
    }

    if (token && (provider === 'google' || provider === 'github')) {
      setOauthLoading(true);
      (async () => {
        try {
          // Decode the JWT to extract user info (skip validation call if gateway is down)
          const payload = JSON.parse(atob(token.split('.')[1]));
          const userData = {
            token,
            userId: payload.userId || 0,
            email:  payload.sub,
            role:   payload.role || 'USER',
          };
          // Sync into localStorage and global context
          localStorage.setItem('flowboard_token', token);
          localStorage.setItem('flowboard_user', JSON.stringify({
            userId: userData.userId, email: userData.email, role: userData.role,
          }));
          setUser({ userId: userData.userId, email: userData.email, role: userData.role });
          setToken(token);
          toast.success('Signed in with Google! 🎉');
          navigate('/dashboard', { replace: true });
        } catch (e) {
          toast.error('Could not complete Google sign-in. Please try email login.');
        } finally {
          setOauthLoading(false);
        }
      })();
    }
  }, [searchParams]);

  useEffect(() => {
    if (authenticated) navigate('/dashboard', { replace: true });
  }, [authenticated, navigate]);


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    try {
      await login(email, password);
      toast.success('Welcome back! 🎉');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Login failed');
    }
  };

  return (
    <div className="auth-page">
      {/* Google OAuth loading overlay */}
      {oauthLoading && (
        <div className="oauth-overlay">
          <div className="oauth-overlay__box">
            <div className="auth-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
            <p>Completing Google sign-in…</p>
          </div>
        </div>
      )}

      {/* Animated orbs */}
      <div className="bg-orb bg-orb--1" />
      <div className="bg-orb bg-orb--2" />
      <div className="bg-orb bg-orb--3" />

      <div className="auth-layout">
        {/* Left hero panel */}
        <motion.div
          className="auth-hero"
          initial={{ opacity: 0, x: -60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <div className="auth-hero__content">
            <motion.div
              className="auth-hero__badge"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <FiZap className="auth-hero__badge-icon" />
              <span>FlowBoard v1.0</span>
            </motion.div>

            <motion.h1
              className="auth-hero__title"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              Organise Work.
              <br />
              <span className="auth-hero__title--accent">Collaborate Seamlessly.</span>
              <br />
              Deliver Faster.
            </motion.h1>

            <motion.p
              className="auth-hero__subtitle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              A powerful Kanban-style task management platform with drag-and-drop boards, real-time collaboration, and smart notifications.
            </motion.p>

            {/* Feature cards */}
            <motion.div
              className="auth-hero__features"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              {[
                { icon: '📋', label: 'Kanban Boards' },
                { icon: '👥', label: 'Team Workspaces' },
                { icon: '🔔', label: 'Smart Alerts' },
                { icon: '📊', label: 'Analytics' },
              ].map((f, i) => (
                <motion.div
                  className="auth-hero__feature-chip"
                  key={f.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + i * 0.1 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                >
                  <span className="auth-hero__feature-icon">{f.icon}</span>
                  <span>{f.label}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Decorative grid */}
          <div className="auth-hero__grid" />
        </motion.div>

        {/* Right form panel */}
        <motion.div
          className="auth-form-panel"
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <div className="auth-form-container">
            <motion.div
              className="auth-form__header"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="auth-form__logo">
                <div className="auth-form__logo-mark">
                  <svg viewBox="0 0 32 32" fill="none">
                    <rect x="2" y="2" width="12" height="12" rx="3" fill="#7c5cfc" />
                    <rect x="18" y="2" width="12" height="12" rx="3" fill="#a78bfa" opacity="0.7" />
                    <rect x="2" y="18" width="12" height="12" rx="3" fill="#818cf8" opacity="0.5" />
                    <rect x="18" y="18" width="12" height="12" rx="3" fill="#c4b5fd" opacity="0.3" />
                  </svg>
                </div>
                <span className="auth-form__logo-text">FlowBoard</span>
              </div>
              <h2 className="auth-form__title">Welcome back</h2>
              <p className="auth-form__subtitle">Sign in to continue to your workspace</p>
            </motion.div>

            {/* Social login buttons */}
            <motion.div
              className="auth-social"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <motion.a
                href={GOOGLE_OAUTH_URL}
                className="auth-social__btn auth-social__btn--google"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                title="Sign in with Google"
              >
                <FaGoogle />
                <span>Google</span>
              </motion.a>
              <motion.a
                href={GITHUB_OAUTH_URL}
                className="auth-social__btn auth-social__btn--github"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                title="Sign in with GitHub"
              >
                <FaGithub />
                <span>GitHub</span>
              </motion.a>
            </motion.div>

            <motion.div
              className="auth-divider"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45 }}
            >
              <span>or continue with email</span>
            </motion.div>

            {/* Login form */}
            <motion.form
              className="auth-form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className={`auth-input-group ${focusedField === 'email' ? 'auth-input-group--focused' : ''} ${email ? 'auth-input-group--filled' : ''}`}>
                <HiOutlineMail className="auth-input__icon" />
                <input
                  id="login-email"
                  type="email"
                  className="auth-input"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  autoComplete="email"
                  required
                />
                <label className="auth-input__label" htmlFor="login-email">Email address</label>
              </div>

              <div className={`auth-input-group ${focusedField === 'password' ? 'auth-input-group--focused' : ''} ${password ? 'auth-input-group--filled' : ''}`}>
                <HiOutlineLockClosed className="auth-input__icon" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  autoComplete="current-password"
                  required
                />
                <label className="auth-input__label" htmlFor="login-password">Password</label>
                <button
                  type="button"
                  className="auth-input__toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <HiOutlineEyeOff /> : <HiOutlineEye />}
                </button>
              </div>

              <div className="auth-form__options">
                <label className="auth-checkbox">
                  <input type="checkbox" />
                  <span className="auth-checkbox__mark" />
                  <span>Remember me</span>
                </label>
                <Link to="/forgot-password" className="auth-link">Forgot password?</Link>
              </div>

              <motion.button
                type="submit"
                className="auth-submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {loading ? (
                  <div className="auth-spinner" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <FiArrowRight />
                  </>
                )}
              </motion.button>
            </motion.form>

            <motion.p
              className="auth-form__footer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              Don't have an account?{' '}
              <Link to="/register" className="auth-link auth-link--accent">
                Create one free
              </Link>
            </motion.p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
