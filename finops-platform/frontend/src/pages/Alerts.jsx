import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { AlertTriangle, CheckCircle, Bell, BellOff, Shield } from 'lucide-react';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const { addToast } = useToast();
  const { user } = useAuth();

  const load = () => axios.get(`${API}/alerts`).then(r => setAlerts(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const resolve = async (id) => {
    try { await axios.put(`${API}/alerts/${id}/resolve`); addToast('Alert resolved', 'success'); load(); }
    catch { addToast('Failed to resolve', 'error'); }
  };

  const filtered = alerts.filter(a => {
    if (filter === 'active') return !a.resolved;
    if (filter === 'resolved') return a.resolved;
    if (filter === 'critical') return a.severity === 'critical' && !a.resolved;
    if (filter === 'warning') return a.severity === 'warning' && !a.resolved;
    return true;
  });

  const active = alerts.filter(a => !a.resolved);
  const critical = active.filter(a => a.severity === 'critical');

  const formatDate = (iso) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title">Budget Alerts</div>
        <div className="page-subtitle">{active.length} active alerts · {critical.length} critical</div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: '24px' }}>
        {[
          { label: 'Total Alerts', value: alerts.length, icon: <Bell size={18} />, color: '#6366f1', bg: 'rgba(99,102,241,0.15)', accent: '#6366f1' },
          { label: 'Active', value: active.length, icon: <AlertTriangle size={18} />, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', accent: '#f59e0b' },
          { label: 'Critical', value: critical.length, icon: <Shield size={18} />, color: '#ef4444', bg: 'rgba(239,68,68,0.15)', accent: '#ef4444' },
          { label: 'Resolved', value: alerts.filter(a => a.resolved).length, icon: <CheckCircle size={18} />, color: '#10b981', bg: 'rgba(16,185,129,0.15)', accent: '#10b981' },
        ].map((c, i) => (
          <div key={i} className="stat-card" style={{ '--card-accent': c.accent }}>
            <div className="stat-card-header">
              <div className="stat-card-icon" style={{ background: c.bg, color: c.color }}>{c.icon}</div>
            </div>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="filters-row">
        {['all', 'active', 'critical', 'warning', 'resolved'].map(f => (
          <button key={f} className={`btn ${filter === f ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setFilter(f)} style={{ textTransform: 'capitalize' }}>{f === 'all' ? 'All Alerts' : f}</button>
        ))}
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✅</div>
            <div className="empty-title">No alerts in this category</div>
            <div className="empty-desc">All budgets are within acceptable thresholds</div>
          </div>
        ) : filtered.map(a => (
          <div key={a.id} className={`alert-card ${a.resolved ? 'resolved' : ''}`}>
            <div className={`alert-icon ${a.severity}`}>
              {a.severity === 'critical' ? <AlertTriangle size={16} /> : <Bell size={16} />}
            </div>
            <div className="alert-content">
              <div className="alert-title">{a.message}</div>
              <div className="alert-meta" style={{ display: 'flex', gap: '12px', marginTop: '4px', flexWrap: 'wrap' }}>
                <span>📂 {a.department}</span>
                {a.project && <span>📁 {a.project}</span>}
                <span>📊 {a.current}% utilized (threshold: {a.threshold}%)</span>
                <span>🕐 {formatDate(a.createdAt)}</span>
              </div>
            </div>
            <div className="alert-actions">
              <span className={`badge ${a.severity}`}>{a.severity}</span>
              {!a.resolved && (user?.role === 'admin' || (user?.role === 'manager' && user?.department === a.department)) && (
                <button className="btn btn-success btn-sm" onClick={() => resolve(a.id)}>
                  <CheckCircle size={13} /> Resolve
                </button>
              )}
              {a.resolved && <span style={{ fontSize: '11px', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', gap: '4px' }}><CheckCircle size={12} /> Resolved</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
