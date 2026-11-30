'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        // Generic message on purpose — never say whether the password or
        // the configuration was the problem.
        setError('Incorrect password. Please try again.');
        setBusy(false);
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Could not reach the server. Please try again.');
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#100f2e',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 420,
          padding: '32px 28px',
          background: '#fff',
          borderTop: '4px solid #f2f35c',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <img
            src="/logo.png"
            alt="Ibrahim's Family Collection logo"
            width={200}
            height={76}
            style={{ objectFit: 'contain', background: '#100f2e', borderRadius: 10, padding: 8 }}
          />
        </div>
        <h1 className="serif" style={{ fontSize: 26, textAlign: 'center', color: '#100f2e', margin: '12px 0 4px' }}>
          Admin Login
        </h1>
        <p style={{ textAlign: 'center', color: '#6b6a7d', fontSize: 14, margin: '0 0 24px' }}>
          Ibrahim&rsquo;s Family Collection &middot; Faisalabad since 2015
        </p>
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
          <div>
            <label className="lbl" htmlFor="admin-password">
              Password
            </label>
            <input
              id="admin-password"
              className="field"
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your admin password"
            />
          </div>
          {error && (
            <p style={{ color: '#c03128', fontSize: 14, margin: 0, fontWeight: 600 }}>{error}</p>
          )}
          <button className="btn btn-navy" type="submit" disabled={busy || !password}>
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        <p style={{ textAlign: 'center', fontSize: 13, color: '#6b6a7d', margin: '20px 0 0' }}>
          Store: ABC Road, Near Ideal Bakery, Faisalabad &middot; 0321-0066789
        </p>
      </div>
    </div>
  );
}
