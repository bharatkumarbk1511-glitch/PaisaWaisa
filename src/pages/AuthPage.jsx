import { useState, useEffect } from 'react';
import { Eye, EyeOff, Mail, Lock, User, TrendingUp, Wallet, BarChart3, ShieldCheck, ArrowRight, Sun, Moon } from 'lucide-react';
import { useAuth } from '../store/AuthContext';

const FEATURES = [
  { icon: <Wallet size={18} />, text: 'Track every rupee you earn & spend' },
  { icon: <BarChart3 size={18} />, text: 'Beautiful analytics & spending insights' },
  { icon: <TrendingUp size={18} />, text: 'Set budgets & savings goals' },
  { icon: <ShieldCheck size={18} />, text: 'Your data stays private on your device' },
];

export default function AuthPage() {
  const { login, signup, loading, error, clearError } = useAuth();
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [shake, setShake] = useState(false);
  const [theme, setTheme] = useState(() => {
    return document.documentElement.getAttribute('data-theme') || 'dark';
  });

  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  }

  // Clear error when switching modes
  useEffect(() => {
    clearError();
    setForm({ name: '', email: '', password: '' });
    setTouched({});
    setShowPassword(false);
  }, [mode]);

  useEffect(() => {
    if (error) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  }, [error]);

  function handleChange(e) {
    clearError();
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleBlur(e) {
    setTouched(t => ({ ...t, [e.target.name]: true }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });
    if (mode === 'signup') {
      signup({ name: form.name, email: form.email, password: form.password });
    } else {
      login({ email: form.email, password: form.password });
    }
  }

  const emailError = touched.email && !form.email.includes('@') && form.email.length > 0
    ? 'Enter a valid email' : '';
  const passwordError = touched.password && form.password.length > 0 && form.password.length < 6
    ? 'At least 6 characters' : '';
  const nameError = mode === 'signup' && touched.name && !form.name.trim()
    ? 'Name is required' : '';

  return (
    <div className="auth-page">
      {/* Top right theme toggle */}
      <div style={{ position: 'absolute', top: '24px', right: '24px', zIndex: 10 }}>
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label="Toggle light/dark theme"
          title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
        >
          {theme === 'light' ? (
            <>
              <Moon size={16} />
              <span>Dark Mode</span>
            </>
          ) : (
            <>
              <Sun size={16} />
              <span>Light Mode</span>
            </>
          )}
        </button>
      </div>

      {/* Animated Background */}
      <div className="auth-bg">
        <div className="auth-orb auth-orb-1" />
        <div className="auth-orb auth-orb-2" />
        <div className="auth-orb auth-orb-3" />
      </div>

      <div className="auth-container">
        {/* Left Panel — Branding */}
        <div className="auth-left">
          <div className="auth-brand">
            <div className="auth-logo">₹</div>
            <span className="auth-logo-text">PaisaWise</span>
          </div>

          <div className="auth-hero">
            <h1 className="auth-hero-title">
              Your money,<br />
              <span className="auth-hero-accent">under control.</span>
            </h1>
            <p className="auth-hero-sub">
              The smart personal finance tracker built for students and young earners. Track spending, set budgets, grow your savings.
            </p>
          </div>

          <ul className="auth-features">
            {FEATURES.map((f, i) => (
              <li key={i} className="auth-feature-item" style={{ animationDelay: `${i * 0.1}s` }}>
                <span className="auth-feature-icon">{f.icon}</span>
                <span>{f.text}</span>
              </li>
            ))}
          </ul>

          <div className="auth-testimonial">
            <div className="auth-testimonial-avatar">B</div>
            <div>
              <p className="auth-testimonial-text">"PaisaWise helped me save ₹3,000 in my first month!"</p>
              <p className="auth-testimonial-author">— Bharat K., Student</p>
            </div>
          </div>
        </div>

        {/* Right Panel — Form */}
        <div className="auth-right">
          <div className={`auth-card ${shake ? 'auth-shake' : ''}`}>
            {/* Mode Toggle */}
            <div className="auth-toggle-bar">
              <button
                type="button"
                className={`auth-toggle-btn ${mode === 'signin' ? 'active' : ''}`}
                onClick={() => setMode('signin')}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`auth-toggle-btn ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => setMode('signup')}
              >
                Sign Up
              </button>
            </div>

            <div className="auth-card-header">
              <h2 className="auth-card-title">
                {mode === 'signin' ? 'Welcome back 👋' : 'Create your account ✨'}
              </h2>
              <p className="auth-card-sub">
                {mode === 'signin'
                  ? 'Sign in to continue tracking your finances.'
                  : 'Join PaisaWise and take control of your money.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="auth-form-body">

                {/* Name (Sign Up only) */}
                {mode === 'signup' && (
                  <div className={`auth-field ${nameError ? 'has-error' : touched.name && form.name.trim() ? 'has-success' : ''}`}>
                    <label className="auth-label">Full Name</label>
                    <div className="auth-input-wrap">
                      <User size={17} className="auth-input-icon" />
                      <input
                        type="text"
                        name="name"
                        className="auth-input"
                        placeholder="e.g. Bharat Kumar"
                        value={form.name}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        autoComplete="name"
                        autoFocus={mode === 'signup'}
                      />
                    </div>
                    {nameError && <span className="auth-field-error">{nameError}</span>}
                  </div>
                )}

                {/* Email */}
                <div className={`auth-field ${emailError ? 'has-error' : touched.email && form.email.includes('@') ? 'has-success' : ''}`}>
                  <label className="auth-label">Email Address</label>
                  <div className="auth-input-wrap">
                    <Mail size={17} className="auth-input-icon" />
                    <input
                      type="email"
                      name="email"
                      className="auth-input"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      autoComplete="email"
                      autoFocus={mode === 'signin'}
                    />
                  </div>
                  {emailError && <span className="auth-field-error">{emailError}</span>}
                </div>

                {/* Password */}
                <div className={`auth-field ${passwordError ? 'has-error' : touched.password && form.password.length >= 6 ? 'has-success' : ''}`}>
                  <label className="auth-label">Password</label>
                  <div className="auth-input-wrap">
                    <Lock size={17} className="auth-input-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      className="auth-input"
                      placeholder={mode === 'signup' ? 'Min. 6 characters' : 'Your password'}
                      value={form.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowPassword(s => !s)}
                      tabIndex={-1}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {passwordError && <span className="auth-field-error">{passwordError}</span>}
                </div>

                {/* Server Error */}
                {error && (
                  <div className="auth-error-banner">
                    <span>⚠ {error}</span>
                    {mode === 'signin' && error.includes('No account found') && (
                      <button
                        type="button"
                        className="auth-switch-link"
                        onClick={() => setMode('signup')}
                        style={{ marginLeft: '8px', fontSize: '12px', fontWeight: 600 }}
                      >
                        → Sign Up instead
                      </button>
                    )}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  className="auth-submit-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="auth-spinner" />
                  ) : (
                    <>
                      {mode === 'signin' ? 'Sign In' : 'Create Account'}
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                {/* Switch Mode */}
                <p className="auth-switch-text">
                  {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
                  <button
                    type="button"
                    className="auth-switch-link"
                    onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
                  >
                    {mode === 'signin' ? 'Sign Up free' : 'Sign In'}
                  </button>
                </p>

              </div>
            </form>

            <div className="auth-footer">
              <ShieldCheck size={13} />
              <span>Your data is stored securely on your device only. No servers.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
