import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Plus, UserPlus } from 'lucide-react';

const ROLES = ['admin', 'manager', 'analyst'];
const DEPTS = ['Engineering', 'Marketing', 'Sales', 'Finance', 'Operations', 'HR'];

function AddUserModal({ onClose, onSave }) {
  const [form, setForm] = useState({ name: '', email: '', password: 'changeme123', role: 'analyst', department: '' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">Add User</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group"><label className="form-label">Full Name</label>
            <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Jane Smith" /></div>
          <div className="form-group"><label className="form-label">Email</label>
            <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="jane@company.com" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group"><label className="form-label">Role</label>
              <select className="form-select" value={form.role} onChange={e => set('role', e.target.value)}>
                {ROLES.map(r => <option key={r} style={{ textTransform: 'capitalize' }}>{r}</option>)}
              </select></div>
            <div className="form-group"><label className="form-label">Department</label>
              <select className="form-select" value={form.department} onChange={e => set('department', e.target.value)}>
                <option value="">Select…</option>
                {DEPTS.map(d => <option key={d}>{d}</option>)}
              </select></div>
          </div>
          <div className="form-group"><label className="form-label">Initial Password</label>
            <input className="form-input" value={form.password} onChange={e => set('password', e.target.value)} /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(form)}>Add User</button>
        </div>
      </div>
    </div>
  );
}

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const { addToast } = useToast();

  const load = () => axios.get(`${API}/users`).then(r => setUsers(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSave = async (data) => {
    try { await axios.post(`${API}/users`, data); addToast('User added successfully', 'success'); load(); setModal(false); }
    catch (e) { addToast(e.response?.data?.error || 'Failed to add user', 'error'); }
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  const byDept = {};
  users.forEach(u => { if (!byDept[u.department]) byDept[u.department] = []; byDept[u.department].push(u); });

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div className="page-title">Users & Access</div>
          <div className="page-subtitle">{users.length} users · {Object.keys(byDept).length} departments</div>
        </div>
        <button className="btn btn-primary" id="add-user-btn" onClick={() => setModal(true)}>
          <UserPlus size={16} /> Add User
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Users', value: users.length, color: '#6366f1' },
          { label: 'Admins', value: users.filter(u => u.role === 'admin').length, color: '#ec4899' },
          { label: 'Managers', value: users.filter(u => u.role === 'manager').length, color: '#f59e0b' },
          { label: 'Analysts', value: users.filter(u => u.role === 'analyst').length, color: '#10b981' },
        ].map((s, i) => (
          <div key={i} className="stat-card" style={{ '--card-accent': s.color }}>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
        {Object.entries(byDept).map(([dept, deptUsers]) => (
          <div key={dept} className="card">
            <div className="card-header">
              <div>
                <div className="card-title">{dept}</div>
                <div className="card-subtitle">{deptUsers.length} members</div>
              </div>
            </div>
            <div>
              {deptUsers.map(u => (
                <div key={u.id} className="user-card">
                  <div className="user-avatar-lg">{u.avatar}</div>
                  <div className="user-info">
                    <div className="user-name">{u.name}</div>
                    <div className="user-email">{u.email}</div>
                  </div>
                  <span className={`badge ${u.role}`}>{u.role}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {modal && <AddUserModal onClose={() => setModal(false)} onSave={handleSave} />}
    </div>
  );
}
