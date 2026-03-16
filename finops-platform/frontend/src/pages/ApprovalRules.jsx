import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Plus, Trash2, Edit2, Settings, DollarSign } from 'lucide-react';

function RuleModal({ rule, onClose, onSave }) {
  const [form, setForm] = useState(rule || { name: '', description: '', threshold: '', approvers: 1, departments: ['all'], active: true });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{rule ? 'Edit Rule' : 'New Approval Rule'}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group"><label className="form-label">Rule Name</label>
            <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Standard Approval" /></div>
          <div className="form-group"><label className="form-label">Description</label>
            <input className="form-input" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief description" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group"><label className="form-label">Max Amount ($)</label>
              <input className="form-input" type="number" value={form.threshold} onChange={e => set('threshold', e.target.value)} placeholder="e.g. 5000" /></div>
            <div className="form-group"><label className="form-label">Required Approvers</label>
              <select className="form-select" value={form.approvers} onChange={e => set('approvers', Number(e.target.value))}>
                <option value={0}>0 (Auto-approve)</option>
                <option value={1}>1 (Manager)</option>
                <option value={2}>2 (Manager + CFO)</option>
                <option value={3}>3 (Board)</option>
              </select></div>
          </div>
          <div className="form-group">
            <label className="form-label">Active</label>
            <label className="toggle">
              <input type="checkbox" checked={form.active} onChange={e => set('active', e.target.checked)} />
              <span className="toggle-slider" />
            </label>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave({ ...form, threshold: Number(form.threshold) })}>
            {rule ? 'Update' : 'Create'} Rule
          </button>
        </div>
      </div>
    </div>
  );
}

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export default function ApprovalRules() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const { addToast } = useToast();

  const load = () => axios.get(`${API}/rules`).then(r => setRules(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSave = async (data) => {
    try {
      if (modal?.id) { await axios.put(`${API}/rules/${modal.id}`, data); addToast('Rule updated', 'success'); }
      else { await axios.post(`${API}/rules`, data); addToast('Rule created', 'success'); }
      load(); setModal(null);
    } catch { addToast('Failed to save rule', 'error'); }
  };

  const handleToggle = async (rule) => {
    try { await axios.put(`${API}/rules/${rule.id}`, { ...rule, active: !rule.active }); addToast(`Rule ${rule.active ? 'disabled' : 'enabled'}`, 'success'); load(); }
    catch { addToast('Failed to update rule', 'error'); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete rule "${name}"?`)) return;
    try { await axios.delete(`${API}/rules/${id}`); addToast('Rule deleted', 'success'); load(); }
    catch { addToast('Failed to delete rule', 'error'); }
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;
  const active = rules.filter(r => r.active).length;

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div className="page-title">Approval Rules</div>
          <div className="page-subtitle">{rules.length} rules configured · {active} active</div>
        </div>
        <button className="btn btn-primary" id="add-rule-btn" onClick={() => setModal('add')}>
          <Plus size={16} /> New Rule
        </button>
      </div>

      <div style={{ display: 'grid', gap: '12px' }}>
        {rules.map(r => (
          <div key={r.id} className="rule-card" style={{ opacity: r.active ? 1 : 0.6 }}>
            <div className="rule-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                  <div className="rule-name">{r.name}</div>
                  <span className={`badge ${r.active ? 'active' : 'rejected'}`}>{r.active ? 'Active' : 'Disabled'}</span>
                </div>
                <div className="rule-desc">{r.description}</div>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <label className="toggle" title={r.active ? 'Disable rule' : 'Enable rule'}>
                  <input type="checkbox" checked={r.active} onChange={() => handleToggle(r)} />
                  <span className="toggle-slider" />
                </label>
                <button className="btn btn-secondary btn-icon btn-sm" onClick={() => setModal(r)}><Edit2 size={14} /></button>
                <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(r.id, r.name)}><Trash2 size={14} /></button>
              </div>
            </div>
            <div className="rule-detail">
              <div className="rule-detail-item"><strong>Max Amount:</strong> {fmt(r.threshold)}</div>
              <div className="rule-detail-item"><strong>Approvers Required:</strong> {r.approvers === 0 ? 'Auto-approve' : r.approvers}</div>
              <div className="rule-detail-item"><strong>Applies To:</strong> {r.departments?.join(', ') || 'All departments'}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: '24px' }}>
        <div className="card-header">
          <div className="card-title">Understanding Approval Tiers</div>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
            {[
              { icon: '⚡', label: 'Auto-Approve', desc: 'Instant, no human review needed', color: '#10b981' },
              { icon: '👤', label: 'Single Approver', desc: 'Department manager sign-off', color: '#6366f1' },
              { icon: '👥', label: 'Dual Approval', desc: 'Manager + CFO both approve', color: '#f59e0b' },
              { icon: '🏛️', label: 'Board Approval', desc: 'Executive board authorization', color: '#ef4444' },
            ].map(t => (
              <div key={t.label} style={{ padding: '14px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', borderLeft: `3px solid ${t.color}` }}>
                <div style={{ fontSize: '22px', marginBottom: '8px' }}>{t.icon}</div>
                <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>{t.label}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{t.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {(modal === 'add' || (modal && modal.id)) && (
        <RuleModal rule={modal === 'add' ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />
      )}
    </div>
  );
}
