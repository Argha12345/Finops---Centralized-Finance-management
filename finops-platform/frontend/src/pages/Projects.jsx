import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Plus, Edit2, Trash2, Calendar, User } from 'lucide-react';

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const pct = (s, b) => Math.min(100, Math.round((s / b) * 100));

const DEPTS = ['Engineering', 'Marketing', 'Sales', 'Finance', 'Operations', 'HR'];
const STATUS_COLORS = { active: '#6366f1', 'at-risk': '#ef4444', completed: '#10b981', paused: '#f59e0b' };

function ProjectModal({ project, onClose, onSave }) {
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState(project || { name: '', department: '', budget: '', manager: '', startDate: today, endDate: '', description: '', status: 'active' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{project ? 'Edit Project' : 'New Project'}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group"><label className="form-label">Project Name</label>
            <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Cloud Migration" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group"><label className="form-label">Department</label>
              <select className="form-select" value={form.department} onChange={e => set('department', e.target.value)}>
                <option value="">Select…</option>
                {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select></div>
            <div className="form-group"><label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="active">Active</option>
                <option value="at-risk">At Risk</option>
                <option value="completed">Completed</option>
                <option value="paused">Paused</option>
              </select></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group"><label className="form-label">Budget ($)</label>
              <input className="form-input" type="number" value={form.budget} onChange={e => set('budget', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Manager</label>
              <input className="form-input" value={form.manager} onChange={e => set('manager', e.target.value)} /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group"><label className="form-label">Start Date</label>
              <input className="form-input" type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">End Date</label>
              <input className="form-input" type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)} /></div>
          </div>
          <div className="form-group"><label className="form-label">Description</label>
            <textarea className="form-input" rows={3} value={form.description} onChange={e => set('description', e.target.value)}
              style={{ resize: 'vertical' }} placeholder="Brief project description" /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave({ ...form, budget: Number(form.budget) })}>
            {project ? 'Update' : 'Create'} Project
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState('all');
  const { addToast } = useToast();
  const { user } = useAuth();

  const load = () => axios.get(`${API}/projects`).then(r => setProjects(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSave = async (data) => {
    try {
      if (modal?.id) { await axios.put(`${API}/projects/${modal.id}`, data); addToast('Project updated', 'success'); }
      else { await axios.post(`${API}/projects`, data); addToast('Project created', 'success'); }
      load(); setModal(null);
    } catch { addToast('Failed to save project', 'error'); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try { await axios.delete(`${API}/projects/${id}`); addToast('Project deleted', 'success'); load(); }
    catch { addToast('Failed to delete project', 'error'); }
  };

  const filtered = filter === 'all' ? projects : projects.filter(p => p.status === filter);
  if (loading) return <div className="loader"><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div className="page-title">Projects</div>
          <div className="page-subtitle">{projects.length} projects across all departments</div>
        </div>
        {['admin', 'manager'].includes(user?.role) && (
          <button className="btn btn-primary" id="add-project-btn" onClick={() => setModal('add')}>
            <Plus size={16} /> New Project
          </button>
        )}
      </div>

      <div className="filters-row">
        {['all', 'active', 'at-risk', 'completed', 'paused'].map(s => (
          <button key={s} className={`btn ${filter === s ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setFilter(s)} style={{ textTransform: 'capitalize' }}>
            {s === 'all' ? 'All Projects' : s}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
        {filtered.map(p => {
          const utilization = pct(p.spent, p.budget);
          const statusColor = STATUS_COLORS[p.status] || '#6366f1';
          return (
            <div key={p.id} className="card" style={{ transition: 'all 0.25s' }}>
              <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className={`badge ${p.status}`}>{p.status.replace('-', ' ')}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{p.department}</span>
                    </div>
                    <div style={{ fontSize: '16px', fontWeight: 700 }}>{p.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '3px' }}>{p.description}</div>
                  </div>
                  {(user?.role === 'admin' || (user?.role === 'manager' && user?.department === p.department)) && (
                    <div style={{ display: 'flex', gap: '6px', marginLeft: '12px' }}>
                      <button className="btn btn-secondary btn-icon btn-sm" onClick={() => setModal(p)}><Edit2 size={14} /></button>
                      <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(p.id, p.name)}><Trash2 size={14} /></button>
                    </div>
                  )}
                </div>
              </div>
              <div style={{ padding: '16px 20px' }}>
                <div style={{ display: 'flex', gap: '16px', marginBottom: '14px' }}>
                  <div style={{ flex: 1, textAlign: 'center', padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '16px', fontWeight: 700 }}>{fmt(p.budget)}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Budget</div>
                  </div>
                  <div style={{ flex: 1, textAlign: 'center', padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: utilization >= 90 ? 'var(--accent-danger)' : 'var(--text-primary)' }}>{fmt(p.spent)}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Spent</div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Progress</span>
                  <span style={{ fontWeight: 700, color: utilization >= 90 ? 'var(--accent-danger)' : utilization >= 75 ? 'var(--accent-warning)' : 'var(--text-primary)' }}>{utilization}%</span>
                </div>
                <div className="progress-bar">
                  <div className={`progress-fill ${utilization >= 90 ? 'danger' : utilization >= 75 ? 'warning' : 'safe'}`} style={{ width: `${utilization}%` }} />
                </div>
                <div style={{ display: 'flex', gap: '12px', marginTop: '12px', fontSize: '11px', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><User size={11} />{p.manager}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={11} />{p.startDate} → {p.endDate}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {(modal === 'add' || (modal && modal.id)) && (
        <ProjectModal project={modal === 'add' ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />
      )}
    </div>
  );
}
