import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Plus, Search, Check, X, Trash2, FileText, Filter } from 'lucide-react';

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const DEPTS = ['Engineering', 'Marketing', 'Sales', 'Finance', 'Operations', 'HR'];
const CATEGORIES = ['Cloud Services', 'Software', 'Hardware', 'Advertising', 'Travel', 'Training', 'Equipment', 'Professional Services', 'Printing', 'Other'];

function ExpenseModal({ onClose, onSave }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ title: '', amount: '', department: user?.department || '', category: '', project: '', vendor: '', description: '' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">Submit Expense</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group"><label className="form-label">Expense Title</label>
            <input className="form-input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. AWS EC2 Instances" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group"><label className="form-label">Amount ($)</label>
              <input className="form-input" type="number" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0.00" /></div>
            <div className="form-group"><label className="form-label">Vendor</label>
              <input className="form-input" value={form.vendor} onChange={e => set('vendor', e.target.value)} placeholder="Vendor name" /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group"><label className="form-label">Department</label>
              <select className="form-select" value={form.department} onChange={e => set('department', e.target.value)}>
                <option value="">Select…</option>{DEPTS.map(d => <option key={d}>{d}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="">Select…</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
          </div>
          <div className="form-group"><label className="form-label">Project (optional)</label>
            <input className="form-input" value={form.project} onChange={e => set('project', e.target.value)} placeholder="Project name" /></div>
          <div className="form-group"><label className="form-label">Description</label>
            <textarea className="form-input" rows={2} value={form.description} onChange={e => set('description', e.target.value)}
              style={{ resize: 'vertical' }} placeholder="Brief description" /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave({ ...form, amount: Number(form.amount) })}>Submit for Approval</button>
        </div>
      </div>
    </div>
  );
}

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [filters, setFilters] = useState({ department: '', status: '', category: '', search: '' });
  const { addToast } = useToast();
  const { user } = useAuth();

  const load = () => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    axios.get(`${API}/expenses`, { params }).then(r => setExpenses(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filters]);

  const handleSave = async (data) => {
    try { await axios.post(`${API}/expenses`, data); addToast('Expense submitted for approval', 'success'); load(); setModal(false); }
    catch { addToast('Failed to submit expense', 'error'); }
  };

  const handleApprove = async (id) => {
    try { await axios.put(`${API}/expenses/${id}`, { status: 'approved' }); addToast('Expense approved', 'success'); load(); }
    catch { addToast('Failed to approve', 'error'); }
  };

  const handleReject = async (id) => {
    try { await axios.put(`${API}/expenses/${id}`, { status: 'rejected' }); addToast('Expense rejected', 'info'); load(); }
    catch { addToast('Failed to reject', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return;
    try { await axios.delete(`${API}/expenses/${id}`); addToast('Expense deleted', 'success'); load(); }
    catch { addToast('Failed to delete', 'error'); }
  };

  const setFilter = (k, v) => setFilters(p => ({ ...p, [k]: v }));
  const totalAmt = expenses.reduce((s, e) => s + e.amount, 0);
  const pendingAmt = expenses.filter(e => e.status === 'pending').reduce((s, e) => s + e.amount, 0);

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div className="page-title">Expenses</div>
          <div className="page-subtitle">{expenses.length} records · {fmt(totalAmt)} total · {fmt(pendingAmt)} pending</div>
        </div>
        <button className="btn btn-primary" id="submit-expense-btn" onClick={() => setModal(true)}>
          <Plus size={16} /> Submit Expense
        </button>
      </div>

      <div className="filters-row">
        <div className="search-input-row" style={{ maxWidth: '280px' }}>
          <Search size={14} color="var(--text-muted)" />
          <input placeholder="Search expenses or vendor…" value={filters.search} onChange={e => setFilter('search', e.target.value)} />
        </div>
        <select className="filter-select" value={filters.department} onChange={e => setFilter('department', e.target.value)}>
          <option value="">All Departments</option>{DEPTS.map(d => <option key={d}>{d}</option>)}
        </select>
        <select className="filter-select" value={filters.status} onChange={e => setFilter('status', e.target.value)}>
          <option value="">All Statuses</option>
          {['pending', 'approved', 'rejected'].map(s => <option key={s} style={{ textTransform: 'capitalize' }}>{s}</option>)}
        </select>
        <select className="filter-select" value={filters.category} onChange={e => setFilter('category', e.target.value)}>
          <option value="">All Categories</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        {Object.values(filters).some(v => v) && (
          <button className="btn btn-secondary btn-sm" onClick={() => setFilters({ department: '', status: '', category: '', search: '' })}>
            <X size={13} /> Clear
          </button>
        )}
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Expense</th>
                <th>Amount</th>
                <th>Department</th>
                <th>Category</th>
                <th>Date</th>
                <th>Submitted By</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '40px' }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : expenses.length === 0 ? (
                <tr><td colSpan={8}><div className="empty-state"><div className="empty-icon">📋</div><div className="empty-title">No expenses found</div><div className="empty-desc">Try clearing filters or submit a new expense</div></div></td></tr>
              ) : expenses.map(e => (
                <tr key={e.id}>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: '13px' }}>{e.title}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{e.vendor}{e.project ? ` · ${e.project}` : ''}</div>
                  </td>
                  <td><span style={{ fontWeight: 700, fontSize: '14px' }}>{fmt(e.amount)}</span></td>
                  <td><span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{e.department}</span></td>
                  <td><span style={{ fontSize: '12px', background: 'rgba(99,102,241,0.1)', color: 'var(--accent-light)', padding: '2px 8px', borderRadius: '12px' }}>{e.category}</span></td>
                  <td><span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{e.date}</span></td>
                  <td><span style={{ fontSize: '12px' }}>{e.submittedBy}</span></td>
                  <td><span className={`badge ${e.status}`}><span className="badge-dot" style={{ background: 'currentColor' }} />{e.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {e.status === 'pending' && (user?.role === 'admin' || (user?.role === 'manager' && user?.department === e.department)) && (
                        <>
                          <button className="btn btn-success btn-icon btn-sm" title="Approve" onClick={() => handleApprove(e.id)}><Check size={13} /></button>
                          <button className="btn btn-danger btn-icon btn-sm" title="Reject" onClick={() => handleReject(e.id)}><X size={13} /></button>
                        </>
                      )}
                      {user?.role === 'admin' && (
                        <button className="btn btn-secondary btn-icon btn-sm" title="Delete" onClick={() => handleDelete(e.id)}><Trash2 size={13} /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && <ExpenseModal onClose={() => setModal(false)} onSave={handleSave} />}
    </div>
  );
}
