import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line
} from 'recharts';
import { Download, TrendingUp, TrendingDown, Minus } from 'lucide-react';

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

export default function Reports() {
  const [comparison, setComparison] = useState([]);
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/reports/department-comparison`),
      axios.get(`${API}/reports/spending-trend`),
    ]).then(([c, t]) => { setComparison(c.data); setTrend(t.data); }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  const totalBudget = comparison.reduce((s, d) => s + d.budget, 0);
  const totalSpent = comparison.reduce((s, d) => s + d.spent, 0);
  const avgUtilization = comparison.length ? (comparison.reduce((s, d) => s + d.utilization, 0) / comparison.length).toFixed(1) : 0;
  const overBudget = comparison.filter(d => d.utilization >= 100).length;

  const radarData = comparison.map(d => ({
    dept: d.name.slice(0, 4),
    Utilization: d.utilization,
    Efficiency: 100 - d.utilization,
  }));

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div className="page-title">Reports & Analytics</div>
          <div className="page-subtitle">Comprehensive financial performance insights</div>
        </div>
        <button className="btn btn-secondary" title="Export (demo)">
          <Download size={15} /> Export PDF
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '24px' }}>
        {[
          { label: 'Total Budget', value: fmt(totalBudget), sub: 'FY 2024 Approved', icon: <TrendingUp size={16} />, color: '#6366f1', accent: '#6366f1' },
          { label: 'Total Spent', value: fmt(totalSpent), sub: `${((totalSpent/totalBudget)*100).toFixed(1)}% of budget`, icon: <TrendingDown size={16} />, color: '#ec4899', accent: '#ec4899' },
          { label: 'Avg Utilization', value: `${avgUtilization}%`, sub: 'Across departments', icon: <Minus size={16} />, color: '#f59e0b', accent: '#f59e0b' },
          { label: 'Over Budget Depts', value: overBudget, sub: 'Requires action', icon: <TrendingUp size={16} />, color: '#ef4444', accent: '#ef4444' },
        ].map((c, i) => (
          <div key={i} className="stat-card" style={{ '--card-accent': c.accent }}>
            <div className="stat-card-header">
              <div className="stat-card-icon" style={{ background: `${c.color}22`, color: c.color }}>{c.icon}</div>
            </div>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card-header">
          <div>
            <div className="card-title">Budget vs. Actual Spending</div>
            <div className="card-subtitle">Full comparison across all departments</div>
          </div>
        </div>
        <div className="card-body" style={{ padding: '8px 12px 20px' }}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={comparison} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v/1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} />
              <Bar dataKey="budget" name="Budget" fill="#6366f1" radius={[4, 4, 0, 0]} opacity={0.7} maxBarSize={40} />
              <Bar dataKey="spent" name="Spent" fill="#ec4899" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '16px' }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Spending Trend (Line)</div>
          </div>
          <div className="card-body" style={{ padding: '8px 12px 20px' }}>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v/1000}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} />
                {Object.keys(trend[0] || {}).filter(k => k !== 'month').map((dept, i) => {
                  const colors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];
                  return <Line key={dept} type="monotone" dataKey={dept} stroke={colors[i % colors.length]} strokeWidth={2} dot={false} />;
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Utilization Radar</div>
          </div>
          <div className="card-body" style={{ padding: '8px 12px 20px' }}>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="dept" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                <Radar name="Utilization" dataKey="Utilization" stroke="#ec4899" fill="#ec4899" fillOpacity={0.2} />
                <Radar name="Efficiency" dataKey="Efficiency" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-strong)', borderRadius: '8px', fontSize: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Department Breakdown Table</div>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Annual Budget</th>
                <th>Total Spent</th>
                <th>Remaining</th>
                <th>Utilization</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(d => (
                <tr key={d.name}>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '3px', background: d.color }} />
                    <span style={{ fontWeight: 600 }}>{d.name}</span>
                  </div></td>
                  <td>{fmt(d.budget)}</td>
                  <td>{fmt(d.spent)}</td>
                  <td style={{ color: d.remaining > 0 ? 'var(--accent-success)' : 'var(--accent-danger)' }}>{fmt(d.remaining)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', minWidth: '80px' }}>
                        <div style={{ height: '100%', borderRadius: '4px', width: `${Math.min(100, d.utilization)}%`, background: d.utilization >= 90 ? 'var(--accent-danger)' : d.utilization >= 75 ? 'var(--accent-warning)' : 'var(--accent-success)' }} />
                      </div>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: d.utilization >= 90 ? 'var(--accent-danger)' : d.utilization >= 75 ? 'var(--accent-warning)' : 'var(--accent-success)', minWidth: '36px' }}>{d.utilization}%</span>
                    </div>
                  </td>
                  <td><span className={`badge ${d.utilization >= 90 ? 'critical' : d.utilization >= 75 ? 'warning' : 'approved'}`}>
                    {d.utilization >= 90 ? 'Critical' : d.utilization >= 75 ? 'At Risk' : 'Healthy'}
                  </span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
