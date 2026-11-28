import { useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart,
} from 'recharts';
import { TrendingUp, TrendingDown, Percent, Award, Calendar } from 'lucide-react';
import { useData } from '../store/DataContext';
import { formatCurrency, getCurrentMonth, getMonthName } from '../utils/helpers';

export default function AnalyticsPage() {
  const { getAnalytics, getDashboard } = useData();
  const [month, setMonth] = useState(getCurrentMonth());
  const analytics = getAnalytics(month);
  const dashboard = getDashboard(month);

  const tooltipStyle = {
    contentStyle: {
      background: 'var(--navy-800)',
      border: '1px solid var(--glass-border)',
      borderRadius: '10px',
      color: 'var(--text-secondary)',
      fontSize: '13px',
    },
  };

  return (
    <>
      {/* Month Selector */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '24px', flexWrap: 'wrap', gap: '12px',
      }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>
          {getMonthName(month)} Analytics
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

      {/* Summary Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <MiniStat
          label="Total Income"
          value={formatCurrency(analytics.totalIncome)}
          icon={<TrendingUp size={18} />}
          color="emerald"
        />
        <MiniStat
          label="Total Expenses"
          value={formatCurrency(analytics.totalExpenses)}
          icon={<TrendingDown size={18} />}
          color="rose"
        />
        <MiniStat
          label="Savings Rate"
          value={`${Math.round(analytics.savingsRate)}%`}
          icon={<Percent size={18} />}
          color={analytics.savingsRate >= 0 ? 'teal' : 'rose'}
        />
        <MiniStat
          label="Top Category"
          value={analytics.highestCategory?.name || 'N/A'}
          icon={<Award size={18} />}
          color="amber"
        />
      </div>

      <div className="two-col-grid">
        {/* Daily Spending Trend */}
        <div className="glass-card">
          <div className="glass-card-header">
            <h3>Daily Spending Trend</h3>
          </div>
          <div className="glass-card-body">
            <div className="chart-container">
              <ResponsiveContainer>
                <AreaChart data={analytics.dailySpending}>
                  <defs>
                    <linearGradient id="gradientTeal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    {...tooltipStyle}
                    formatter={(val) => [formatCurrency(val), 'Spending']}
                    labelFormatter={(day) => `Day ${day}`}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#14b8a6"
                    strokeWidth={2}
                    fill="url(#gradientTeal)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="glass-card">
          <div className="glass-card-header">
            <h3>Expense by Category</h3>
          </div>
          <div className="glass-card-body">
            {analytics.categoryBreakdown.length === 0 ? (
              <div className="empty-state" style={{ padding: '40px' }}>
                <h3>No expense data</h3>
                <p>Add expenses to see category breakdown.</p>
              </div>
            ) : (
              <>
                <div style={{ width: '100%', height: '200px' }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={analytics.categoryBreakdown}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        innerRadius={45}
                        paddingAngle={3}
                        dataKey="value"
                        stroke="none"
                      >
                        {analytics.categoryBreakdown.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        {...tooltipStyle}
                        formatter={(val) => [formatCurrency(val), 'Amount']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Legend */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
                  {analytics.categoryBreakdown.map((cat, i) => {
                    const pct = analytics.totalExpenses > 0
                      ? ((cat.value / analytics.totalExpenses) * 100).toFixed(1)
                      : 0;
                    return (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '10px', height: '10px', borderRadius: '3px',
                          background: cat.color, flexShrink: 0,
                        }} />
                        <span style={{ flex: 1, fontSize: '13px', color: 'var(--text-muted)' }}>{cat.name}</span>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {formatCurrency(cat.value)}
                        </span>
                        <span style={{
                          fontSize: '11px', color: 'var(--text-subtle)', width: '40px', textAlign: 'right',
                        }}>
                          {pct}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Income vs Expenses (Monthly) */}
        <div className="glass-card">
          <div className="glass-card-header">
            <h3>Monthly Comparison</h3>
          </div>
          <div className="glass-card-body">
            <div className="chart-container">
              <ResponsiveContainer>
                <BarChart data={analytics.monthlyComparison}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    {...tooltipStyle}
                    formatter={(val, name) => [formatCurrency(val), name.charAt(0).toUpperCase() + name.slice(1)]}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', color: 'var(--text-muted)' }}
                  />
                  <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Savings Trend */}
        <div className="glass-card">
          <div className="glass-card-header">
            <h3>Savings Trend</h3>
          </div>
          <div className="glass-card-body">
            <div className="chart-container">
              <ResponsiveContainer>
                <AreaChart data={analytics.monthlyComparison}>
                  <defs>
                    <linearGradient id="gradientSavings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    {...tooltipStyle}
                    formatter={(val) => [formatCurrency(val), 'Savings']}
                  />
                  <Area
                    type="monotone"
                    dataKey="savings"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    fill="url(#gradientSavings)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function MiniStat({ label, value, icon, color }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-card-top">
        <span className="stat-card-label">{label}</span>
        <div className={`stat-card-icon ${color}`}>{icon}</div>
      </div>
      <div className="stat-card-value" style={{ fontSize: '22px' }}>{value}</div>
    </div>
  );
}
