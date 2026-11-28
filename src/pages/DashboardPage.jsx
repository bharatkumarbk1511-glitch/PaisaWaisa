import { useState } from 'react';
import {
  Wallet, TrendingDown, TrendingUp, CalendarDays, PiggyBank, ShieldCheck,
  AlertTriangle, Info, CheckCircle2, XCircle, Plus, Minus, SlidersHorizontal,
  Download, FileSpreadsheet, FileText,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
} from 'recharts';
import { useData } from '../store/DataContext';
import { formatCurrency, formatDate, getCurrentMonth } from '../utils/helpers';
import TransactionModal from '../components/TransactionModal';
import BudgetModal from '../components/BudgetModal';
import { exportToSheet, exportToDocument } from '../utils/exportUtils';

export default function DashboardPage() {
  const { state, adjustBudget, getDashboard, getCategory } = useData();
  const [month] = useState(getCurrentMonth());
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('expense');
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const dashboard = getDashboard(month);

  const budgetColor = dashboard.budgetUsedPercent >= 100 ? 'rose'
    : dashboard.budgetUsedPercent >= 80 ? 'amber' : 'teal';

  return (
    <>
      {/* Stat Cards */}
      <div className="stats-grid">
        <StatCard
          label="Monthly Budget"
          value={formatCurrency(dashboard.monthlyBudget)}
          sub={`For ${new Date(month + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}`}
          icon={<Wallet size={20} />}
          color="teal"
          action={
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setShowBudgetModal(true)}
              style={{ fontSize: '11px', padding: '2px 8px', color: 'var(--teal-300)', background: 'rgba(20, 184, 166, 0.1)' }}
              title="Adjust Monthly Budget"
            >
              <SlidersHorizontal size={12} /> Adjust
            </button>
          }
        />
        <StatCard
          label="Total Income"
          value={formatCurrency(dashboard.totalIncome)}
          sub={`${state.transactions.filter(t => t.type === 'income' && t.date?.startsWith(month)).length} transactions`}
          icon={<TrendingUp size={20} />}
          color="emerald"
          action={
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => { setModalType('income'); setShowModal(true); }}
              style={{ fontSize: '11px', padding: '2px 8px', color: 'var(--emerald-500)', background: 'rgba(16, 185, 129, 0.1)' }}
              title="Add Income"
            >
              <Plus size={12} /> + Add Income
            </button>
          }
        />
        <StatCard
          label="Total Expenses"
          value={formatCurrency(dashboard.totalExpenses)}
          sub={`${state.transactions.filter(t => t.type === 'expense' && t.date?.startsWith(month)).length} transactions`}
          icon={<TrendingDown size={20} />}
          color="rose"
        />
        <StatCard
          label="Monthly Available Balance"
          value={formatCurrency(dashboard.availableBalance)}
          sub={
            dashboard.availableBalance >= 0
              ? `Budget (${formatCurrency(dashboard.monthlyBudget)}) − Expenses (${formatCurrency(dashboard.totalExpenses)})`
              : `Over budget by ${formatCurrency(Math.abs(dashboard.availableBalance))}`
          }
          icon={<PiggyBank size={20} />}
          color={dashboard.availableBalance >= 0 ? 'violet' : 'rose'}
        />
      </div>

      {/* Export Buttons */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: '10px',
        marginBottom: '4px',
        flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)', marginRight: 'auto' }}>
          <Download size={14} style={{ verticalAlign: '-2px', marginRight: '6px' }} />
          Download monthly report
        </span>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => exportToSheet(state.transactions, state.categories, month)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            padding: '6px 14px',
            color: 'var(--teal-400)',
            border: '1px solid rgba(20, 184, 166, 0.25)',
            borderRadius: '8px',
          }}
          title="Download as CSV — opens in Google Sheets / Excel"
        >
          <FileSpreadsheet size={15} />
          Google Sheet (.csv)
        </button>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => exportToDocument(state.transactions, state.categories, month, dashboard.monthlyBudget)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            padding: '6px 14px',
            color: 'var(--violet-400, #a78bfa)',
            border: '1px solid rgba(167, 139, 250, 0.25)',
            borderRadius: '8px',
          }}
          title="Download as Document — opens in Google Docs / Word"
        >
          <FileText size={15} />
          Document (.doc)
        </button>
      </div>

      <div className="two-col-grid">
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Budget Progress */}
          <div className="glass-card">
            <div className="glass-card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h3>Monthly Budget Progress</h3>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setShowBudgetModal(true)}
                  style={{
                    fontSize: '11px',
                    padding: '2px 8px',
                    color: 'var(--teal-400)',
                    border: '1px solid rgba(20, 184, 166, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                  title="Increase or decrease monthly budget"
                >
                  <SlidersHorizontal size={12} /> Adjust
                </button>
              </div>
              <span style={{
                fontSize: '13px',
                fontWeight: 600,
                color: budgetColor === 'rose' ? 'var(--rose-400)'
                  : budgetColor === 'amber' ? 'var(--amber-400)' : 'var(--teal-400)',
              }}>
                {Math.round(dashboard.budgetUsedPercent)}% used
              </span>
            </div>
            <div className="glass-card-body">
              <div className="progress-container" style={{ height: '14px', marginBottom: '16px' }}>
                <div
                  className={`progress-fill ${budgetColor}`}
                  style={{ width: `${Math.min(100, dashboard.budgetUsedPercent)}%` }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-muted)' }}>
                  Spent: <strong style={{ color: 'var(--text-secondary)' }}>{formatCurrency(dashboard.totalExpenses)}</strong>
                </span>
                <span style={{ color: 'var(--text-muted)' }}>
                  Remaining: <strong style={{ color: dashboard.remainingBudget >= 0 ? 'var(--teal-400)' : 'var(--rose-400)' }}>
                    {formatCurrency(Math.max(0, dashboard.remainingBudget))}
                  </strong>
                </span>
              </div>

              {/* Daily Safe Limit */}
              <div style={{
                marginTop: '20px',
                padding: '16px',
                background: 'rgba(20, 184, 166, 0.06)',
                borderRadius: '12px',
                border: '1px solid rgba(20, 184, 166, 0.12)',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
              }}>
                <div style={{
                  width: '44px', height: '44px', borderRadius: '12px',
                  background: 'rgba(20, 184, 166, 0.12)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <ShieldCheck size={22} color="var(--teal-400)" />
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '2px' }}>
                    Daily Safe Spending Limit
                  </div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--teal-400)' }}>
                    {formatCurrency(Math.round(dashboard.dailySpendingLimit))}
                    <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--text-subtle)', marginLeft: '6px' }}>
                      /day · {dashboard.daysRemaining} days left
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Inline Budget Adjustment */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '16px',
                padding: '8px 12px',
                background: 'rgba(255, 255, 255, 0.02)',
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.04)',
                flexWrap: 'wrap',
                gap: '8px',
              }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Quick Budget Adjust:</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => adjustBudget(month, -100)}
                    disabled={dashboard.monthlyBudget <= 0}
                    style={{ fontSize: '11px', padding: '3px 8px', color: 'var(--rose-400)' }}
                    title="Decrease budget by ₹100"
                  >
                    -₹100
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => adjustBudget(month, 100)}
                    style={{ fontSize: '11px', padding: '3px 8px', color: 'var(--teal-400)' }}
                    title="Increase budget by ₹100"
                  >
                    +₹100
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => adjustBudget(month, 500)}
                    style={{ fontSize: '11px', padding: '3px 8px', color: 'var(--teal-400)' }}
                    title="Increase budget by ₹500"
                  >
                    +₹500
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Smart Insights */}
          <div className="glass-card">
            <div className="glass-card-header">
              <h3>Smart Insights</h3>
              <span style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>
                {dashboard.insights.length} alerts
              </span>
            </div>
            <div className="glass-card-body">
              {dashboard.insights.length === 0 ? (
                <div className="empty-state" style={{ padding: '30px' }}>
                  <CheckCircle2 size={40} />
                  <h3>All Good!</h3>
                  <p>No alerts at the moment. Keep tracking your spending.</p>
                </div>
              ) : (
                dashboard.insights.map((insight, i) => (
                  <InsightCard key={i} insight={insight} />
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Category Pie Chart */}
          <div className="glass-card">
            <div className="glass-card-header">
              <h3>Expense Breakdown</h3>
            </div>
            <div className="glass-card-body">
              {dashboard.categoryData.length === 0 ? (
                <div className="empty-state" style={{ padding: '30px' }}>
                  <BarChart3Icon />
                  <h3>No expenses yet</h3>
                  <p>Add your first expense to see the breakdown.</p>
                </div>
              ) : (
                <>
                  <div style={{ width: '100%', height: '220px' }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={dashboard.categoryData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={3}
                          dataKey="value"
                          stroke="none"
                        >
                          {dashboard.categoryData.map((entry, idx) => (
                            <Cell key={idx} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            background: 'var(--navy-800)',
                            border: '1px solid var(--glass-border)',
                            borderRadius: '10px',
                            color: '#e2e8f0',
                            fontSize: '13px',
                          }}
                          formatter={(val) => [formatCurrency(val), 'Amount']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                    {dashboard.categoryData.slice(0, 5).map((cat, i) => (
                      <div key={i} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        fontSize: '13px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{
                            width: '10px', height: '10px', borderRadius: '3px',
                            background: cat.color,
                          }} />
                          <span style={{ color: 'var(--text-muted)' }}>{cat.name}</span>
                        </div>
                        <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{formatCurrency(cat.value)}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="glass-card">
            <div className="glass-card-header">
              <h3>Recent Transactions</h3>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setShowModal(true)}
              >
                <Plus size={16} /> Add
              </button>
            </div>
            <div className="glass-card-body" style={{ padding: '12px 24px 24px' }}>
              {dashboard.recentTransactions.length === 0 ? (
                <div className="empty-state" style={{ padding: '30px' }}>
                  <ArrowLeftRight />
                  <h3>No transactions</h3>
                  <p>Click "Add" to record your first transaction.</p>
                </div>
              ) : (
                dashboard.recentTransactions.map(tx => {
                  const cat = getCategory(tx.categoryId);
                  return (
                    <div className="transaction-row" key={tx.id}>
                      <div
                        className="transaction-icon"
                        style={{ background: `${cat?.color || '#64748b'}20`, fontSize: '18px' }}
                      >
                        {cat?.icon || '📦'}
                      </div>
                      <div className="transaction-info">
                        <div className="transaction-desc">{tx.description}</div>
                        <div className="transaction-category">
                          {cat?.name || 'Unknown'} · {tx.paymentMethod}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div className={`transaction-amount ${tx.type}`}>
                          {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                        </div>
                        <div className="transaction-date">{formatDate(tx.date)}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {showModal && <TransactionModal onClose={() => setShowModal(false)} defaultType={modalType} />}
      {showBudgetModal && <BudgetModal month={month} onClose={() => setShowBudgetModal(false)} />}
    </>
  );
}

function StatCard({ label, value, sub, icon, color, action }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-card-top">
        <span className="stat-card-label">{label}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {action}
          <div className={`stat-card-icon ${color}`}>{icon}</div>
        </div>
      </div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-sub">{sub}</div>
    </div>
  );
}

function InsightCard({ insight }) {
  const iconMap = {
    warning: <AlertTriangle size={18} />,
    danger: <XCircle size={18} />,
    info: <Info size={18} />,
    success: <CheckCircle2 size={18} />,
  };
  return (
    <div className={`insight-card ${insight.type}`}>
      <div className={`insight-icon ${insight.type}`}>
        {iconMap[insight.type] || <Info size={18} />}
      </div>
      <div className="insight-text">
        <h4 style={{
          color: insight.type === 'danger' ? 'var(--rose-400)'
            : insight.type === 'warning' ? 'var(--amber-400)'
            : insight.type === 'success' ? 'var(--emerald-500)' : 'var(--blue-500)',
        }}>
          {insight.title}
        </h4>
        <p>{insight.message}</p>
      </div>
    </div>
  );
}

function BarChart3Icon() {
  return (
    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 3v18h18" /><path d="M7 16v-4" /><path d="M11 16v-8" /><path d="M15 16v-6" /><path d="M19 16v-2" />
    </svg>
  );
}

function ArrowLeftRight() {
  return (
    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 3L4 7l4 4" /><path d="M4 7h16" /><path d="M16 21l4-4-4-4" /><path d="M20 17H4" />
    </svg>
  );
}
