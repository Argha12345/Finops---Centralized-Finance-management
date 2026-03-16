import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Plus, Edit2, Trash2, Users, Building2 } from 'lucide-react';

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const pct = (s, b) => Math.min(100, Math.round((s / b) * 100));
const progClass = (p) => p >= 90 ? 'danger' : p >= 75 ? 'warning' : 'safe';

const DEPT_EMOJIS = { Engineering: '⚙️', Marketing: '📣', Sales: '💼', Finance: '💹', Operations: '🔧', HR: '👥' };
const DEPT_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#14b8a6'];

function DeptModal({ dept, onClose, onSave }) {
  const [form, setForm] = useState(dept || { name: '', head: '', budget: '', employees: '', color: '#6366f1' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{dept ? 'Edit Department' : 'Add Department'}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group"><label className="form-label">Department Name</label>
            <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Engineering" /></div>
          <div className="form-group"><label className="form-label">Head of Department</label>
            <input className="form-input" value={form.head} onChange={e => set('head', e.target.value)} placeholder="Full name" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group"><label className="form-label">Annual Budget ($)</label>
              <input className="form-input" type="number" value={form.budget} onChange={e => set('budget', e.target.value)} placeholder="500000" /></div>
            <div className="form-group"><label className="form-label">Employees</label>
              <input className="form-input" type="number" value={form.employees} onChange={e => set('employees', e.target.value)} placeholder="45" /></div>
          </div>
          <div className="form-group">
            <label className="form-label">Color</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {DEPT_COLORS.map(c => (
                <div key={c} onClick={() => set('color', c)} style={{ width: '28px', height: '28px', borderRadius: '6px', background: c, cursor: 'pointer', border: form.color === c ? '2px solid white' : '2px solid transparent', boxSizing: 'border-box' }} />
              ))}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave({ ...form, budget: Number(form.budget), employees: Number(form.employees) })}>
            {dept ? 'Update' : 'Create'} Department
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Departments() {
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | dept obj
  const { addToast } = useToast();
  const { user } = useAuth();

  const load = () => axios.get(`${API}/departments`).then(r => setDepts(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSave = async (data) => {
    try {
      if (modal?.id) { await axios.put(`${API}/departments/${modal.id}`, data); addToast('Department updated', 'success'); }
      else { await axios.post(`${API}/departments`, data); addToast('Department created', 'success'); }
      load(); setModal(null);
    } catch { addToast('Failed to save department', 'error'); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete ${name}? This cannot be undone.`)) return;
    try { await axios.delete(`${API}/departments/${id}`); addToast('Department deleted', 'success'); load(); }
    catch { addToast('Failed to delete department', 'error'); }
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  const totalBudget = depts.reduce((s, d) => s + d.budget, 0);
  const totalSpent = depts.reduce((s, d) => s + d.spent, 0);

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div className="page-title">Departments</div>
          <div className="page-subtitle">{depts.length} departments · {fmt(totalBudget)} total budget · {fmt(totalSpent)} spent</div>
        </div>
        {user?.role === 'admin' && (
          <button className="btn btn-primary" id="add-dept-btn" onClick={() => setModal('add')}>
            <Plus size={16} /> Add Department
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
        {depts.map(d => {
          const p = pct(d.spent, d.budget);
          const emoji = DEPT_EMOJIS[d.name] || '🏢';
          return (
            <div key={d.id} className="dept-card">
              <div className="dept-card-top">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="dept-avatar" style={{ background: d.color }}>{emoji}</div>
                  <div>
                    <div className="dept-name">{d.name}</div>
                    <div className="dept-head" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Users size={11} />{d.head} · {d.employees} employees
                    </div>
                  </div>
                </div>
                {user?.role === 'admin' && (
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button className="btn btn-secondary btn-icon btn-sm" onClick={() => setModal(d)}><Edit2 size={14} /></button>
                    <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(d.id, d.name)}><Trash2 size={14} /></button>
                  </div>
                )}
              </div>

              <div className="dept-stats">
                <div className="dept-stat">
                  <div className="dept-stat-value">{fmt(d.budget)}</div>
                  <div className="dept-stat-label">Annual Budget</div>
                </div>
                <div className="dept-stat">
                  <div className="dept-stat-value" style={{ color: p >= 90 ? 'var(--accent-danger)' : p >= 75 ? 'var(--accent-warning)' : 'var(--accent-success)' }}>{fmt(d.spent)}</div>
                  <div className="dept-stat-label">Total Spent</div>
                </div>
                <div className="dept-stat">
                  <div className="dept-stat-value" style={{ color: 'var(--text-secondary)' }}>{fmt(d.budget - d.spent)}</div>
                  <div className="dept-stat-label">Remaining</div>
                </div>
              </div>

              <div className="dept-util-row">
                <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Budget Utilization</span>
                <span className="dept-util-pct" style={{ color: p >= 90 ? 'var(--accent-danger)' : p >= 75 ? 'var(--accent-warning)' : 'var(--accent-success)' }}>{p}%</span>
              </div>
              <div className="progress-bar">
                <div className={`progress-fill ${progClass(p)}`} style={{ width: `${p}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {(modal === 'add' || (modal && modal.id)) && (
        <DeptModal dept={modal === 'add' ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />
      )}
    </div>
  );
}
