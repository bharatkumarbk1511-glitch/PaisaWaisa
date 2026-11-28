import { useState, useMemo } from 'react';
import { Plus, Search, Edit3, Trash2, ArrowUpDown, Download, TrendingUp } from 'lucide-react';
import { useData } from '../store/DataContext';
import { formatCurrency, formatDate } from '../utils/helpers';
import TransactionModal from '../components/TransactionModal';

const ITEMS_PER_PAGE = 10;

export default function TransactionsPage() {
  const { state, dispatch, getCategory } = useData();
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('expense');
  const [editTx, setEditTx] = useState(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterPaymentMethod, setFilterPaymentMethod] = useState('all');
  const [filterMonth, setFilterMonth] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let txs = [...state.transactions];

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      txs = txs.filter(t =>
        t.description?.toLowerCase().includes(q) ||
        getCategory(t.categoryId)?.name?.toLowerCase().includes(q)
      );
    }

    // Type filter
    if (filterType !== 'all') {
      txs = txs.filter(t => t.type === filterType);
    }

    // Category filter
    if (filterCategory !== 'all') {
      txs = txs.filter(t => t.categoryId === filterCategory);
    }

    // Payment method filter
    if (filterPaymentMethod !== 'all') {
      txs = txs.filter(t => t.paymentMethod === filterPaymentMethod);
    }

    // Month filter
    if (filterMonth) {
      txs = txs.filter(t => t.date?.startsWith(filterMonth));
    }

    // Sort
    txs.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc': return new Date(b.date) - new Date(a.date) || b.createdAt - a.createdAt;
        case 'date-asc': return new Date(a.date) - new Date(b.date) || a.createdAt - b.createdAt;
        case 'amount-desc': return Number(b.amount) - Number(a.amount);
        case 'amount-asc': return Number(a.amount) - Number(b.amount);
        default: return 0;
      }
    });

    return txs;
  }, [state.transactions, search, filterType, filterCategory, filterPaymentMethod, filterMonth, sortBy]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  function handleDelete(id) {
    if (confirm('Delete this transaction?')) {
      dispatch({ type: 'DELETE_TRANSACTION', payload: id });
    }
  }

  function handleEdit(tx) {
    setEditTx(tx);
    setShowModal(true);
  }

  function handleExportCSV() {
    const headers = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Payment Method'];
    const rows = filtered.map(t => {
      const cat = getCategory(t.categoryId);
      return [t.date, t.type, cat?.name || '', t.description || '', t.amount, t.paymentMethod || ''];
    });
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paisawise-transactions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const uniqueMonths = [...new Set(state.transactions.map(t => t.date?.slice(0, 7)).filter(Boolean))].sort().reverse();

  return (
    <>
      {/* Action Bar */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '20px', flexWrap: 'wrap', gap: '12px',
      }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>
          All Transactions
          <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--text-subtle)', marginLeft: '8px' }}>
            ({filtered.length} records)
          </span>
        </h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={handleExportCSV}>
            <Download size={15} /> Export CSV
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => { setEditTx(null); setModalType('income'); setShowModal(true); }}
            style={{ color: 'var(--emerald-500)', borderColor: 'rgba(16, 185, 129, 0.3)', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <TrendingUp size={15} /> + Add Income
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => { setEditTx(null); setModalType('expense'); setShowModal(true); }}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={16} /> Add Transaction
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-container" style={{ flex: 1, minWidth: '200px' }}>
          <Search />
          <input
            type="text"
            className="form-input"
            placeholder="Search transactions..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="form-select"
          value={filterType}
          onChange={e => { setFilterType(e.target.value); setPage(1); }}
          style={{ width: 'auto', minWidth: '130px' }}
        >
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select
          className="form-select"
          value={filterCategory}
          onChange={e => { setFilterCategory(e.target.value); setPage(1); }}
          style={{ width: 'auto', minWidth: '160px' }}
        >
          <option value="all">All Categories</option>
          {state.categories.map(c => (
            <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
          ))}
        </select>
        <select
          className="form-select"
          value={filterPaymentMethod}
          onChange={e => { setFilterPaymentMethod(e.target.value); setPage(1); }}
          style={{ width: 'auto', minWidth: '140px' }}
        >
          <option value="all">All Payments</option>
          <option value="Cash">💵 Cash</option>
          <option value="UPI">📱 UPI</option>
          <option value="Card">💳 Card</option>
          <option value="Bank Transfer">🏦 Bank</option>
          <option value="Other">🪙 Other</option>
        </select>
        <select
          className="form-select"
          value={filterMonth}
          onChange={e => { setFilterMonth(e.target.value); setPage(1); }}
          style={{ width: 'auto', minWidth: '140px' }}
        >
          <option value="">All Months</option>
          {uniqueMonths.map(m => (
            <option key={m} value={m}>{new Date(m + '-01').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</option>
          ))}
        </select>
        <select
          className="form-select"
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
          style={{ width: 'auto', minWidth: '150px' }}
        >
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amount-desc">Highest Amount</option>
          <option value="amount-asc">Lowest Amount</option>
        </select>
      </div>

      {/* Transaction Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {paginated.length === 0 ? (
          <div className="empty-state">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M8 3L4 7l4 4" /><path d="M4 7h16" /><path d="M16 21l4-4-4-4" /><path d="M20 17H4" />
            </svg>
            <h3>No transactions found</h3>
            <p>Try adjusting your filters or add a new transaction.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Payment</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map(tx => {
                  const cat = getCategory(tx.categoryId);
                  return (
                    <tr key={tx.id}>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--text-muted)', fontSize: '13px' }}>
                        {formatDate(tx.date)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '18px' }}>{cat?.icon || '📦'}</span>
                          <span style={{ fontWeight: 500 }}>{tx.description || '—'}</span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{cat?.name || 'Unknown'}</td>
                      <td>
                        <span className={`badge ${tx.type}`}>{tx.type}</span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                        {tx.paymentMethod === 'Cash' ? '💵 Cash' : tx.paymentMethod === 'UPI' ? '📱 UPI' : tx.paymentMethod === 'Card' ? '💳 Card' : tx.paymentMethod === 'Bank Transfer' ? '🏦 Bank' : tx.paymentMethod || '—'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span className={`transaction-amount ${tx.type}`} style={{ fontSize: '14px' }}>
                          {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                          <button className="btn btn-ghost btn-icon" onClick={() => handleEdit(tx)} title="Edit">
                            <Edit3 size={15} />
                          </button>
                          <button className="btn btn-ghost btn-icon" onClick={() => handleDelete(tx.id)} title="Delete"
                            style={{ color: 'var(--rose-400)' }}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination" style={{ padding: '16px' }}>
            <button
              className="page-btn"
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
            >
              ‹
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .map((p, i, arr) => (
                <span key={p} style={{ display: 'contents' }}>
                  {i > 0 && arr[i - 1] !== p - 1 && <span style={{ color: 'var(--text-subtle)' }}>…</span>}
                  <button
                    className={`page-btn ${p === page ? 'active' : ''}`}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                </span>
              ))}
            <button
              className="page-btn"
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
            >
              ›
            </button>
          </div>
        )}
      </div>

      {showModal && (
        <TransactionModal
          onClose={() => { setShowModal(false); setEditTx(null); }}
          editTransaction={editTx}
          defaultType={modalType}
        />
      )}
    </>
  );
}
