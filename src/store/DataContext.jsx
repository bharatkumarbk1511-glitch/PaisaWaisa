import { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import { DEFAULT_CATEGORIES } from '../utils/constants';
import { generateId, getCurrentMonth, getDaysRemainingInMonth } from '../utils/helpers';

const DataContext = createContext(null);

// ——— Local Storage helpers ———
function loadState(key = 'paisawise_data') {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return null;
}

function saveState(state, key = 'paisawise_data') {
  try {
    if (state && key) {
      localStorage.setItem(key, JSON.stringify(state));
    }
  } catch { /* ignore */ }
}

// ——— Sample data for first-run demo ———
function generateSampleData() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();

  const sampleTransactions = [
    { id: generateId(), categoryId: 'cat-10', amount: 1000, type: 'income', date: `${y}-${String(m + 1).padStart(2, '0')}-01`, description: 'Monthly pocket money', paymentMethod: 'Bank Transfer', createdAt: Date.now() },
    { id: generateId(), categoryId: 'cat-1', amount: 45, type: 'expense', date: `${y}-${String(m + 1).padStart(2, '0')}-02`, description: 'Lunch at canteen', paymentMethod: 'UPI', createdAt: Date.now() },
    { id: generateId(), categoryId: 'cat-2', amount: 30, type: 'expense', date: `${y}-${String(m + 1).padStart(2, '0')}-02`, description: 'Bus fare', paymentMethod: 'Cash', createdAt: Date.now() },
    { id: generateId(), categoryId: 'cat-3', amount: 150, type: 'expense', date: `${y}-${String(m + 1).padStart(2, '0')}-03`, description: 'Notebook and pens', paymentMethod: 'UPI', createdAt: Date.now() },
    { id: generateId(), categoryId: 'cat-1', amount: 60, type: 'expense', date: `${y}-${String(m + 1).padStart(2, '0')}-03`, description: 'Tea and snacks', paymentMethod: 'Cash', createdAt: Date.now() },
    { id: generateId(), categoryId: 'cat-4', amount: 99, type: 'expense', date: `${y}-${String(m + 1).padStart(2, '0')}-04`, description: 'Movie ticket', paymentMethod: 'UPI', createdAt: Date.now() },
    { id: generateId(), categoryId: 'cat-7', amount: 49, type: 'expense', date: `${y}-${String(m + 1).padStart(2, '0')}-04`, description: 'Mobile recharge', paymentMethod: 'UPI', createdAt: Date.now() },
    { id: generateId(), categoryId: 'cat-5', amount: 120, type: 'expense', date: `${y}-${String(m + 1).padStart(2, '0')}-05`, description: 'T-shirt from sale', paymentMethod: 'Card', createdAt: Date.now() },
    { id: generateId(), categoryId: 'cat-1', amount: 55, type: 'expense', date: `${y}-${String(m + 1).padStart(2, '0')}-05`, description: 'Dinner with friends', paymentMethod: 'UPI', createdAt: Date.now() },
    { id: generateId(), categoryId: 'cat-2', amount: 42, type: 'expense', date: `${y}-${String(m + 1).padStart(2, '0')}-05`, description: 'Auto rickshaw', paymentMethod: 'Cash', createdAt: Date.now() },
  ];

  return sampleTransactions;
}

const initialState = {
  transactions: [],
  categories: DEFAULT_CATEGORIES,
  budgets: [],
  goals: [],
  settings: {
    monthlyPocketMoney: 0,
    currency: 'INR',
    monthStartDate: 1,
    theme: 'dark',
    userName: '',
  },
};

