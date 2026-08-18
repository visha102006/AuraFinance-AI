import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import { ShieldAlert, Users, DollarSign, MessageSquare, Trash2, CheckCircle2, RefreshCw } from 'lucide-react';

export const AdminPage = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, feedbackRes] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest('/admin/users'),
        apiRequest('/admin/feedback')
      ]);

      if (statsRes.success) setStats(statsRes.stats);
      if (usersRes.success) setUsers(usersRes.users);
      if (feedbackRes.success) setFeedback(feedbackRes.feedback);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleToggle = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      await apiRequest(`/admin/users/${userId}/role`, 'PUT', { role: newRole });
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Error updating role.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user and all their records?')) return;
    try {
      await apiRequest(`/admin/users/${userId}`, 'DELETE');
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Error deleting user.');
    }
  };

  const handleFeedbackStatus = async (feedbackId, newStatus) => {
    try {
      await apiRequest(`/admin/feedback/${feedbackId}/status`, 'PUT', { status: newStatus });
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Error updating status.');
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <ShieldAlert size={36} color="var(--accent-rose)" className="gradient-text" />
        <p style={{ marginTop: '12px', fontWeight: '700' }}>Loading Admin Control Panel...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '4px' }}>Administrator Control Panel</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>System health, user role management, system logs, and feedback</p>
        </div>

        <button onClick={fetchAdminData} className="btn btn-secondary btn-sm">
          <RefreshCw size={16} /> Refresh Metrics
        </button>
      </div>

      {/* Admin Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Users</div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--accent-primary)', marginTop: '4px' }}>
            {stats?.total_users || 0}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>System Incomes Volume</div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--accent-emerald)', marginTop: '4px' }}>
            ${stats?.total_incomes?.toLocaleString()}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>System Expenses Volume</div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--accent-rose)', marginTop: '4px' }}>
            ${stats?.total_expenses?.toLocaleString()}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Pending Feedback</div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--accent-amber)', marginTop: '4px' }}>
            {stats?.pending_feedback || 0}
          </div>
        </div>
      </div>

      {/* User Management Section */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Users size={20} color="var(--accent-primary)" /> User Account Management
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px' }}>User</th>
                <th style={{ padding: '12px 16px' }}>Email</th>
                <th style={{ padding: '12px 16px' }}>Role</th>
                <th style={{ padding: '12px 16px' }}>Registered Date</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '14px 16px', fontWeight: '700' }}>{u.name}</td>
                  <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span className={`badge ${u.role === 'admin' ? 'badge-warning' : 'badge-income'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>{u.created_at?.split(' ')[0] || 'N/A'}</td>
                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <button onClick={() => handleRoleToggle(u.id, u.role)} className="btn btn-secondary btn-sm" title="Toggle role">
                        Switch Role
                      </button>
                      <button onClick={() => handleDeleteUser(u.id)} className="btn btn-danger btn-sm" title="Delete account">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Feedback Manager Section */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MessageSquare size={20} color="var(--accent-amber)" /> User Feedback & Ratings
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {feedback.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No user feedback submissions yet.</p>
          ) : (
            feedback.map((f) => (
              <div key={f.id} style={{ padding: '16px', borderRadius: '12px', background: 'var(--bg-glass)', border: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontWeight: '700', fontSize: '1rem' }}>{f.subject}</span>
                    <span style={{ color: '#f59e0b', fontSize: '0.85rem' }}>{'★'.repeat(f.rating)}</span>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>{f.message}</p>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    From: {f.user_name || 'Anonymous User'} ({f.user_email || 'N/A'}) • {f.created_at}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <select
                    className="form-select"
                    style={{ fontSize: '0.8rem', padding: '6px 10px' }}
                    value={f.status}
                    onChange={(e) => handleFeedbackStatus(f.id, e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
