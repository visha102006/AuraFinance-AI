import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, TrendingUp, TrendingDown, PieChart, Sparkles, FileText, User, ShieldAlert, ArrowLeftRight } from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { path: '/dashboard/incomes', label: 'Incomes', icon: TrendingUp },
    { path: '/dashboard/expenses', label: 'Expenses', icon: TrendingDown },
    { path: '/dashboard/budgets', label: 'Budget Planner', icon: ArrowLeftRight },
    { path: '/dashboard/ai-analysis', label: 'AI Spending Analysis', icon: Sparkles, highlight: true },
    { path: '/dashboard/reports', label: 'Reports & Analytics', icon: PieChart },
    { path: '/dashboard/profile', label: 'My Profile', icon: User },
  ];

  if (user && user.role === 'admin') {
    navItems.push({ path: '/dashboard/admin', label: 'Admin Control', icon: ShieldAlert });
  }

  return (
    <aside className="glass-card-static" style={{
      width: '260px',
      minWidth: '260px',
      minHeight: 'calc(100vh - 70px)',
      padding: '24px 16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      borderRadius: '0 16px 16px 0',
      borderLeft: 'none',
      borderTop: 'none',
      borderBottom: 'none'
    }}>
      <div style={{ padding: '0 12px 12px 12px', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
        Main Menu
      </div>

      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: '12px',
              textDecoration: 'none',
              fontWeight: isActive ? '700' : '500',
              fontSize: '0.92rem',
              color: isActive ? '#ffffff' : 'var(--text-secondary)',
              background: isActive 
                ? (item.highlight ? 'linear-gradient(135deg, #a855f7, #ec4899)' : 'var(--accent-gradient)')
                : 'transparent',
              boxShadow: isActive ? 'var(--glow-shadow)' : 'none',
              transition: 'all 0.2s ease',
            })}
          >
            <Icon size={18} color={item.highlight ? '#ec4899' : 'currentColor'} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </aside>
  );
};