// ——— Reducer ———
function dataReducer(state, action) {
  switch (action.type) {
    case 'LOAD_STATE':
      return { ...state, ...action.payload };

    case 'ADD_TRANSACTION': {
      const tx = {
        ...action.payload,
        id: generateId(),
        createdAt: Date.now(),
      };
      return { ...state, transactions: [tx, ...state.transactions] };
    }

    case 'UPDATE_TRANSACTION': {
      const updated = state.transactions.map(t =>
        t.id === action.payload.id ? { ...t, ...action.payload } : t
      );
      return { ...state, transactions: updated };
    }

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter(t => t.id !== action.payload),
      };

    case 'ADD_CATEGORY': {
      const cat = { ...action.payload, id: generateId() };
      return { ...state, categories: [...state.categories, cat] };
    }

    case 'SET_BUDGET': {
      const amount = Number(action.payload.amount) || 0;
      const existing = state.budgets.findIndex(
        b => b.periodStart === action.payload.periodStart
      );
      let budgets;
      if (existing >= 0) {
        budgets = state.budgets.map((b, i) =>
          i === existing ? { ...b, ...action.payload, amount } : b
        );
      } else {
        budgets = [...state.budgets, { ...action.payload, amount, id: generateId() }];
      }
      return { ...state, budgets };
    }

    case 'ADJUST_BUDGET': {
      const { periodStart, delta } = action.payload;
      const existing = state.budgets.find(b => b.periodStart === periodStart);
      const currentAmount = existing ? Number(existing.amount) : Number(state.settings?.monthlyPocketMoney || 0);
      const newAmount = Math.max(0, currentAmount + Number(delta));
      const existingIndex = state.budgets.findIndex(b => b.periodStart === periodStart);
      let budgets;
      if (existingIndex >= 0) {
        budgets = state.budgets.map((b, i) =>
          i === existingIndex ? { ...b, amount: newAmount } : b
        );
      } else {
        budgets = [...state.budgets, { id: generateId(), amount: newAmount, periodStart, periodEnd: periodStart }];
      }
      return { ...state, budgets };
    }

    case 'ADD_GOAL': {
      const goal = { ...action.payload, id: generateId(), savedAmount: 0 };
      return { ...state, goals: [...state.goals, goal] };
    }

    case 'UPDATE_GOAL': {
      const goals = state.goals.map(g =>
        g.id === action.payload.id ? { ...g, ...action.payload } : g
      );
      return { ...state, goals };
    }

    case 'DELETE_GOAL':
      return { ...state, goals: state.goals.filter(g => g.id !== action.payload) };

    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };

    default:
      return state;
  }
}

// ——— Selectors / computed values ———
function getMonthTransactions(transactions, monthStr) {
  return transactions.filter(t => t.date && t.date.startsWith(monthStr));
}

function computeDashboard(state, monthStr) {
  const month = monthStr || getCurrentMonth();
  const txs = getMonthTransactions(state.transactions, month);

  const totalIncome = txs
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpenses = txs
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  // Find budget for this month
  const budget = state.budgets.find(b => b.periodStart === month);
  const monthlyBudget = budget ? Number(budget.amount) : Number(state.settings?.monthlyPocketMoney || 0);

  // Monthly Available Balance = Budget - Total Expenses
  const availableBalance = monthlyBudget - totalExpenses;
  const remainingBudget = monthlyBudget - totalExpenses;
  const budgetUsedPercent = monthlyBudget > 0
    ? Math.min(100, (totalExpenses / monthlyBudget) * 100)
    : 0;

  const daysRemaining = getDaysRemainingInMonth();
  const safeDaily = daysRemaining > 0
    ? Math.max(0, availableBalance) / daysRemaining
    : 0;

  // Category breakdown
  const categoryBreakdown = {};
  txs.filter(t => t.type === 'expense').forEach(t => {
    const cat = state.categories.find(c => c.id === t.categoryId);
    const catName = cat ? cat.name : 'Unknown';
    const catColor = cat ? cat.color : '#64748b';
    if (!categoryBreakdown[catName]) {
      categoryBreakdown[catName] = { name: catName, value: 0, color: catColor };
    }
    categoryBreakdown[catName].value += Number(t.amount);
  });

  const categoryData = Object.values(categoryBreakdown).sort((a, b) => b.value - a.value);

  // Recent transactions (last 5)
  const recentTransactions = [...txs]
    .sort((a, b) => new Date(b.date) - new Date(a.date) || b.createdAt - a.createdAt)
    .slice(0, 5);

  // Insights
  const insights = [];

  if (monthlyBudget > 0 && budgetUsedPercent >= 100) {
    insights.push({
      type: 'danger',
      title: 'Budget Exceeded!',
      message: `You've spent ₹${Math.round(totalExpenses - monthlyBudget)} more than your ₹${formatNum(monthlyBudget)} budget.`,
    });
  } else if (monthlyBudget > 0 && budgetUsedPercent >= 80) {
    insights.push({
      type: 'warning',
      title: 'Budget Almost Used',
      message: `You've used ${Math.round(budgetUsedPercent)}% of your monthly budget. Only ₹${formatNum(remainingBudget)} remains.`,
    });
  }

  if (totalExpenses > totalIncome && totalIncome > 0) {
    insights.push({
      type: 'danger',
      title: 'Spending More Than Earning',
      message: `Your expenses (₹${formatNum(totalExpenses)}) exceed your income (₹${formatNum(totalIncome)}).`,
    });
  }

  if (categoryData.length > 0) {
    const top = categoryData[0];
    insights.push({
      type: 'info',
      title: `Top Spending: ${top.name}`,
      message: `${top.name} is your highest expense category at ₹${formatNum(top.value)}.`,
    });
  }

  if (monthlyBudget > 0 && remainingBudget > 0 && daysRemaining > 0) {
    insights.push({
      type: 'success',
      title: 'Daily Spending Limit',
      message: `You can safely spend ₹${Math.round(safeDaily)} per day for the remaining ${daysRemaining} days.`,
    });
  }

  return {
    month,
    monthlyBudget,
    totalIncome,
    totalExpenses,
    availableBalance,
    remainingBudget,
    budgetUsedPercent,
    daysRemaining,
    dailySpendingLimit: safeDaily,
    categoryData,
    recentTransactions,
    insights,
    transactionCount: txs.length,
  };
}

