'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import McuChipSvg from '@/components/McuChipSvg';
import AuthSplitShell from '@/components/AuthSplitShell';
import ExpertLabLoader from '@/components/ExpertLabLoader';

interface AccountOrder {
  id: string;
  paymentId: string;
  totalInr: number;
  createdAt: number;
  expiresAt: number;
  expired: boolean;
  items: {
    firmwareId: string;
    title: string;
    brand: string;
    mcu: string;
    files: { name: string; downloadUrl: string }[];
  }[];
}

function MyAccountInner() {
  const searchParams = useSearchParams();
  const urlMode = searchParams.get('mode');
  const urlToken = searchParams.get('token') || '';

  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>(
    urlMode === 'register' ? 'register' : urlMode === 'reset' ? 'reset' : urlMode === 'forgot' ? 'forgot' : 'login'
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [orders, setOrders] = useState<AccountOrder[]>([]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState(urlToken);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const loadAccount = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/account/orders');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setOrders(data.orders || []);
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccount();
  }, []);

  const submitAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);

    try {
      if (mode === 'forgot') {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'request', email }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || 'Could not send reset email.');
        } else {
          setInfo(data.message || 'Check your email for the reset link.');
          setResendCooldown(60);
        }
        setSubmitting(false);
        return;
      }

      if (mode === 'reset') {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'confirm', token: resetToken, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || 'Reset failed.');
        } else {
          setInfo(data.message || 'Password updated! Sign in now.');
          setPassword('');
          setMode('login');
        }
        setSubmitting(false);
        return;
      }

      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Authentication failed.');
        setSubmitting(false);
        return;
      }
      window.location.href = '/my-account';
    } catch {
      setError('Network error. Please try again.');
      setSubmitting(false);
    }
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/my-account';
  };

  if (loading) {
    return <ExpertLabLoader label="Loading My Account..." />;
  }

  if (!user) {
    return (
      <AuthSplitShell
        badge="Technician Portal"
        headline="Your PCB Firmware Vault"
        subline="Sign in to access your purchased EEPROM dumps, MCU packages, and 24-hour signed download links."
      >
        <div className="el-split-head">
          <h1>
            {mode === 'login' && 'Welcome Back'}
            {mode === 'register' && 'Create Account'}
            {mode === 'forgot' && 'Forgot Password'}
            {mode === 'reset' && 'Reset Password'}
          </h1>
          <p>
            {mode === 'login' && 'Sign in to your Expert Lab archive account'}
            {mode === 'register' && 'Join Expert Lab to manage orders and 24h downloads'}
            {mode === 'forgot' && 'Enter your registered email to receive a reset link'}
            {mode === 'reset' && 'Enter your reset token and choose a new password'}
          </p>
        </div>

        {error && <div className="el-alert el-alert-error">{error}</div>}
        {info && <div className="el-alert el-alert-success">{info}</div>}

        <form onSubmit={submitAuth}>
          {mode === 'register' && (
            <div className="el-form-group">
              <label htmlFor="elAcctName">Full Name</label>
              <input id="elAcctName" type="text" className="el-input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" />
            </div>
          )}

          {mode !== 'reset' && (
            <div className="el-form-group">
              <label htmlFor="elAcctEmail">Email Address</label>
              <input id="elAcctEmail" type="email" className="el-input" required value={email} onChange={(e) => { setEmail(e.target.value); if (resendCooldown > 0) setResendCooldown(0); }} placeholder="technician@example.com" />
            </div>
          )}

          {mode === 'reset' && (
            <div className="el-form-group">
              <label htmlFor="elResetToken">Reset Token</label>
              <input id="elResetToken" type="text" className="el-input" required value={resetToken} onChange={(e) => setResetToken(e.target.value)} placeholder="Paste reset token from email" />
            </div>
          )}

          {mode !== 'forgot' && (
            <div className="el-form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label htmlFor="elAcctPass" style={{ marginBottom: 0 }}>
                  {mode === 'reset' ? 'New Password' : 'Password'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    className="el-split-inline-link"
                    onClick={() => { setMode('forgot'); setError(''); setInfo(''); }}
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="el-pass-wrap">
                <input
                  id="elAcctPass"
                  type={showPass ? 'text' : 'password'}
                  className="el-input"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="el-pass-eye"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                  ) : (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                  )}
                </button>
              </div>
            </div>
          )}

          <button type="submit" className="el-btn el-btn-primary" style={{ width: '100%', minHeight: 46 }} disabled={submitting || (mode === 'forgot' && resendCooldown > 0)}>
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : mode === 'forgot'
              ? resendCooldown > 0
                ? `Resend Link in ${resendCooldown}s`
                : info
                ? 'Resend Reset Link'
                : 'Send Reset Link'
              : 'Update Password'}
          </button>
        </form>

        <div className="el-split-switch">
          {mode === 'login' && (
            <>
              No account yet?{' '}
              <button type="button" className="el-split-inline-link" onClick={() => { setMode('register'); setError(''); setInfo(''); }}>
                Create an account
              </button>
            </>
          )}
          {mode === 'register' && (
            <>
              Already have an account?{' '}
              <button type="button" className="el-split-inline-link" onClick={() => { setMode('login'); setError(''); setInfo(''); }}>
                Sign In
              </button>
            </>
          )}
          {(mode === 'forgot' || mode === 'reset') && (
            <>
              Remembered your password?{' '}
              <button type="button" className="el-split-inline-link" onClick={() => { setMode('login'); setError(''); setInfo(''); }}>
                Back to Sign In
              </button>
            </>
          )}
        </div>
      </AuthSplitShell>
    );
  }

  return (
    <main className="el-page-main">
      <div className="el-page-header">
        <div className="el-container" style={{ maxWidth: 960 }}>
          <h1>My Account</h1>
          <p>Access your purchased firmware packages and 24-hour signed download links.</p>
        </div>
      </div>

      <div className="el-container" style={{ maxWidth: 960 }}>
        <div className="el-account-bar">
          <div>
            <strong style={{ fontSize: 16, color: 'var(--el-dark)' }}>{user.name}</strong>
            <span style={{ color: 'var(--el-muted)', marginLeft: 10, fontSize: 13.5 }}>{user.email}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="el-drawer-count">{orders.length} order{orders.length === 1 ? '' : 's'}</span>
            <button type="button" className="el-btn el-btn-outline el-btn-sm" onClick={logout}>Sign Out</button>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="el-empty-state">
            <h3>No orders yet</h3>
            <p style={{ margin: '8px 0 18px', color: 'var(--el-muted)' }}>Browse the catalog to access verified PCB firmware.</p>
            <Link href="/" className="el-btn el-btn-primary">Browse Catalog</Link>
          </div>
        ) : (
          <div className="el-orders-list">
            {orders.map((ord) => (
              <div key={ord.id} className="el-account-order">
                <div className="el-order-head">
                  <div>
                    <strong>Order #{ord.id}</strong>
                    <span style={{ marginLeft: 10, fontSize: 13, color: 'var(--el-muted)' }}>{ord.paymentId}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="el-badge el-badge-success">Completed</span>
                    <strong>₹{ord.totalInr}</strong>
                  </div>
                </div>
                {ord.items.map((it, idx) => (
                  <div key={idx} className="el-account-item-block">
                    <div className="el-account-item-head">
                      <div className="el-account-thumb">
                        <McuChipSvg mcu={it.mcu} uid={`acct_${ord.id}_${idx}`} size="sm" />
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="el-account-item-title">{it.brand} — {it.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--el-muted)', fontFamily: 'var(--el-mono)', marginTop: 2 }}>MCU / IC: {it.mcu}</div>
                      </div>
                    </div>
                    {it.files.map((f, fIdx) => (
                      <div key={fIdx} className="el-order-item">
                        <span style={{ fontFamily: 'var(--el-mono)', fontSize: 12 }}>{f.name}</span>
                        {ord.expired ? (
                          <span style={{ fontSize: 12, color: '#dc2626', fontWeight: 700 }}>Expired (24h limit)</span>
                        ) : (
                          <a href={f.downloadUrl} className="el-btn el-btn-primary el-btn-sm">Download</a>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function MyAccountPage() {
  return (
    <Suspense fallback={<ExpertLabLoader label="Loading My Account..." />}>
      <MyAccountInner />
    </Suspense>
  );
}
