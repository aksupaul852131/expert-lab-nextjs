'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <main className="el-main el-page-main">
      <div className="el-container">
        <div className="el-auth-shell" style={{ padding: '48px 0 80px' }}>
          <div className="el-auth-card">
            <div className="el-auth-head">
              <span className="el-card-badge el-badge-mcu" style={{ position: 'static', display: 'inline-block', marginBottom: 10 }}>
                Protected Route
              </span>
              <h2>Admin Panel Login</h2>
              <p>Sign in with your Expert Lab administrator credentials.</p>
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
                <input
                  id="elAdminPass"
                  type="password"
                  className="el-input"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                />
              </div>
              <button type="submit" className="el-btn el-btn-primary" style={{ width: '100%' }} disabled={loading}>
                {loading ? 'Verifying...' : 'Sign In to Admin'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
