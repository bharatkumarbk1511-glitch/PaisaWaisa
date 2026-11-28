import { useState, useEffect } from 'react';
import { X, Banknote } from 'lucide-react';
import { useData } from '../store/DataContext';
import { PAYMENT_METHODS } from '../utils/constants';
import { getToday } from '../utils/helpers';

const PAYMENT_OPTIONS = [
  { id: 'Cash', label: 'Cash', icon: '💵' },
  { id: 'UPI', label: 'UPI', icon: '📱' },
  { id: 'Card', label: 'Card', icon: '💳' },
  { id: 'Bank Transfer', label: 'Bank Transfer', icon: '🏦' },
  { id: 'Other', label: 'Other', icon: '🪙' },
];

export default function TransactionModal({ onClose, editTransaction = null, defaultType = 'expense' }) {
  const { state, dispatch } = useData();
  const isEdit = !!editTransaction;

  const [form, setForm] = useState({
    type: editTransaction?.type || defaultType,
    amount: '',
    categoryId: '',
    date: getToday(),
    description: '',
    paymentMethod: 'Cash',
  });

  useEffect(() => {
    if (editTransaction) {
      setForm({
        type: editTransaction.type || 'expense',
        amount: String(editTransaction.amount || ''),
        categoryId: editTransaction.categoryId || '',
        date: editTransaction.date || getToday(),
        description: editTransaction.description || '',
        paymentMethod: editTransaction.paymentMethod || 'Cash',
      });
    }
  }, [editTransaction]);

  const categories = state.categories.filter(c => c.type === form.type);

  // Set default category when type changes
  useEffect(() => {
    if (!form.categoryId || !categories.find(c => c.id === form.categoryId)) {
      if (categories.length > 0) {
        setForm(f => ({ ...f, categoryId: categories[0].id }));
      }
    }
  }, [form.type]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) return alert('Amount must be greater than zero.');
    if (!form.categoryId) return alert('Please select a category.');
    if (!form.date) return alert('Please enter a date.');

    if (isEdit) {
      dispatch({
        type: 'UPDATE_TRANSACTION',
        payload: { id: editTransaction.id, ...form, amount },
      });
    } else {
      dispatch({
        type: 'ADD_TRANSACTION',
        payload: { ...form, amount },
      });
    }
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Transaction' : 'Add Transaction'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Type Toggle */}
            <div className="form-group">
              <label className="form-label">Type</label>
              <div className="toggle-group" style={{ width: '100%' }}>
                <button
                  type="button"
                  className={`toggle-option ${form.type === 'expense' ? 'active' : ''}`}
                  onClick={() => setForm(f => ({ ...f, type: 'expense' }))}
                  style={{ flex: 1 }}
                >
                  Expense
                </button>
                <button
                  type="button"
                  className={`toggle-option ${form.type === 'income' ? 'active' : ''}`}
                  onClick={() => setForm(f => ({ ...f, type: 'income' }))}
                  style={{ flex: 1 }}
                >
                  Income
                </button>
              </div>
            </div>

            {/* Amount */}
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input
                type="number"
                name="amount"
                className="form-input"
                placeholder="Enter amount"
                value={form.amount}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                required
                autoFocus
                style={{ fontSize: '18px', fontWeight: 600 }}
              />
            </div>

            {/* Category */}
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                name="categoryId"
                className="form-select"
                value={form.categoryId}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                type="date"
                name="date"
                className="form-input"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label">Description</label>
              <input
                type="text"
                name="description"
                className="form-input"
                placeholder="What was this for?"
                value={form.description}
                onChange={handleChange}
                maxLength={120}
              />
            </div>

            {/* Payment Method */}
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Payment Method</span>
                <span style={{ fontSize: '11px', color: 'var(--teal-400)', fontWeight: 600 }}>
                  Selected: {form.paymentMethod === 'Cash' ? '💵 Cash' : form.paymentMethod}
                </span>
              </label>

              {/* Visual Quick Select Buttons */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))',
                gap: '8px',
                marginBottom: '10px',
              }}>
                {PAYMENT_OPTIONS.map(opt => {
                  const isSelected = form.paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, paymentMethod: opt.id }))}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        padding: '10px 6px',
                        borderRadius: '10px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        border: isSelected
                          ? '1px solid var(--teal-400)'
                          : '1px solid var(--glass-border)',
                        background: isSelected
                          ? 'rgba(20, 184, 166, 0.18)'
                          : 'var(--bg-input)',
                        color: isSelected ? 'var(--teal-500)' : 'var(--text-muted)',
                        boxShadow: isSelected ? '0 0 10px rgba(20, 184, 166, 0.25)' : 'none',
                      }}
                    >
                      <span style={{ fontSize: '18px' }}>{opt.icon}</span>
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Select Dropdown */}
              <select
                name="paymentMethod"
                className="form-select"
                value={form.paymentMethod}
                onChange={handleChange}
                style={{ fontSize: '13px' }}
              >
                <option value="Cash">💵 Cash</option>
                <option value="UPI">📱 UPI</option>
                <option value="Card">💳 Card</option>
                <option value="Bank Transfer">🏦 Bank Transfer</option>
                <option value="Other">🪙 Other</option>
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEdit ? 'Update' : 'Add'} {form.type === 'income' ? 'Income' : 'Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
