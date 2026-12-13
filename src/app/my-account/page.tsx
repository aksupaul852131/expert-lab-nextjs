'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import McuChipSvg from '@/components/McuChipSvg';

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
  const [mode, setMode] = useState<'login' | 'register'>(searchParams.get('mode') === 'register' ? 'register' : 'login');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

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
    const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.message || 'Authentication failed.');
      return;
    }
    await loadAccount();
    window.location.reload();
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.reload();
  };

  return (
    <main className="el-page-main">
      <div className="el-page-header">
        <div className="el-container" style={{ maxWidth: 960 }}>
          <h1>My Account</h1>
          <p>Access your purchased firmware packages and 24-hour signed download links.</p>
        </div>
      </div>

      <div className="el-container" style={{ maxWidth: 960 }}>

        {loading ? (
          <div className="el-card" style={{ padding: 32, textAlign: 'center' }}>Loading account...</div>
        ) : !user ? (
          <div className="el-auth-shell">
            <div className="el-auth-card">
              <div className="el-auth-head">
                <h2>{mode === 'login' ? 'Technician Login' : 'Create Account'}</h2>
                <p>{mode === 'login' ? 'Sign in to access your downloads.' : 'Register to track your firmware purchases.'}</p>
              </div>
              {error && <div className="el-alert el-alert-error">{error}</div>}
              <form onSubmit={submitAuth}>
                {mode === 'register' && (
                  <div className="el-form-group">
                    <label htmlFor="elAcctName">Full Name</label>
                    <input id="elAcctName" type="text" className="el-input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" />
                  </div>
                )}
                <div className="el-form-group">
                  <label htmlFor="elAcctEmail">Email Address</label>
                  <input id="elAcctEmail" type="email" className="el-input" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="technician@example.com" />
                </div>
                <div className="el-form-group">
                  <label htmlFor="elAcctPass">Password</label>
                  <input id="elAcctPass" type="password" className="el-input" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
                </div>
                <button type="submit" className="el-btn el-btn-primary" style={{ width: '100%' }}>
                  {mode === 'login' ? 'Login' : 'Create Account'}
                </button>
              </form>
              <div className="el-auth-switch">
                {mode === 'login' ? (
                  <>
                    New to Expert Lab?{' '}
                    <button type="button" className="el-reset-link" onClick={() => { setMode('register'); setError(''); }}>
                      Create a new account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button type="button" className="el-reset-link" onClick={() => { setMode('login'); setError(''); }}>
                      Login here
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ marginBottom: 64 }}>
            <div className="el-account-bar">
              <div>
                <strong>{user.name}</strong>
                <span style={{ color: 'var(--el-muted)', marginLeft: 10 }}>{user.email}</span>
              </div>
              <button type="button" className="el-btn el-btn-outline el-btn-sm" onClick={logout}>Sign Out</button>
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
                  <div key={ord.id} className="el-order-card">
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
        )}
      </div>
    </main>
  );
}

export default function MyAccountPage() {
  return (
    <Suspense fallback={<div className="el-container" style={{ padding: '48px 20px' }}>Loading...</div>}>
      <MyAccountInner />
    </Suspense>
  );
}
