import React, { useState } from 'react';
import { UserPlus, LogIn, ShieldCheck, Mail, Lock, User, AlertCircle, CheckCircle2, XCircle, KeyRound, ArrowRight, ArrowLeft } from 'lucide-react';

export default function AuthView({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot Password / Recovery State
  const [recoveryStep, setRecoveryStep] = useState(1); // 1: request code, 2: enter code & new pass
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [generatedCodePreview, setGeneratedCodePreview] = useState('');

  // Password Requirements Checks
  const hasMinLen = (mode === 'register' ? password : newPassword).length >= 8;
  const hasUpper = /[A-Z]/.test(mode === 'register' ? password : newPassword);
  const hasLower = /[a-z]/.test(mode === 'register' ? password : newPassword);
  const hasNum = /[0-9]/.test(mode === 'register' ? password : newPassword);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(mode === 'register' ? password : newPassword);
  const isPasswordValid = hasMinLen && hasUpper && hasLower && hasNum && hasSpecial;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (mode === 'register') {
      if (!fullName.trim()) {
        setError('Please enter your full legal name');
        return;
      }
      if (!isPasswordValid) {
        setError('Password does not meet all security requirements. Please check the requirements below.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
    }

    setLoading(true);

    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body = mode === 'register'
        ? { full_name: fullName.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      localStorage.setItem('neuro_token', data.token);
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestRecoveryCode = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send recovery code.');

      setGeneratedCodePreview(data.recoveryCode || '');
      setSuccessMsg(`Recovery verification code sent to ${email}. (Code: ${data.recoveryCode})`);
      setRecoveryStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!recoveryCode.trim()) {
      setError('Please enter the 6-digit recovery code.');
      return;
    }

    if (!isPasswordValid) {
      setError('New password must fulfill all complexity requirements.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          recovery_code: recoveryCode.trim(),
          new_password: newPassword
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset password.');

      setSuccessMsg('Your password has been reset successfully! Please sign in with your new password.');
      setMode('login');
      setPassword('');
      setRecoveryStep(1);
      setRecoveryCode('');
      setNewPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-card">
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{ display: 'inline-flex', padding: '12px', background: 'rgba(59,130,246,0.15)', borderRadius: '16px', color: '#3B82F6', marginBottom: '0.75rem' }}>
            {mode === 'forgot' ? <KeyRound size={36} /> : <ShieldCheck size={36} />}
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
            {mode === 'login' && 'Welcome Back'}
            {mode === 'register' && 'Create Patient Account'}
            {mode === 'forgot' && 'Recover Your Password'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.3rem' }}>
            {mode === 'login' && 'Access your medical history profile & health portal'}
            {mode === 'register' && 'Register to initiate your secure patient medical onboarding'}
            {mode === 'forgot' && 'Reset your password securely using your registered email address'}
          </p>
        </div>

        {mode !== 'forgot' ? (
          <div className="auth-tabs">
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => { setMode('login'); setError(''); setSuccessMsg(''); }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => { setMode('register'); setError(''); setSuccessMsg(''); }}
            >
              Create Account
            </button>
          </div>
        ) : (
          <div style={{ marginBottom: '1rem', textAlign: 'left' }}>
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); setSuccessMsg(''); }}
              style={{ background: 'none', border: 'none', color: '#3B82F6', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <ArrowLeft size={14} /> Back to Sign In
            </button>
          </div>
        )}

        {error && (
          <div className="error-banner">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', background: '#DCFCE7', color: '#166534', border: '1px solid #BBF7D0', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
            <CheckCircle2 size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        {mode === 'forgot' ? (
          /* Password Recovery Flow */
          recoveryStep === 1 ? (
            <form onSubmit={handleRequestRecoveryCode}>
              <div className="form-group">
                <label>Registered Email Address</label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="patient@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
                style={{ marginTop: '1rem' }}
              >
                {loading ? 'Verifying...' : 'Send Recovery Code'} <ArrowRight size={16} />
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword}>
              <div className="form-group">
                <label>6-Digit Recovery Verification Code</label>
                <input
                  type="text"
                  maxLength={6}
                  className="input-field"
                  placeholder="e.g. 849201"
                  value={recoveryCode}
                  onChange={(e) => setRecoveryCode(e.target.value)}
                  required
                  style={{ letterSpacing: '4px', fontSize: '1.2rem', fontWeight: 700, textAlign: 'center' }}
                />
                {generatedCodePreview && (
                  <span style={{ fontSize: '0.8rem', color: '#16A34A', marginTop: '4px', display: 'block' }}>
                    Demo code received: <strong>{generatedCodePreview}</strong>
                  </span>
                )}
              </div>

              <div className="form-group">
                <label>New Password (Must include Special Character)</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              {/* Live Password Checklist for Reset */}
              <div style={{ background: '#F4F4F5', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1.25rem', fontSize: '0.8rem', border: '1px solid #E4E4E7' }}>
                <strong style={{ display: 'block', color: '#09090B', marginBottom: '0.4rem' }}>Password Security Requirements:</strong>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.35rem' }}>
                  <span style={{ color: hasMinLen ? '#16A34A' : '#71717A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {hasMinLen ? <CheckCircle2 size={13} /> : <XCircle size={13} />} 8+ Characters
                  </span>
                  <span style={{ color: hasUpper ? '#16A34A' : '#71717A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {hasUpper ? <CheckCircle2 size={13} /> : <XCircle size={13} />} Uppercase (A-Z)
                  </span>
                  <span style={{ color: hasLower ? '#16A34A' : '#71717A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {hasLower ? <CheckCircle2 size={13} /> : <XCircle size={13} />} Lowercase (a-z)
                  </span>
                  <span style={{ color: hasNum ? '#16A34A' : '#71717A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {hasNum ? <CheckCircle2 size={13} /> : <XCircle size={13} />} Number (0-9)
                  </span>
                </div>
                <div style={{ color: hasSpecial ? '#16A34A' : '#DC2626', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '0.4rem', fontWeight: 600 }}>
                  {hasSpecial ? <CheckCircle2 size={13} /> : <XCircle size={13} />} Special Character Required (!@#$%^&*...)
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={loading || !isPasswordValid || !recoveryCode.trim()}
                style={{ marginTop: '0.5rem' }}
              >
                {loading ? 'Updating...' : 'Set New Password & Return'}
              </button>
            </form>
          )
        ) : (
          /* Sign In & Register Forms */
          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="form-group">
                <label>Full Legal Name</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. Rahul Sharma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                className="input-field"
                placeholder="rahul.sharma@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label>Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => { setMode('forgot'); setError(''); setSuccessMsg(''); setRecoveryStep(1); }}
                    style={{ background: 'none', border: 'none', color: '#3B82F6', fontSize: '0.8rem', cursor: 'pointer', padding: 0, fontWeight: 600 }}
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {mode === 'register' && (
              <>
                {/* Live Password Complexity Checklist */}
                <div style={{ background: '#F4F4F5', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1.25rem', fontSize: '0.8rem', border: '1px solid #E4E4E7' }}>
                  <strong style={{ display: 'block', color: '#09090B', marginBottom: '0.4rem' }}>Password Requirements:</strong>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.35rem' }}>
                    <span style={{ color: hasMinLen ? '#16A34A' : '#71717A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {hasMinLen ? <CheckCircle2 size={13} /> : <XCircle size={13} />} 8+ Characters
                    </span>
                    <span style={{ color: hasUpper ? '#16A34A' : '#71717A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {hasUpper ? <CheckCircle2 size={13} /> : <XCircle size={13} />} Uppercase (A-Z)
                    </span>
                    <span style={{ color: hasLower ? '#16A34A' : '#71717A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {hasLower ? <CheckCircle2 size={13} /> : <XCircle size={13} />} Lowercase (a-z)
                    </span>
                    <span style={{ color: hasNum ? '#16A34A' : '#71717A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {hasNum ? <CheckCircle2 size={13} /> : <XCircle size={13} />} Number (0-9)
                    </span>
                  </div>
                  <div style={{ color: hasSpecial ? '#16A34A' : '#DC2626', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '0.4rem', fontWeight: 600 }}>
                    {hasSpecial ? <CheckCircle2 size={13} /> : <XCircle size={13} />} Special Character Required (!@#$%^&*...)
                  </div>
                </div>

                <div className="form-group">
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    className="input-field"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  {confirmPassword && password !== confirmPassword && (
                    <span style={{ fontSize: '0.78rem', color: '#DC2626', marginTop: '2px', display: 'block' }}>
                      Passwords do not match.
                    </span>
                  )}
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn-primary"
              disabled={loading || (mode === 'register' && (!isPasswordValid || password !== confirmPassword))}
              style={{ marginTop: '1rem' }}
            >
              {loading ? 'Processing...' : (mode === 'login' ? 'Sign In to Portal' : 'Register & Start Onboarding')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