function formatNum(n) {
  return new Intl.NumberFormat('en-IN').format(Math.round(n));
}

function computeAnalytics(state, monthStr) {
  const month = monthStr || getCurrentMonth();
  const txs = getMonthTransactions(state.transactions, month);
  const [y, m] = month.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();

  // Daily spending trend
  const dailySpending = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${month}-${String(d).padStart(2, '0')}`;
    const dayTotal = txs
      .filter(t => t.date === dateStr && t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);
    dailySpending.push({ day: d, date: dateStr, amount: dayTotal });
  }

  // Category breakdown (expenses)
  const catMap = {};
  txs.filter(t => t.type === 'expense').forEach(t => {
    const cat = state.categories.find(c => c.id === t.categoryId);
    const name = cat ? cat.name : 'Unknown';
    const color = cat ? cat.color : '#64748b';
    if (!catMap[name]) catMap[name] = { name, value: 0, color };
    catMap[name].value += Number(t.amount);
  });
  const categoryBreakdown = Object.values(catMap).sort((a, b) => b.value - a.value);

  // Income vs Expense per month (last 6 months)
  const monthlyComparison = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    const mStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const mTxs = getMonthTransactions(state.transactions, mStr);
    const inc = mTxs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const exp = mTxs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
    monthlyComparison.push({
      month: d.toLocaleDateString('en-IN', { month: 'short' }),
      income: inc,
      expenses: exp,
      savings: inc - exp,
    });
  }

  const totalIncome = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const totalExpenses = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  return {
    dailySpending,
    categoryBreakdown,
    monthlyComparison,
    totalIncome,
    totalExpenses,
    savingsRate,
    highestCategory: categoryBreakdown[0] || null,
  };
}

function computeInsights(state, monthStr) {
  const month = monthStr || getCurrentMonth();
  const dashboard = computeDashboard(state, month);
  const analytics = computeAnalytics(state, month);
  const allInsights = [...dashboard.insights];

  // Add more detailed insights
  if (analytics.savingsRate < 0) {
    allInsights.push({
      type: 'danger',
      title: 'Negative Savings',
      message: `Your savings rate is ${Math.round(analytics.savingsRate)}%. Try to reduce spending to stay within budget.`,
    });
  } else if (analytics.savingsRate > 20) {
    allInsights.push({
      type: 'success',
      title: 'Great Savings!',
      message: `Your savings rate is ${Math.round(analytics.savingsRate)}%. You're doing well!`,
    });
  }

  // Spending forecast (simple linear projection)
  const [y, m] = month.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const today = new Date();
  const dayOfMonth = today.getMonth() + 1 === m && today.getFullYear() === y ? today.getDate() : daysInMonth;

  if (dayOfMonth > 0 && dashboard.totalExpenses > 0) {
    const dailyAvg = dashboard.totalExpenses / dayOfMonth;
    const projected = dailyAvg * daysInMonth;

    allInsights.push({
      type: projected > dashboard.monthlyBudget ? 'warning' : 'info',
      title: 'Monthly Spending Forecast',
      message: `At your current rate of ₹${Math.round(dailyAvg)}/day, you'll spend ~₹${formatNum(projected)} this month${projected > dashboard.monthlyBudget ? ' — exceeding your budget!' : '.'}`,
    });
  }

  // Find unusual spending (any single expense > 20% of budget)
  const txs = getMonthTransactions(state.transactions, month);
  const unusualTxs = txs.filter(
    t => t.type === 'expense' && Number(t.amount) > dashboard.monthlyBudget * 0.2
  );
  unusualTxs.forEach(t => {
    const cat = state.categories.find(c => c.id === t.categoryId);
    allInsights.push({
      type: 'warning',
      title: 'Large Expense Detected',
      message: `₹${formatNum(t.amount)} on "${t.description}" (${cat?.name || 'Unknown'}) is over 20% of your monthly budget.`,
    });
  });

  return allInsights;
}

