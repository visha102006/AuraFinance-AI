import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import { Modal } from '../components/Modal';
import { TrendingDown, Plus, Search, Edit2, Trash2, Calendar, Tag, Paperclip, ExternalLink, Image as ImageIcon } from 'lucide-react';

export const ExpensesPage = () => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Receipt Preview Modal
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [previewReceiptUrl, setPreviewReceiptUrl] = useState('');

  // Add/Edit Expense Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category_id: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const [receiptFile, setReceiptFile] = useState(null);

  useEffect(() => {
    fetchCategories();
    fetchExpenses();
  }, [search, selectedCategory]);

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

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      let query = `/expenses?search=${encodeURIComponent(search)}`;
      if (selectedCategory) query += `&category_id=${selectedCategory}`;
      const res = await apiRequest(query);
      if (res.success) {
        setExpenses(res.expenses);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (expense = null) => {
    setReceiptFile(null);
    if (expense) {
      setEditId(expense.id);
      setFormData({
        title: expense.title,
        amount: expense.amount,
        category_id: expense.category_id || '',
        date: expense.date,
        notes: expense.notes || ''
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
      const formPayload = new FormData();
      formPayload.append('title', formData.title);
      formPayload.append('amount', formData.amount);
      formPayload.append('category_id', formData.category_id);
      formPayload.append('date', formData.date);
      formPayload.append('notes', formData.notes);
      if (receiptFile) {
        formPayload.append('receipt', receiptFile);
      }

      if (editId) {
        await apiRequest(`/expenses/${editId}`, 'PUT', formPayload, true);
      } else {
        await apiRequest('/expenses', 'POST', formPayload, true);
      }
      setModalOpen(false);
      fetchExpenses();
    } catch (err) {
      alert(err.message || 'Error saving expense.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense entry?')) return;
    try {
      await apiRequest(`/expenses/${id}`, 'DELETE');
      fetchExpenses();
    } catch (err) {
      alert(err.message || 'Error deleting entry.');
    }
  };

  const totalFilteredExpense = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '4px' }}>Expense Management</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Track bills, shopping, subscriptions, and upload receipt proof</p>
        </div>

        <button onClick={() => handleOpenModal()} className="btn btn-primary">
          <Plus size={18} /> Add New Expense
        </button>
      </div>

      {/* Filter Bar */}
      <div className="glass-card" style={{ padding: '16px 20px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search expense title or notes..."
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
          <option value="">All Expense Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <div style={{ marginLeft: 'auto', fontWeight: '700', fontSize: '1rem', color: 'var(--accent-rose)' }}>
          Filtered Total: ${totalFilteredExpense.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </div>
      </div>

      {/* Expenses Table */}
      <div className="glass-card" style={{ overflowX: 'auto', padding: 0 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.92rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '16px 20px' }}>Date</th>
              <th style={{ padding: '16px 20px' }}>Title & Description</th>
              <th style={{ padding: '16px 20px' }}>Category</th>
              <th style={{ padding: '16px 20px' }}>Receipt</th>
              <th style={{ padding: '16px 20px' }}>Amount</th>
              <th style={{ padding: '16px 20px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading expenses data...</td>
              </tr>
            ) : expenses.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No expense entries found matching filters.</td>
              </tr>
            ) : (
              expenses.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--glass-border)', transition: 'background 0.2s ease' }}>
                  <td style={{ padding: '16px 20px', fontWeight: '600', color: 'var(--text-secondary)' }}>{item.date}</td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{item.title}</div>
                    {item.notes && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.notes}</div>}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span className="badge badge-expense">
                      {item.category_name || 'Expense'}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    {item.receipt_url ? (
                      <button
                        onClick={() => { setPreviewReceiptUrl(item.receipt_url); setReceiptModalOpen(true); }}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                      >
                        <ImageIcon size={14} color="var(--accent-cyan)" /> View Receipt
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>None</span>
                    )}
                  </td>
                  <td style={{ padding: '16px 20px', fontWeight: '800', color: 'var(--accent-rose)', fontSize: '1.05rem' }}>
                    -${item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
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

      {/* Add / Edit Expense Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Expense Entry' : 'Add New Expense'}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Expense Title *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Grocery Shopping, Electric Bill"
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
                placeholder="45.50"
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
            <label>Upload Receipt (Image / PDF)</label>
            <input
              type="file"
              accept="image/*,application/pdf"
              className="form-input"
              onChange={(e) => setReceiptFile(e.target.files[0])}
            />
          </div>

          <div className="form-group">
            <label>Notes / Description</label>
            <textarea
              rows={3}
              className="form-textarea"
              placeholder="Optional notes or vendor details..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
            {editId ? 'Save Changes' : 'Add Expense Entry'}
          </button>
        </form>
      </Modal>

      {/* Receipt Image Preview Modal */}
      <Modal isOpen={receiptModalOpen} onClose={() => setReceiptModalOpen(false)} title="Receipt Image Preview">
        <div style={{ textAlign: 'center', padding: '10px' }}>
          {previewReceiptUrl ? (
            previewReceiptUrl.endsWith('.pdf') ? (
              <a href={previewReceiptUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Open PDF Receipt File
              </a>
            ) : (
              <img
                src={previewReceiptUrl}
                alt="Receipt Document"
                style={{ maxWidth: '100%', maxHeight: '450px', borderRadius: '12px', objectFit: 'contain', border: '1px solid var(--glass-border)' }}
              />
            )
          ) : (
            <p>No receipt image available.</p>
          )}
        </div>
      </Modal>
    </div>
  );
};
