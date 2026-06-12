import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

const MODES = { SIGN_IN: 'sign_in', SIGN_UP: 'sign_up', FORGOT: 'forgot' };

function AuthScreen() {
  const { signIn, signUp, resetPassword, signInWithGoogle } = useAuth();
  const [mode, setMode] = useState(MODES.SIGN_IN);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const updateField = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
    setSuccess('');
  }, []);

  const switchMode = useCallback((newMode) => {
    setMode(newMode);
    setError('');
    setSuccess('');
    setFormData({ fullName: '', email: '', password: '', confirmPassword: '' });
  }, []);

  const validateForm = () => {
    if (!formData.email.trim()) return 'Please enter your email address';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim()))
      return 'Please enter a valid email address';

    if (mode === MODES.FORGOT) return null;

    if (!formData.password) return 'Please enter your password';
    if (formData.password.length < 6) return 'Password must be at least 6 characters';

    if (mode === MODES.SIGN_UP) {
      if (!formData.fullName.trim()) return 'Please enter your full name';
      if (formData.password !== formData.confirmPassword)
        return 'Passwords do not match';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (mode === MODES.SIGN_UP) {
        const { error } = await signUp({
          email: formData.email.trim(),
          password: formData.password,
          fullName: formData.fullName.trim(),
        });
        if (error) throw error;
        setSuccess('Account created! Check your email to confirm your account, or sign in if email confirmation is disabled.');
      } else if (mode === MODES.SIGN_IN) {
        const { error } = await signIn({
          email: formData.email.trim(),
          password: formData.password,
        });
        if (error) throw error;
        // Auth state change will automatically redirect
      } else if (mode === MODES.FORGOT) {
        const { error } = await resetPassword(formData.email.trim());
        if (error) throw error;
        setSuccess('Password reset email sent! Check your inbox.');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const { error } = await signInWithGoogle();
      if (error) throw error;
    } catch (err) {
      setError(err.message || 'Failed to sign in with Google');
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      {/* Animated background orbs */}
      <div className="auth-orb auth-orb-1" />
      <div className="auth-orb auth-orb-2" />
      <div className="auth-orb auth-orb-3" />

      <div className="auth-container">
        {/* Logo / Branding */}
        <div className="auth-branding">
          <div className="auth-logo">
            <span className="auth-logo-icon">💰</span>
          </div>
          <h1 className="auth-app-title">Smart Expense Tracker</h1>
          <p className="auth-app-subtitle">
            {mode === MODES.FORGOT
              ? 'Reset your password'
              : 'Take control of your finances'}
          </p>
        </div>

        {/* Auth Card */}
        <div className="auth-card">
          {/* Tabs (only for sign in / sign up) */}
          {mode !== MODES.FORGOT && (
            <div className="auth-tabs">
              <button
                id="auth-tab-signin"
                className={`auth-tab ${mode === MODES.SIGN_IN ? 'active' : ''}`}
                onClick={() => switchMode(MODES.SIGN_IN)}
                type="button"
              >
                Sign In
              </button>
              <button
                id="auth-tab-signup"
                className={`auth-tab ${mode === MODES.SIGN_UP ? 'active' : ''}`}
                onClick={() => switchMode(MODES.SIGN_UP)}
                type="button"
              >
                Sign Up
              </button>
              <div
                className="auth-tab-indicator"
                style={{ transform: mode === MODES.SIGN_UP ? 'translateX(100%)' : 'translateX(0)' }}
              />
            </div>
          )}

          {/* Forgot password header */}
          {mode === MODES.FORGOT && (
            <div className="auth-forgot-header">
              <button
                className="auth-back-btn"
                onClick={() => switchMode(MODES.SIGN_IN)}
                type="button"
                aria-label="Back to sign in"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <h2 className="auth-forgot-title">Forgot Password</h2>
            </div>
          )}

          {/* Form */}
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {/* Full Name — sign up only */}
            {mode === MODES.SIGN_UP && (
              <div className="auth-field fade-in">
                <label htmlFor="auth-fullname">Full Name</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    id="auth-fullname"
                    type="text"
                    placeholder="John Doe"
                    value={formData.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    autoComplete="name"
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div className="auth-field">
              <label htmlFor="auth-email">Email Address</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <input
                  id="auth-email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  autoComplete="email"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password — not for forgot mode */}
            {mode !== MODES.FORGOT && (
              <div className="auth-field">
                <label htmlFor="auth-password">Password</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    autoComplete={mode === MODES.SIGN_UP ? 'new-password' : 'current-password'}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="auth-toggle-pw"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Confirm Password — sign up only */}
            {mode === MODES.SIGN_UP && (
              <div className="auth-field fade-in">
                <label htmlFor="auth-confirm-password">Confirm Password</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </span>
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                    autoComplete="new-password"
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="auth-message auth-error fade-in" role="alert">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="auth-message auth-success fade-in" role="status">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span>{success}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              id="auth-submit"
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <span className="auth-spinner" />
              ) : mode === MODES.SIGN_IN ? (
                'Sign In'
              ) : mode === MODES.SIGN_UP ? (
                'Create Account'
              ) : (
                'Send Reset Link'
              )}
            </button>

            {/* Forgot Password Link — sign in only */}
            {mode === MODES.SIGN_IN && (
              <button
                type="button"
                className="auth-link"
                onClick={() => switchMode(MODES.FORGOT)}
              >
                Forgot your password?
              </button>
            )}
          </form>

          {/* Social login divider and buttons */}
          {mode !== MODES.FORGOT && (
            <>
              <div className="auth-divider">
                <span>or</span>
              </div>
              <button
                type="button"
                className="auth-google-btn"
                onClick={handleGoogleSignIn}
                disabled={loading}
              >
                <svg className="auth-google-icon" viewBox="0 0 24 24" width="18" height="18">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>{mode === MODES.SIGN_IN ? 'Sign In with Google' : 'Sign Up with Google'}</span>
              </button>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="auth-footer">
          {mode === MODES.SIGN_IN
            ? "Don't have an account? "
            : mode === MODES.SIGN_UP
            ? 'Already have an account? '
            : ''}
          {mode !== MODES.FORGOT && (
            <button
              type="button"
              className="auth-link-inline"
              onClick={() =>
                switchMode(mode === MODES.SIGN_IN ? MODES.SIGN_UP : MODES.SIGN_IN)
              }
            >
              {mode === MODES.SIGN_IN ? 'Sign Up' : 'Sign In'}
            </button>
          )}
        </p>
      </div>
    </div>
  );
}

export default AuthScreen;