// ——— Initial state loader helper ———
function getInitialData({ storageKey, userName }) {
  const saved = loadState(storageKey);

  const hasData = saved && (
    (Array.isArray(saved.transactions) && saved.transactions.length > 0) ||
    (Array.isArray(saved.budgets) && saved.budgets.length > 0) ||
    (Array.isArray(saved.goals) && saved.goals.length > 0) ||
    saved.isInitialized === true
  );

  if (hasData) {
    return {
      ...initialState,
      ...saved,
      isInitialized: true,
      categories: Array.isArray(saved.categories) && saved.categories.length > 0
        ? saved.categories
        : DEFAULT_CATEGORIES,
      transactions: Array.isArray(saved.transactions) ? saved.transactions : [],
      budgets: Array.isArray(saved.budgets) ? saved.budgets : [],
      goals: Array.isArray(saved.goals) ? saved.goals : [],
      settings: {
        ...initialState.settings,
        ...(saved.settings || {}),
        userName: userName || saved.settings?.userName || initialState.settings.userName,
      },
    };
  }

  // New user / fresh account: start Monthly Budget, Total Income, Total Expenses, and Balance from zero
  const month = getCurrentMonth();
  const defaultState = {
    ...initialState,
    isInitialized: true,
    transactions: [],
    budgets: [{ id: generateId(), amount: 0, periodStart: month, periodEnd: month }],
    goals: [],
    settings: {
      ...initialState.settings,
      monthlyPocketMoney: 0,
      userName: userName || 'User',
    },
  };
  saveState(defaultState, storageKey);
  return defaultState;
}

// ——— Provider ———
export function DataProvider({ children, userDataKey = 'paisawise_data', userName = 'Bharat' }) {
  const storageKey = userDataKey || 'paisawise_data';

  // Synchronously initialize state from localStorage so there is never an empty state flash or overwrite on refresh
  const [state, dispatch] = useReducer(
    dataReducer,
    { storageKey, userName },
    getInitialData
  );

  // Sync if storageKey changes dynamically on the same mounted provider
  const prevKeyRef = useRef(storageKey);
  useEffect(() => {
    if (prevKeyRef.current !== storageKey) {
      prevKeyRef.current = storageKey;
      const data = getInitialData({ storageKey, userName });
      dispatch({ type: 'LOAD_STATE', payload: data });
    }
  }, [storageKey, userName]);

  // Save to localStorage on every change
  useEffect(() => {
    if (state && storageKey) {
      saveState(state, storageKey);
    }
  }, [state, storageKey]);

  // Ensure state is flushed to localStorage before window unloads or reloads
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (state && storageKey) {
        saveState(state, storageKey);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [state, storageKey]);

  // Apply theme to document
  useEffect(() => {
    const theme = state.settings?.theme || 'dark';
    document.documentElement.setAttribute('data-theme', theme);
  }, [state.settings?.theme]);

  const value = {
    state,
    dispatch,
    // Helpers
    adjustBudget: (month, delta) => dispatch({ type: 'ADJUST_BUDGET', payload: { periodStart: month, delta } }),
    setBudget: (month, amount) => dispatch({ type: 'SET_BUDGET', payload: { periodStart: month, periodEnd: month, amount: Number(amount) } }),
    toggleTheme: () => {
      const current = state.settings?.theme || 'dark';
      const nextTheme = current === 'light' ? 'dark' : 'light';
      dispatch({ type: 'UPDATE_SETTINGS', payload: { theme: nextTheme } });
    },
    setTheme: (theme) => {
      dispatch({ type: 'UPDATE_SETTINGS', payload: { theme } });
    },
    // Computed
    getDashboard: (month) => computeDashboard(state, month),
    getAnalytics: (month) => computeAnalytics(state, month),
    getInsights: (month) => computeInsights(state, month),
    getCategory: (id) => state.categories.find(c => c.id === id),
    getMonthTransactions: (month) => getMonthTransactions(state.transactions, month),
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
