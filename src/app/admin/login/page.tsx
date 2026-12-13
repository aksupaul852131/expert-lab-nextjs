'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthSplitShell from '@/components/AuthSplitShell';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Invalid admin credentials.');
        setLoading(false);
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Network error signing in.');
      setLoading(false);
    }
  };

  return (
    <AuthSplitShell
      badge="Protected Route"
      headline="Expert Lab Command Center"
      subline="Manage firmware catalog entries, monitor Razorpay orders, and configure SMTP delivery."
    >
      <div className="el-split-head">
        <h1>Admin Sign In</h1>
        <p>Sign in with your Expert Lab administrator credentials</p>
      </div>

      {error && <div className="el-alert el-alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="el-form-group">
          <label htmlFor="elAdminEmail">Admin Email</label>
          <input
            id="elAdminEmail"
            type="email"
            className="el-input"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@expertlab.shop"
          />
        </div>
        <div className="el-form-group">
          <label htmlFor="elAdminPass">Password</label>
          <div className="el-pass-wrap">
            <input
              id="elAdminPass"
              type={showPass ? 'text' : 'password'}
              className="el-input"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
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
        <button type="submit" className="el-btn el-btn-primary" style={{ width: '100%', minHeight: 46 }} disabled={loading}>
          {loading ? 'Verifying...' : 'Sign In to Admin'}
        </button>
      </form>
    </AuthSplitShell>
  );
}
