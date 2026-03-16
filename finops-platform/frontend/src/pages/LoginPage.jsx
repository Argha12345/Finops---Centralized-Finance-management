import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TrendingUp, Shield, BarChart3, Eye, EyeOff } from 'lucide-react';

const DEMO = [
  { email: 'alice@corp.com', role: 'Admin', icon: '🛡️' },
  { email: 'bob@corp.com', role: 'Manager', icon: '👔' },
  { email: 'carol@corp.com', role: 'Analyst', icon: '📊' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      addToast('Welcome back!', 'success');
    } catch {
      addToast('Invalid email or password', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email) => setForm({ email, password: 'password123' });

  return (
    <div className="auth-page">
      <div className="auth-bg-orb orb1" />
      <div className="auth-bg-orb orb2" />
      <div className="auth-bg-orb orb3" />

      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">💰</div>
          <div>
            <div className="auth-logo-text">FinOps</div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '-2px' }}>Enterprise Platform</div>
          </div>
        </div>

        <div className="auth-title">Welcome Back</div>
        <div className="auth-subtitle">Sign in to manage your financial operations</div>

        <div className="demo-accounts">
          <strong>🚀 Quick Sign-In (Demo)</strong>
          {DEMO.map(d => (
            <div key={d.email} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span>{d.icon} {d.email} <span style={{ opacity: 0.6 }}>({d.role})</span></span>
              <button className="btn btn-secondary btn-sm" onClick={() => fillDemo(d.email)}>Use</button>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input id="email" className="form-input" type="email" placeholder="you@company.com" value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input id="password" className="form-input" type={showPwd ? 'text' : 'password'} placeholder="••••••••"
                value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required
                style={{ paddingRight: '44px' }} />
              <button type="button" onClick={() => setShowPwd(p => !p)}
                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button id="login-btn" className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading} style={{ marginTop: '8px' }}>
            {loading ? <><div className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }} /> Signing in...</> : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '24px', display: 'flex', gap: '16px', justifyContent: 'center' }}>
          {[{ icon: <TrendingUp size={14} />, label: 'Real-time Tracking' }, { icon: <Shield size={14} />, label: 'Policy Compliance' }, { icon: <BarChart3 size={14} />, label: 'Smart Analytics' }].map(f => (
            <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'var(--text-muted)' }}>
              {f.icon}{f.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
