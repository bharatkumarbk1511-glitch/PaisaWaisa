import { useState } from 'react';
import {
  AlertTriangle, XCircle, Info, CheckCircle2, Lightbulb, Brain,
  TrendingUp, Shield, Zap, Calendar,
} from 'lucide-react';
import { useData } from '../store/DataContext';
import { formatCurrency, getCurrentMonth, getMonthName } from '../utils/helpers';

export default function InsightsPage() {
  const { getInsights, getDashboard, getAnalytics } = useData();
  const [month, setMonth] = useState(getCurrentMonth());
  const insights = getInsights(month);
  const dashboard = getDashboard(month);
  const analytics = getAnalytics(month);

  // Generate spending suggestions
  const suggestions = [];
  if (analytics.categoryBreakdown.length > 0) {
    const topCat = analytics.categoryBreakdown[0];
    const pct = analytics.totalExpenses > 0
      ? ((topCat.value / analytics.totalExpenses) * 100).toFixed(0)
      : 0;

    suggestions.push({
      icon: <Zap size={18} />,
      title: `Reduce ${topCat.name} spending`,
      description: `${topCat.name} accounts for ${pct}% of your expenses (${formatCurrency(topCat.value)}). Cutting 20% could save ${formatCurrency(topCat.value * 0.2)}.`,
    });
  }

  if (dashboard.dailySpendingLimit > 0) {
    suggestions.push({
      icon: <Shield size={18} />,
      title: 'Stick to your daily limit',
      description: `Keep daily spending under ${formatCurrency(Math.round(dashboard.dailySpendingLimit))} for the remaining ${dashboard.daysRemaining} days to stay within budget.`,
    });
  }

  if (analytics.savingsRate < 20 && analytics.totalIncome > 0) {
    suggestions.push({
      icon: <TrendingUp size={18} />,
      title: 'Boost your savings rate',
      description: `Your current savings rate is ${Math.round(analytics.savingsRate)}%. Aim for at least 20% by saving ${formatCurrency(analytics.totalIncome * 0.2 - (analytics.totalIncome - analytics.totalExpenses))} more this month.`,
    });
  }

  suggestions.push({
    icon: <Brain size={18} />,
    title: 'Track every transaction',
    description: 'The more consistently you record expenses, the better PaisaWise can identify patterns and provide accurate insights.',
  });

  const iconMap = {
    warning: <AlertTriangle size={20} />,
    danger: <XCircle size={20} />,
    info: <Info size={20} />,
    success: <CheckCircle2 size={20} />,
  };

  const colorMap = {
    warning: 'var(--amber-400)',
    danger: 'var(--rose-400)',
    info: 'var(--blue-500)',
    success: 'var(--emerald-500)',
  };

  return (
    <>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '24px', flexWrap: 'wrap', gap: '12px',
      }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Lightbulb size={20} color="var(--amber-400)" /> Financial Insights — {getMonthName(month)}
        </h2>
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
      </div>

      <div className="two-col-grid">
        {/* Alerts & Warnings */}
        <div>
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '14px' }}>
            Alerts & Analysis
          </h3>
          {insights.length === 0 ? (
            <div className="glass-card">
              <div className="empty-state">
                <CheckCircle2 size={48} />
                <h3>All Clear!</h3>
                <p>No alerts or unusual activity detected this month. Keep up the good work!</p>
              </div>
            </div>
          ) : (
            insights.map((insight, i) => (
              <div key={i} className={`insight-card ${insight.type}`} style={{ padding: '18px 22px' }}>
                <div className={`insight-icon ${insight.type}`}>
                  {iconMap[insight.type]}
                </div>
                <div className="insight-text">
                  <h4 style={{ color: colorMap[insight.type], fontSize: '15px', marginBottom: '4px' }}>
                    {insight.title}
                  </h4>
                  <p style={{ lineHeight: 1.5 }}>{insight.message}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Suggestions */}
        <div>
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '14px' }}>
            Spending Suggestions
          </h3>
          {suggestions.map((sug, i) => (
            <div key={i} className="glass-card" style={{ padding: '20px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '10px',
                  background: 'rgba(20, 184, 166, 0.12)', color: 'var(--teal-400)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {sug.icon}
                </div>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                    {sug.title}
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {sug.description}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {/* Quick Stats */}
          <div className="glass-card" style={{ marginTop: '20px' }}>
            <div className="glass-card-header">
              <h3>Month at a Glance</h3>
            </div>
            <div className="glass-card-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <GlanceStat label="Total Transactions" value={dashboard.transactionCount} />
                <GlanceStat label="Avg. Daily Spending" value={
                  formatCurrency(dashboard.totalExpenses / Math.max(1, new Date().getDate()))
                } />
                <GlanceStat label="Budget Utilization" value={`${Math.round(dashboard.budgetUsedPercent)}%`} />
                <GlanceStat label="Savings Rate" value={`${Math.round(analytics.savingsRate)}%`} />
                <GlanceStat label="Expense Categories Used" value={analytics.categoryBreakdown.length} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function GlanceStat({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{value}</span>
    </div>
  );
}
