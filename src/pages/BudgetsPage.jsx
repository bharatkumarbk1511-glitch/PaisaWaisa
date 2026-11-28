import { useState } from 'react';
import {
  Wallet, Target, Plus, Minus, Edit3, Trash2, TrendingUp, AlertTriangle, SlidersHorizontal, Calendar,
} from 'lucide-react';
import { useData } from '../store/DataContext';
import { formatCurrency, getCurrentMonth, getMonthName } from '../utils/helpers';
import BudgetModal from '../components/BudgetModal';

export default function BudgetsPage() {
  const { state, dispatch, adjustBudget, getDashboard } = useData();
  const [month, setMonth] = useState(getCurrentMonth());
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalForm, setGoalForm] = useState({ title: '', targetAmount: '', targetDate: '' });
  const [editGoalId, setEditGoalId] = useState(null);
  const [addSavingsId, setAddSavingsId] = useState(null);
  const [addSavingsAmount, setAddSavingsAmount] = useState('');

  const dashboard = getDashboard(month);
  const currentBudget = state.budgets.find(b => b.periodStart === month);


  function handleAddGoal(e) {
    e.preventDefault();
    const amt = parseFloat(goalForm.targetAmount);
    if (!goalForm.title.trim() || !amt || amt <= 0) return;

    if (editGoalId) {
      dispatch({
        type: 'UPDATE_GOAL',
        payload: { id: editGoalId, ...goalForm, targetAmount: amt },
      });
      setEditGoalId(null);
    } else {
      dispatch({ type: 'ADD_GOAL', payload: { ...goalForm, targetAmount: amt } });
    }
    setShowGoalForm(false);
    setGoalForm({ title: '', targetAmount: '', targetDate: '' });
  }

  function handleDeleteGoal(id) {
    if (confirm('Delete this savings goal?')) {
      dispatch({ type: 'DELETE_GOAL', payload: id });
    }
  }

  function handleAddSavings(goalId) {
    const amt = parseFloat(addSavingsAmount);
    if (!amt || amt <= 0) return;
    const goal = state.goals.find(g => g.id === goalId);
    if (goal) {
      dispatch({
        type: 'UPDATE_GOAL',
        payload: { id: goalId, savedAmount: (goal.savedAmount || 0) + amt },
      });
    }
    setAddSavingsId(null);
    setAddSavingsAmount('');
  }

  const budgetUsedColor = dashboard.budgetUsedPercent >= 100 ? 'rose'
    : dashboard.budgetUsedPercent >= 80 ? 'amber' : 'teal';

  return (
    <>
      {/* Budget Section */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: '16px',
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Wallet size={20} /> Monthly Budget
          </h2>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div className="month-picker-wrapper">
              <Calendar size={17} className="month-picker-icon" />
              <input
                type="month"
                className="form-input month-picker-input"
                value={month}
                onChange={e => setMonth(e.target.value)}
                aria-label="Select month"
              />
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setShowBudgetModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <SlidersHorizontal size={14} /> Adjust Budget
            </button>
          </div>
        </div>

        {/* Budget Overview Card */}
        <div className="glass-card">
          <div className="glass-card-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '20px' }}>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-subtle)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Budget
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-icon"
                    onClick={() => adjustBudget(month, -100)}
                    disabled={dashboard.monthlyBudget <= 0}
                    title="Decrease budget by ₹100"
                    style={{ width: '32px', height: '32px', borderRadius: '8px', padding: 0 }}
                  >
                    <Minus size={15} />
                  </button>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {formatCurrency(dashboard.monthlyBudget)}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-icon"
                    onClick={() => adjustBudget(month, 100)}
                    title="Increase budget by ₹100"
                    style={{ width: '32px', height: '32px', borderRadius: '8px', padding: 0 }}
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-subtle)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Spent
                </div>
                <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--rose-400)' }}>
                  {formatCurrency(dashboard.totalExpenses)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-subtle)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Remaining
                </div>
                <div style={{
                  fontSize: '24px', fontWeight: 700,
                  color: dashboard.remainingBudget >= 0 ? 'var(--teal-400)' : 'var(--rose-400)',
                }}>
                  {formatCurrency(Math.abs(dashboard.remainingBudget))}
                  {dashboard.remainingBudget < 0 && (
                    <span style={{ fontSize: '12px', marginLeft: '4px' }}>over</span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Adjust Chips Bar */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
              borderRadius: '10px',
              padding: '10px 14px',
              marginBottom: '20px',
              flexWrap: 'wrap',
              gap: '10px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>
                  Quick Adjust:
                </span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {[-1000, -500, -100, 100, 500, 1000].map(delta => (
                    <button
                      key={delta}
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => adjustBudget(month, delta)}
                      disabled={delta < 0 && dashboard.monthlyBudget <= 0}
                      style={{
                        fontSize: '11px',
                        padding: '4px 8px',
                        fontWeight: 600,
                        color: delta > 0 ? 'var(--teal-400)' : 'var(--rose-400)',
                        borderColor: delta > 0 ? 'rgba(20, 184, 166, 0.2)' : 'rgba(244, 63, 94, 0.2)',
                      }}
                    >
                      {delta > 0 ? `+₹${delta}` : `-₹${Math.abs(delta)}`}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setShowBudgetModal(true)}
                style={{ fontSize: '12px', color: 'var(--teal-400)', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <SlidersHorizontal size={14} /> Full Controls
              </button>
            </div>

            {/* Progress */}
            <div style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Budget Usage</span>
                <span style={{
                  fontWeight: 600,
                  color: budgetUsedColor === 'rose' ? 'var(--rose-400)'
                    : budgetUsedColor === 'amber' ? 'var(--amber-400)' : 'var(--teal-400)',
                }}>
                  {Math.round(dashboard.budgetUsedPercent)}%
                </span>
              </div>
              <div className="progress-container" style={{ height: '12px' }}>
                <div
                  className={`progress-fill ${budgetUsedColor}`}
                  style={{ width: `${Math.min(100, dashboard.budgetUsedPercent)}%` }}
                />
              </div>
            </div>

            {/* Warning */}
            {dashboard.budgetUsedPercent >= 80 && (
              <div className={`insight-card ${dashboard.budgetUsedPercent >= 100 ? 'danger' : 'warning'}`}
                style={{ marginTop: '16px', marginBottom: 0 }}>
                <div className={`insight-icon ${dashboard.budgetUsedPercent >= 100 ? 'danger' : 'warning'}`}>
                  <AlertTriangle size={18} />
                </div>
                <div className="insight-text">
                  <h4 style={{
                    color: dashboard.budgetUsedPercent >= 100 ? 'var(--rose-400)' : 'var(--amber-400)',
                  }}>
                    {dashboard.budgetUsedPercent >= 100 ? 'Budget Exceeded!' : 'Warning: Budget Almost Used'}
                  </h4>
                  <p>
                    {dashboard.budgetUsedPercent >= 100
                      ? `You've exceeded your budget by ${formatCurrency(Math.abs(dashboard.remainingBudget))}.`
                      : `Only ${formatCurrency(dashboard.remainingBudget)} remaining for ${dashboard.daysRemaining} days.`
                    }
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Savings Goals Section */}
      <div>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: '16px',
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Target size={20} /> Savings Goals
          </h2>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => { setShowGoalForm(!showGoalForm); setEditGoalId(null); setGoalForm({ title: '', targetAmount: '', targetDate: '' }); }}
          >
            <Plus size={16} /> Add Goal
          </button>
        </div>

        {/* Goal Form */}
        {showGoalForm && (
          <div className="glass-card" style={{ marginBottom: '16px' }}>
            <form onSubmit={handleAddGoal} className="glass-card-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto auto', gap: '12px', alignItems: 'flex-end' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Goal Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Headphones"
                    value={goalForm.title}
                    onChange={e => setGoalForm(f => ({ ...f, title: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Target Amount (₹)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="e.g. 2000"
                    value={goalForm.targetAmount}
                    onChange={e => setGoalForm(f => ({ ...f, targetAmount: e.target.value }))}
                    min="1"
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Target Date (optional)</label>
                  <input
                    type="date"
                    className="form-input"
                    value={goalForm.targetDate}
                    onChange={e => setGoalForm(f => ({ ...f, targetDate: e.target.value }))}
                  />
                </div>
                <button type="submit" className="btn btn-primary">{editGoalId ? 'Update' : 'Add'}</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowGoalForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Goals List */}
        {state.goals.length === 0 ? (
          <div className="glass-card">
            <div className="empty-state">
              <Target size={48} />
              <h3>No savings goals yet</h3>
              <p>Set a savings goal to start tracking your progress towards something you want.</p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
            {state.goals.map(goal => {
              const saved = goal.savedAmount || 0;
              const target = goal.targetAmount || 1;
              const pct = Math.min(100, (saved / target) * 100);
              const isComplete = saved >= target;
              const progressColor = isComplete ? 'emerald' : pct >= 50 ? 'teal' : 'amber';

              return (
                <div key={goal.id} className="glass-card goal-card">
                  <div className="goal-header">
                    <div>
                      <div className="goal-title">
                        {isComplete ? '✅ ' : '🎯 '}{goal.title}
                      </div>
                      {goal.targetDate && (
                        <div style={{ fontSize: '12px', color: 'var(--text-subtle)', marginTop: '2px' }}>
                          Target: {new Date(goal.targetDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        className="btn btn-ghost btn-icon"
                        onClick={() => {
                          setEditGoalId(goal.id);
                          setGoalForm({ title: goal.title, targetAmount: String(goal.targetAmount), targetDate: goal.targetDate || '' });
                          setShowGoalForm(true);
                        }}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        className="btn btn-ghost btn-icon"
                        onClick={() => handleDeleteGoal(goal.id)}
                        style={{ color: 'var(--rose-400)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>
                      Saved: <strong style={{ color: 'var(--text-primary)' }}>{formatCurrency(saved)}</strong>
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      of {formatCurrency(target)}
                    </span>
                  </div>

                  <div className="progress-container" style={{ marginBottom: '12px' }}>
                    <div
                      className={`progress-fill ${progressColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{
                      fontSize: '13px', fontWeight: 600,
                      color: isComplete ? 'var(--emerald-500)' : 'var(--teal-400)',
                    }}>
                      {Math.round(pct)}% complete
                    </span>

                    {addSavingsId === goal.id ? (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type="number"
                          className="form-input"
                          placeholder="₹ Amount"
                          value={addSavingsAmount}
                          onChange={e => setAddSavingsAmount(e.target.value)}
                          style={{ width: '100px', padding: '6px 10px', fontSize: '13px' }}
                          autoFocus
                          min="1"
                        />
                        <button className="btn btn-primary btn-sm" onClick={() => handleAddSavings(goal.id)}>
                          Add
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => setAddSavingsId(null)}>
                          ✕
                        </button>
                      </div>
                    ) : (
                      !isComplete && (
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => { setAddSavingsId(goal.id); setAddSavingsAmount(''); }}
                        >
                          <Plus size={14} /> Add Savings
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showBudgetModal && (
        <BudgetModal month={month} onClose={() => setShowBudgetModal(false)} />
      )}
    </>
  );
}
