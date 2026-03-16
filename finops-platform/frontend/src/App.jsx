import './index.css';
import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import Departments from './pages/Departments';
import Projects from './pages/Projects';
import Expenses from './pages/Expenses';
import Alerts from './pages/Alerts';
import ApprovalRules from './pages/ApprovalRules';
import Users from './pages/Users';
import Reports from './pages/Reports';
import Sidebar from './Sidebar';
import { Bell, Search } from 'lucide-react';

const PAGE_META = {
  dashboard: { title: 'Dashboard', subtitle: 'Real-time financial overview' },
  departments: { title: 'Departments', subtitle: 'Manage department budgets and teams' },
  projects: { title: 'Projects', subtitle: 'Track project spending and timelines' },
  expenses: { title: 'Expenses', subtitle: 'Submit and manage expense claims' },
  alerts: { title: 'Budget Alerts', subtitle: 'Monitor budget thresholds and policy violations' },
  rules: { title: 'Approval Rules', subtitle: 'Configure automated approval workflows' },
  users: { title: 'Users & Access', subtitle: 'Manage team members and permissions' },
  reports: { title: 'Reports & Analytics', subtitle: 'In-depth financial analysis and trends' },
};

const PAGE_COMPONENTS = {
  dashboard: Dashboard,
  departments: Departments,
  projects: Projects,
  expenses: Expenses,
  alerts: Alerts,
  rules: ApprovalRules,
  users: Users,
  reports: Reports,
};

function AppShell() {
  const { user, loading } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '40px', marginBottom: '16px' }}>💰</div>
        <div className="spinner" style={{ margin: '0 auto' }} />
        <div style={{ marginTop: '16px', color: 'var(--text-muted)', fontSize: '14px' }}>Loading FinOps Platform…</div>
      </div>
    </div>
  );

  if (!user) return <LoginPage />;

  const meta = PAGE_META[activePage] || PAGE_META.dashboard;
  const PageComponent = PAGE_COMPONENTS[activePage] || Dashboard;

  return (
    <div className="app-layout">
      <Sidebar active={activePage} onChange={setActivePage} />
      <div className="main-content">
        <header className="header">
          <div style={{ flex: 1 }}>
            <div className="header-title">{meta.title}</div>
            <div className="header-subtitle">{meta.subtitle}</div>
          </div>
          <div className="header-actions">
            <div className="header-search">
              <Search size={14} className="header-search-icon" />
              <input placeholder="Quick search…" />
            </div>
            <div className="header-bell" onClick={() => setActivePage('alerts')}>
              <Bell size={18} />
              <div className="bell-dot" />
            </div>
            <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, var(--accent), var(--accent-secondary))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
              {user.avatar || user.name?.[0]}
            </div>
          </div>
        </header>
        <PageComponent />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppShell />
      </ToastProvider>
    </AuthProvider>
  );
}
