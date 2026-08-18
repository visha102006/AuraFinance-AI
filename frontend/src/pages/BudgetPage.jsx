import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import { Modal } from '../components/Modal';
import { Target, AlertTriangle, CheckCircle, Plus, Edit2, Trash2, ShieldAlert } from 'lucide-react';

export const BudgetPage = () => {
  const [budgetsData, setBudgetsData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    category_id: '',
    monthly_limit: ''
  });

  useEffect(() => {
    fetchCategories();
    fetchBudgets();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await apiRequest('/categories');
      if (res.success) {
        setCategories(res.categories.filter(c => c.type === 'expense'));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/budgets');
      if (res.success) {
        setBudgetsData(res);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (catId = '', currentLimit = '') => {
    setFormData({
      category_id: catId,
      monthly_limit: currentLimit
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/budgets', 'POST', formData);
      setModalOpen(false);
      fetchBudgets();
    } catch (err) {
      alert(err.message || 'Error saving budget.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget limit?')) return;
    try {
      await apiRequest(`/budgets/${id}`, 'DELETE');
      fetchBudgets();
    } catch (err) {
      alert(err.message || 'Error deleting budget.');
    }
  };

  const summary = budgetsData?.summary || { total_budget: 0, total_spent: 0, percentage_used: 0, remaining_budget: 0 };
  const budgets = budgetsData?.budgets || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '4px' }}>Monthly Budget Planner</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Set spending caps and get real-time alerts when approaching limits</p>
        </div>

        <button onClick={() => handleOpenModal()} className="btn btn-primary">
          <Plus size={18} /> Set Category Budget
        </button>
      </div>

      {/* Overall Budget Summary Card */}
      <div className="glass-card" style={{ padding: '28px', borderLeft: '4px solid var(--accent-amber)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Current Month Total Cap</div>
            <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '4px' }}>
              ${summary.total_spent.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span style={{ fontSize: '1.2rem', color: 'var(--text-muted)', fontWeight: '600' }}>/ ${summary.total_budget.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span className={`badge ${summary.status === 'exceeded' ? 'badge-expense' : (summary.status === 'warning' ? 'badge-warning' : 'badge-income')}`} style={{ fontSize: '0.9rem', padding: '6px 14px' }}>
              {summary.status === 'exceeded' ? '🚨 Budget Exceeded' : (summary.status === 'warning' ? '⚠️ Near Threshold' : '✅ Within Budget')}
            </span>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
              ${summary.remaining_budget.toLocaleString(undefined, { minimumFractionDigits: 2 })} Remaining
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ height: '14px', width: '100%', background: 'rgba(255,255,255,0.08)', borderRadius: '10px', overflow: 'hidden', position: 'relative' }}>
          <div style={{
            height: '100%',
            width: `${Math.min(100, summary.percentage_used)}%`,
            background: summary.percentage_used >= 100 ? 'var(--accent-rose)' : (summary.percentage_used >= 75 ? 'var(--accent-amber)' : 'var(--accent-emerald)'),
            borderRadius: '10px',
            transition: 'width 0.5s ease'
          }} />
        </div>
      </div>

      {/* Category Budgets Grid */}
      <div>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '16px' }}>Category-wise Budget Limits</h3>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading budget planner data...</div>
        ) : budgets.length === 0 ? (
          <div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No category budget caps configured. Click <strong>"Set Category Budget"</strong> to set your first limit.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {budgets.map((b) => (
              <div key={b.id} className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: b.category_color || 'var(--accent-primary)' }} />
                    <span style={{ fontWeight: '700', fontSize: '1.05rem' }}>{b.category_name || 'General Category'}</span>
                  </div>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={() => handleOpenModal(b.category_id, b.monthly_limit)} className="btn btn-secondary btn-sm" title="Edit limit">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => handleDelete(b.id)} className="btn btn-danger btn-sm" title="Delete budget">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Spent: <strong style={{ color: b.status === 'exceeded' ? 'var(--accent-rose)' : 'var(--text-primary)' }}>${b.spent.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>
                    Cap: ${b.monthly_limit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                {/* Progress bar */}
                <div style={{ height: '8px', width: '100%', background: 'rgba(255,255,255,0.08)', borderRadius: '6px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${Math.min(100, b.percentage)}%`,
                    background: b.status === 'exceeded' ? 'var(--accent-rose)' : (b.status === 'warning' ? 'var(--accent-amber)' : 'var(--accent-emerald)'),
                    transition: 'width 0.4s ease'
                  }} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                  <span style={{ fontWeight: '700', color: b.status === 'exceeded' ? 'var(--accent-rose)' : (b.status === 'warning' ? 'var(--accent-amber)' : 'var(--accent-emerald)') }}>
                    {b.percentage}% Used
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {b.remaining > 0 ? `$${b.remaining.toLocaleString(undefined, { minimumFractionDigits: 2 })} left` : 'Exceeded limit!'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Set Budget Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Set Category Budget Limit">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Category *</label>
            <select
              className="form-select"
              value={formData.category_id}
              onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
              required
            >
              <option value="">Select Expense Category...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Monthly Budget Limit ($) *</label>
            <input
              type="number"
              step="0.01"
              className="form-input"
              placeholder="e.g. 500.00"
              value={formData.monthly_limit}
              onChange={(e) => setFormData({ ...formData, monthly_limit: e.target.value })}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
            Save Budget Limit
          </button>
        </form>
      </Modal>
    </div>
  );
};
