import { useState, useEffect } from 'react';
import { X, Plus, Minus, Wallet, ShieldCheck, TrendingDown, Sparkles } from 'lucide-react';
import { useData } from '../store/DataContext';
import { formatCurrency, getMonthName, getCurrentMonth } from '../utils/helpers';

export default function BudgetModal({ month: initialMonth, onClose }) {
  const { state, setBudget, getDashboard } = useData();
  const month = initialMonth || getCurrentMonth();
  const dashboard = getDashboard(month);

  const [amount, setAmount] = useState(dashboard.monthlyBudget ?? 0);
  const [step, setStep] = useState(100);

  useEffect(() => {
    setAmount(dashboard.monthlyBudget ?? 0);
  }, [dashboard.monthlyBudget]);

  const numAmount = Math.max(0, Number(amount) || 0);
  const totalExpenses = dashboard.totalExpenses;
  const remaining = numAmount - totalExpenses;
  const budgetUsedPercent = numAmount > 0
    ? Math.min(100, (totalExpenses / numAmount) * 100)
    : (totalExpenses > 0 ? 100 : 0);

  const daysRemaining = dashboard.daysRemaining;
  const safeDaily = daysRemaining > 0 && remaining > 0
    ? Math.max(0, remaining) / daysRemaining
    : 0;

  const budgetColor = budgetUsedPercent >= 100 ? 'rose'
    : budgetUsedPercent >= 80 ? 'amber' : 'teal';

  function handleAdjust(delta) {
    setAmount(prev => Math.max(0, (Number(prev) || 0) + delta));
  }

  function handleSubmit(e) {
    e?.preventDefault();
    setBudget(month, numAmount);
    onClose();
  }

  const quickDeltas = [-1000, -500, -100, 100, 500, 1000];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '38px', height: '38px', borderRadius: '10px',
              background: 'rgba(20, 184, 166, 0.15)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', color: 'var(--teal-400)',
            }}>
              <Wallet size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>Adjust Monthly Budget</h2>
              <p style={{ fontSize: '12px', color: 'var(--text-subtle)', margin: 0 }}>
                {getMonthName(month)}
              </p>
            </div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* Stepper Display */}
            <div style={{
              background: 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
              borderRadius: '16px',
              padding: '24px 20px',
              textAlign: 'center',
            }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Budget Amount
              </span>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
                marginTop: '12px',
                marginBottom: '16px',
              }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleAdjust(-step)}
                  disabled={numAmount <= 0}
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    padding: 0,
                  }}
                  title={`Decrease by ₹${step}`}
                >
                  <Minus size={20} />
                </button>

                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <span style={{
                    position: 'absolute',
                    left: '16px',
                    fontSize: '24px',
                    fontWeight: 700,
                    color: 'var(--teal-400)',
                  }}>₹</span>
                  <input
                    type="number"
                    className="form-input"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    min="0"
                    step="10"
                    style={{
                      fontSize: '28px',
                      fontWeight: 700,
                      textAlign: 'center',
                      paddingLeft: '40px',
                      paddingRight: '16px',
                      width: '200px',
                      height: '54px',
                      background: 'var(--bg-input)',
                      borderColor: 'rgba(20, 184, 166, 0.4)',
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleAdjust(step)}
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    padding: 0,
                  }}
                  title={`Increase by ₹${step}`}
                >
                  <Plus size={20} />
                </button>
              </div>

              {/* Step Selector */}
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-subtle)' }}>
                <span>Step size:</span>
                {[50, 100, 500].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStep(s)}
                    style={{
                      background: step === s ? 'rgba(20, 184, 166, 0.2)' : 'var(--glass-bg)',
                      color: step === s ? 'var(--teal-300)' : 'var(--text-muted)',
                      border: step === s ? '1px solid var(--teal-500)' : '1px solid transparent',
                      borderRadius: '6px',
                      padding: '2px 8px',
                      fontSize: '11px',
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    ₹{s}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Increment/Decrement Chips */}
            <div>
              <label className="form-label" style={{ fontSize: '12px', marginBottom: '8px' }}>
                Quick Increase / Decrease
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px' }}>
                {quickDeltas.map(d => (
                  <button
                    key={d}
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleAdjust(d)}
                    style={{
                      padding: '8px 4px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: d > 0 ? 'var(--teal-400)' : 'var(--rose-400)',
                      borderColor: d > 0 ? 'rgba(20, 184, 166, 0.2)' : 'rgba(244, 63, 94, 0.2)',
                      background: d > 0 ? 'rgba(20, 184, 166, 0.05)' : 'rgba(244, 63, 94, 0.05)',
                    }}
                  >
                    {d > 0 ? `+₹${d}` : `-₹${Math.abs(d)}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Financial Impact Preview */}
            <div style={{
              background: 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
              borderRadius: '12px',
              padding: '16px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Projected Usage</span>
                <span style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: budgetColor === 'rose' ? 'var(--rose-400)'
                    : budgetColor === 'amber' ? 'var(--amber-400)' : 'var(--teal-400)',
                }}>
                  {Math.round(budgetUsedPercent)}% ({formatCurrency(totalExpenses)} spent)
                </span>
              </div>

              <div className="progress-container" style={{ height: '8px', marginBottom: '16px' }}>
                <div
                  className={`progress-fill ${budgetColor}`}
                  style={{ width: `${Math.min(100, budgetUsedPercent)}%` }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{
                  padding: '10px 12px',
                  background: 'var(--glass-bg)',
                  borderRadius: '8px',
                  border: '1px solid var(--glass-border)',
                }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-subtle)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <TrendingDown size={13} /> Remaining
                  </div>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: 700,
                    marginTop: '2px',
                    color: remaining >= 0 ? 'var(--teal-400)' : 'var(--rose-400)',
                  }}>
                    {formatCurrency(Math.abs(remaining))}
                    {remaining < 0 && <span style={{ fontSize: '11px', marginLeft: '4px' }}>deficit</span>}
                  </div>
                </div>

                <div style={{
                  padding: '10px 12px',
                  background: 'var(--glass-bg)',
                  borderRadius: '8px',
                  border: '1px solid var(--glass-border)',
                }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-subtle)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <ShieldCheck size={13} /> Daily Safe Limit
                  </div>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: 700,
                    marginTop: '2px',
                    color: safeDaily > 0 ? 'var(--teal-400)' : 'var(--text-subtle)',
                  }}>
                    {formatCurrency(Math.round(safeDaily))}
                    <span style={{ fontSize: '10px', color: 'var(--text-subtle)', marginLeft: '4px' }}>/day</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Presets */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setAmount(Number(state.settings?.monthlyPocketMoney || 0))}
                style={{ fontSize: '11px', color: '#94a3b8' }}
              >
                <Sparkles size={12} /> Reset to Default (₹{Number(state.settings?.monthlyPocketMoney || 0)})
              </button>
              {totalExpenses > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setAmount(Math.ceil(totalExpenses / 100) * 100)}
                  style={{ fontSize: '11px', color: '#94a3b8' }}
                >
                  Match Spent (₹{Math.ceil(totalExpenses / 100) * 100})
                </button>
              )}
            </div>

          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ minWidth: '120px' }}>
              Save Budget
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
