import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import { Modal } from '../components/Modal';
import { TrendingUp, Plus, Search, Edit2, Trash2, Calendar, Tag, FileText } from 'lucide-react';

export const IncomesPage = () => {
  const [incomes, setIncomes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category_id: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    fetchCategories();
    fetchIncomes();
  }, [search, selectedCategory]);

  const fetchCategories = async () => {
    try {
      const res = await apiRequest('/categories');
      if (res.success) {
        setCategories(res.categories.filter(c => c.type === 'income'));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchIncomes = async () => {
    setLoading(true);
    try {
      let query = `/incomes?search=${encodeURIComponent(search)}`;
      if (selectedCategory) query += `&category_id=${selectedCategory}`;
      const res = await apiRequest(query);
      if (res.success) {
        setIncomes(res.incomes);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (income = null) => {
    if (income) {
      setEditId(income.id);
      setFormData({
        title: income.title,
        amount: income.amount,
        category_id: income.category_id || '',
        date: income.date,
        notes: income.notes || ''
      });
    } else {
      setEditId(null);
      setFormData({
        title: '',
        amount: '',
        category_id: categories.length > 0 ? categories[0].id : '',
        date: new Date().toISOString().split('T')[0],
        notes: ''
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await apiRequest(`/incomes/${editId}`, 'PUT', formData);
      } else {
        await apiRequest('/incomes', 'POST', formData);
      }
      setModalOpen(false);
      fetchIncomes();
    } catch (err) {
      alert(err.message || 'Error saving income.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this income entry?')) return;
    try {
      await apiRequest(`/incomes/${id}`, 'DELETE');
      fetchIncomes();
    } catch (err) {
      alert(err.message || 'Error deleting entry.');
    }
  };

  const totalFilteredIncome = incomes.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '4px' }}>Income Management</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Record payday, freelance, and investment revenues</p>
        </div>

        <button onClick={() => handleOpenModal()} className="btn btn-primary">
          <Plus size={18} /> Add New Income
        </button>
      </div>

      {/* Filter Bar */}
      <div className="glass-card" style={{ padding: '16px 20px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search income title or notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '38px' }}
          />
          <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
        </div>

        <select
          className="form-select"
          style={{ width: '200px' }}
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <div style={{ marginLeft: 'auto', fontWeight: '700', fontSize: '1rem', color: 'var(--accent-emerald)' }}>
          Filtered Total: ${totalFilteredIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </div>
      </div>

      {/* Income Entries Table */}
      <div className="glass-card" style={{ overflowX: 'auto', padding: 0 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.92rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '16px 20px' }}>Date</th>
              <th style={{ padding: '16px 20px' }}>Title & Description</th>
              <th style={{ padding: '16px 20px' }}>Category</th>
              <th style={{ padding: '16px 20px' }}>Amount</th>
              <th style={{ padding: '16px 20px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading income data...</td>
              </tr>
            ) : incomes.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No income entries found matching filters.</td>
              </tr>
            ) : (
              incomes.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--glass-border)', transition: 'background 0.2s ease' }}>
                  <td style={{ padding: '16px 20px', fontWeight: '600', color: 'var(--text-secondary)' }}>{item.date}</td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{item.title}</div>
                    {item.notes && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.notes}</div>}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span className="badge badge-income">
                      {item.category_name || 'Income'}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px', fontWeight: '800', color: 'var(--accent-emerald)', fontSize: '1.05rem' }}>
                    +${item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <button onClick={() => handleOpenModal(item)} className="btn btn-secondary btn-sm" title="Edit">
                        <Edit2 size={15} />
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="btn btn-danger btn-sm" title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Income Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Income Entry' : 'Add New Income'}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Income Title *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Monthly Salary, Freelance Gig"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label>Amount ($) *</label>
              <input
                type="number"
                step="0.01"
                className="form-input"
                placeholder="2500.00"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Date *</label>
              <input
                type="date"
                className="form-input"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              className="form-select"
              value={formData.category_id}
              onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Notes / Description</label>
            <textarea
              rows={3}
              className="form-textarea"
              placeholder="Optional payment reference or notes..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
            {editId ? 'Save Changes' : 'Add Income Entry'}
          </button>
        </form>
      </Modal>
    </div>
  );
};
