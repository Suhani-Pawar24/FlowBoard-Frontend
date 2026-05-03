import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff, HiOutlineUser } from 'react-icons/hi';
import { FiArrowRight, FiZap, FiCheck } from 'react-icons/fi';
import { FaGoogle, FaGithub } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const GOOGLE_OAUTH_URL = 'http://localhost:8080/oauth2/authorization/google';
const GITHUB_OAUTH_URL = 'http://localhost:8080/oauth2/authorization/github';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, authenticated, loading } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    username: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [passwordStrength, setPasswordStrength] = useState(0);

  useEffect(() => {
    if (authenticated) navigate('/dashboard', { replace: true });
  }, [authenticated, navigate]);

  // Password strength meter
  useEffect(() => {
    const pw = form.password;
    let score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 10) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    setPasswordStrength(score);
  }, [form.password]);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'][passwordStrength];
  const strengthColor = ['', '#f87171', '#fbbf24', '#60a5fa', '#34d399', '#a78bfa'][passwordStrength];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.password) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      await register({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        username: form.username || undefined,
      });
      toast.success('Account created! Please sign in 🎉');
      navigate('/login');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    }
  };

  return (
    <div className="auth-page">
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
              <span>Join FlowBoard</span>
            </motion.div>

            <motion.h1
              className="auth-hero__title"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              Start Building
              <br />
              <span className="auth-hero__title--accent">Amazing Projects</span>
              <br />
              Today.
            </motion.h1>

            <motion.p
              className="auth-hero__subtitle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              Join thousands of teams who use FlowBoard to ship products faster with beautiful Kanban boards.
            </motion.p>

            {/* Benefits list */}
            <motion.div
              className="auth-hero__benefits"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              {[
                'Unlimited boards & workspaces',
                'Drag-and-drop task management',
                'Real-time team collaboration',
                'Smart notifications & reminders',
                'Priority & status tracking',
              ].map((b, i) => (
                <motion.div
                  className="auth-hero__benefit"
                  key={b}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + i * 0.08 }}
                >
                  <div className="auth-hero__benefit-check">
                    <FiCheck />
                  </div>
                  <span>{b}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>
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
              <h2 className="auth-form__title">Create your account</h2>
              <p className="auth-form__subtitle">Get started with your free workspace</p>
            </motion.div>

            {/* Social buttons */}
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
                title="Register with Google"
              >
                <FaGoogle />
                <span>Google</span>
              </motion.a>
              <motion.a
                href={GITHUB_OAUTH_URL}
                className="auth-social__btn auth-social__btn--github"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                title="Register with GitHub"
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
              <span>or register with email</span>
            </motion.div>

            {/* Registration form */}
            <motion.form
              className="auth-form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              {/* Full Name */}
              <div className={`auth-input-group ${focusedField === 'fullName' ? 'auth-input-group--focused' : ''} ${form.fullName ? 'auth-input-group--filled' : ''}`}>
                <HiOutlineUser className="auth-input__icon" />
                <input
                  id="register-fullname"
                  type="text"
                  className="auth-input"
                  placeholder="Full name"
                  value={form.fullName}
                  onChange={update('fullName')}
                  onFocus={() => setFocusedField('fullName')}
                  onBlur={() => setFocusedField(null)}
                  required
                />
                <label className="auth-input__label" htmlFor="register-fullname">Full name</label>
              </div>

              {/* Username */}
              <div className={`auth-input-group ${focusedField === 'username' ? 'auth-input-group--focused' : ''} ${form.username ? 'auth-input-group--filled' : ''}`}>
                <span className="auth-input__icon auth-input__icon--at">@</span>
                <input
                  id="register-username"
                  type="text"
                  className="auth-input"
                  placeholder="Username (optional)"
                  value={form.username}
                  onChange={update('username')}
                  onFocus={() => setFocusedField('username')}
                  onBlur={() => setFocusedField(null)}
                />
                <label className="auth-input__label" htmlFor="register-username">Username</label>
              </div>

              {/* Email */}
              <div className={`auth-input-group ${focusedField === 'email' ? 'auth-input-group--focused' : ''} ${form.email ? 'auth-input-group--filled' : ''}`}>
                <HiOutlineMail className="auth-input__icon" />
                <input
                  id="register-email"
                  type="email"
                  className="auth-input"
                  placeholder="Email address"
                  value={form.email}
                  onChange={update('email')}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  autoComplete="email"
                  required
                />
                <label className="auth-input__label" htmlFor="register-email">Email address</label>
              </div>

              {/* Password */}
              <div className={`auth-input-group ${focusedField === 'password' ? 'auth-input-group--focused' : ''} ${form.password ? 'auth-input-group--filled' : ''}`}>
                <HiOutlineLockClosed className="auth-input__icon" />
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="Password (min 6 chars)"
                  value={form.password}
                  onChange={update('password')}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  autoComplete="new-password"
                  required
                  minLength={6}
                />
                <label className="auth-input__label" htmlFor="register-password">Password</label>
                <button
                  type="button"
                  className="auth-input__toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <HiOutlineEyeOff /> : <HiOutlineEye />}
                </button>
              </div>

              {/* Password strength meter */}
              {form.password && (
                <motion.div
                  className="password-strength"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                >
                  <div className="password-strength__bar">
                    {[1, 2, 3, 4, 5].map((seg) => (
                      <div
                        key={seg}
                        className="password-strength__segment"
                        style={{
                          backgroundColor: seg <= passwordStrength ? strengthColor : 'var(--border-default)',
                        }}
                      />
                    ))}
                  </div>
                  <span className="password-strength__label" style={{ color: strengthColor }}>
                    {strengthLabel}
                  </span>
                </motion.div>
              )}

              {/* Confirm Password */}
              <div className={`auth-input-group ${focusedField === 'confirmPassword' ? 'auth-input-group--focused' : ''} ${form.confirmPassword ? 'auth-input-group--filled' : ''}`}>
                <HiOutlineLockClosed className="auth-input__icon" />
                <input
                  id="register-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="Confirm password"
                  value={form.confirmPassword}
                  onChange={update('confirmPassword')}
                  onFocus={() => setFocusedField('confirmPassword')}
                  onBlur={() => setFocusedField(null)}
                  autoComplete="new-password"
                  required
                />
                <label className="auth-input__label" htmlFor="register-confirm-password">Confirm password</label>
                {form.confirmPassword && form.password === form.confirmPassword && (
                  <FiCheck className="auth-input__icon auth-input__icon--check" style={{ color: 'var(--success)' }} />
                )}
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
                    <span>Create Account</span>
                    <FiArrowRight />
                  </>
                )}
              </motion.button>

              <p className="auth-form__terms">
                By signing up, you agree to our{' '}
                <a href="#" className="auth-link">Terms of Service</a>{' '}
                and{' '}
                <a href="#" className="auth-link">Privacy Policy</a>
              </p>
            </motion.form>

            <motion.p
              className="auth-form__footer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              Already have an account?{' '}
              <Link to="/login" className="auth-link auth-link--accent">
                Sign in
              </Link>
            </motion.p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
