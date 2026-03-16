import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API, useAuth } from './context/AuthContext';
import { LayoutDashboard, Building2, FolderKanban, Receipt, Bell, Shield, Users, BarChart3, LogOut, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, section: 'overview' },
  { id: 'departments', label: 'Departments', icon: Building2, section: 'overview' },
  { id: 'projects', label: 'Projects', icon: FolderKanban, section: 'overview' },
  { id: 'expenses', label: 'Expenses', icon: Receipt, section: 'finance' },
  { id: 'alerts', label: 'Budget Alerts', icon: Bell, section: 'finance', badgeKey: 'alerts' },
  { id: 'rules', label: 'Approval Rules', icon: Shield, section: 'policy', adminOnly: true },
  { id: 'users', label: 'Users & Access', icon: Users, section: 'policy', adminOnly: true },
  { id: 'reports', label: 'Reports', icon: BarChart3, section: 'analytics' },
];

const SECTIONS = {
  overview: 'Overview',
  finance: 'Finance',
  policy: 'Policy',
  analytics: 'Analytics',
};

export default function Sidebar({ active, onChange }) {
  const { user, logout } = useAuth();
  const [badges, setBadges] = useState({ alerts: 0, expenses: 0 });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const load = () => {
      axios.get(`${API}/alerts`).then(r => setBadges(p => ({ ...p, alerts: r.data.filter(a => !a.resolved).length })));
    };
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  const sections = {};
  NAV_ITEMS.forEach(item => {
    if (item.adminOnly && user?.role !== 'admin') return;
    if (!sections[item.section]) sections[item.section] = [];
    sections[item.section].push(item);
  });

  const SidebarContent = () => (
    <>
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">💰</div>
        <div>
          <div className="sidebar-logo-text">FinOps</div>
          <div className="sidebar-logo-sub">Enterprise Platform</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {Object.entries(sections).map(([sectionKey, items]) => (
          <div key={sectionKey}>
            <div className="sidebar-section-label">{SECTIONS[sectionKey]}</div>
            {items.map(item => {
              const Icon = item.icon;
              const badge = item.badgeKey ? badges[item.badgeKey] : 0;
              return (
                <div key={item.id} className={`nav-item ${active === item.id ? 'active' : ''}`}
                  onClick={() => { onChange(item.id); setMobileOpen(false); }}>
                  <Icon className="nav-icon" size={18} />
                  <span>{item.label}</span>
                  {badge > 0 && <span className={`nav-badge ${item.id === 'alerts' ? (badge > 2 ? '' : 'warning') : ''}`}>{badge}</span>}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{user?.avatar || user?.name?.[0] || '?'}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.name}</div>
            <div className="sidebar-user-role">{user?.role} · {user?.department}</div>
          </div>
          <button className="sidebar-logout btn" style={{ padding: '6px' }} onClick={logout} title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        style={{ position: 'fixed', top: '14px', left: '14px', zIndex: 200, display: 'none' }}
        className="btn btn-secondary btn-icon"
        onClick={() => setMobileOpen(o => !o)}
        id="mobile-menu-btn">
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <SidebarContent />
      </aside>
      {mobileOpen && <div onClick={() => setMobileOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }} />}
    </>
  );
}
