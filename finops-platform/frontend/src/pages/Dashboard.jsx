import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, AlertTriangle, Clock, BarChart2 } from 'lucide-react';

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="custom-tooltip-item">
          <div className="custom-tooltip-dot" style={{ background: p.color }} />
          <span style={{ color: 'var(--text-secondary)' }}>{p.name}: </span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

const DEPT_COLORS = { Engineering: '#6366f1', Marketing: '#ec4899', Sales: '#f59e0b', Finance: '#10b981', Operations: '#3b82f6', HR: '#8b5cf6' };

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/dashboard/stats`).then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader"><div className="spinner" /></div>;
  if (!stats) return null;

  const utilColor = stats.budgetUtilization > 85 ? 'var(--accent-danger)' : stats.budgetUtilization > 70 ? 'var(--accent-warning)' : 'var(--accent-success)';

  const cards = [
    { label: 'Total Budget', value: fmt(stats.totalBudget), icon: <DollarSign size={18} />, color: '#6366f1', bg: 'rgba(99,102,241,0.15)', badge: 'FY 2024', badgeType: 'neutral', accent: '#6366f1' },
    { label: 'Total Spent', value: fmt(stats.totalSpent), icon: <TrendingUp size={18} />, color: '#ec4899', bg: 'rgba(236,72,153,0.15)', badge: `${stats.budgetUtilization}% used`, badgeType: stats.budgetUtilization > 85 ? 'down' : 'up', accent: '#ec4899' },
    { label: 'Savings Identified', value: fmt(stats.savingsIdentified), icon: <TrendingDown size={18} />, color: '#10b981', bg: 'rgba(16,185,129,0.15)', badge: 'Remaining', badgeType: 'up', accent: '#10b981' },
    { label: 'Pending Approvals', value: stats.pendingApprovals, icon: <Clock size={18} />, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', badge: 'Waiting', badgeType: 'neutral', accent: '#f59e0b' },
    { label: 'Active Alerts', value: stats.activeAlerts, icon: <AlertTriangle size={18} />, color: '#ef4444', bg: 'rgba(239,68,68,0.15)', badge: stats.activeAlerts > 0 ? 'Needs attention' : 'All clear', badgeType: stats.activeAlerts > 0 ? 'down' : 'up', accent: '#ef4444' },
    { label: 'Budget Utilization', value: `${stats.budgetUtilization}%`, icon: <BarChart2 size={18} />, color: utilColor, bg: `rgba(99,102,241,0.15)`, badge: stats.topSpendingDept, badgeType: 'neutral', accent: utilColor },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title">Financial Overview</div>
        <div className="page-subtitle">Real-time spending visibility across all departments · FY 2024</div>
      </div>

      <div className="stats-grid">
        {cards.map((c, i) => (
          <div key={i} className="stat-card" style={{ '--card-accent': c.accent }}>
            <div className="stat-card-header">
              <div className="stat-card-icon" style={{ background: c.bg, color: c.color }}>{c.icon}</div>
              <div className={`stat-card-badge ${c.badgeType}`}>{c.badge}</div>
            </div>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: '16px' }}>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Monthly Spend Trend</div>
              <div className="card-subtitle">Department-wise spending by month</div>
            </div>
          </div>
          <div className="card-body" style={{ padding: '8px 12px 20px' }}>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={stats.monthlySpend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  {Object.entries(DEPT_COLORS).map(([name, color]) => (
                    <linearGradient key={name} id={`g${name}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v/1000}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} />
                {Object.entries(DEPT_COLORS).map(([name, color]) => (
                  <Area key={name} type="monotone" dataKey={name} stroke={color} strokeWidth={2}
                    fill={`url(#g${name})`} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Spending by Category</div>
              <div className="card-subtitle">Approved expense breakdown</div>
            </div>
          </div>
          <div className="card-body" style={{ padding: '8px 12px 20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <ResponsiveContainer width="50%" height={260}>
              <PieChart>
                <Pie data={stats.categoryBreakdown} cx="50%" cy="50%" innerRadius={60} outerRadius={100}
                  dataKey="value" strokeWidth={2} stroke="var(--bg-card)">
                  {stats.categoryBreakdown.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={v => [fmt(v), 'Amount']} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-strong)', borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {stats.categoryBreakdown.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '3px', background: item.color, flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: '12px', color: 'var(--text-secondary)' }}>{item.name}</div>
                  <div style={{ fontSize: '12px', fontWeight: 600 }}>{fmt(item.value)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Department Budget vs. Spend</div>
            <div className="card-subtitle">Side-by-side comparison across all departments</div>
          </div>
        </div>
        <div className="card-body" style={{ padding: '8px 12px 20px' }}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.monthlySpend.slice(-3).map(m => ({
              month: m.month,
              ...Object.fromEntries(Object.keys(DEPT_COLORS).map(k => [k, m[k]]))
            }))} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal vertical={false} />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v/1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} />
              {Object.entries(DEPT_COLORS).map(([name, color]) => (
                <Bar key={name} dataKey={name} fill={color} radius={[4, 4, 0, 0]} maxBarSize={28} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
