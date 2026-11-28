/**
 * Export monthly expenses as CSV (for Google Sheets) or as a formatted document.
 * Runs entirely client-side — no extra dependencies needed.
 */

import { formatCurrency, formatDate, getMonthName } from './helpers';

// ——— Shared data preparation ———

function prepareExportData(transactions, categories, month) {
  const monthTxs = transactions
    .filter(t => t.date && t.date.startsWith(month))
    .sort((a, b) => new Date(a.date) - new Date(b.date) || a.createdAt - b.createdAt);

  const expenses = monthTxs.filter(t => t.type === 'expense');
  const incomes  = monthTxs.filter(t => t.type === 'income');

  const totalExpenses = expenses.reduce((s, t) => s + Number(t.amount), 0);
  const totalIncome   = incomes.reduce((s, t) => s + Number(t.amount), 0);

  const getCategoryName = (id) => {
    const cat = categories.find(c => c.id === id);
    return cat ? cat.name : 'Unknown';
  };

  return { monthTxs, expenses, incomes, totalExpenses, totalIncome, getCategoryName };
}

// ——— Trigger download helper ———

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ——— CSV Export (opens in Google Sheets / Excel) ———

function escapeCsv(val) {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportToSheet(transactions, categories, month) {
  const { monthTxs, totalExpenses, totalIncome, getCategoryName } = prepareExportData(
    transactions, categories, month,
  );

  const monthLabel = getMonthName(month);

  const rows = [
    [`PaisaWise — Monthly Report: ${monthLabel}`],
    [],
    ['Date', 'Description', 'Category', 'Type', 'Payment Method', 'Amount (₹)'],
  ];

  monthTxs.forEach(tx => {
    rows.push([
      tx.date,
      tx.description,
      getCategoryName(tx.categoryId),
      tx.type === 'income' ? 'Income' : 'Expense',
      tx.paymentMethod || '',
      tx.type === 'income' ? Number(tx.amount) : -Number(tx.amount),
    ]);
  });

  rows.push([]);
  rows.push(['', '', '', '', 'Total Income', totalIncome]);
  rows.push(['', '', '', '', 'Total Expenses', -totalExpenses]);
  rows.push(['', '', '', '', 'Net Savings', totalIncome - totalExpenses]);

  // Build category summary
  rows.push([]);
  rows.push(['Category-wise Expense Summary']);
  rows.push(['Category', 'Amount (₹)', '% of Expenses']);

  const catMap = {};
  monthTxs.filter(t => t.type === 'expense').forEach(t => {
    const name = getCategoryName(t.categoryId);
    catMap[name] = (catMap[name] || 0) + Number(t.amount);
  });

  Object.entries(catMap)
    .sort(([, a], [, b]) => b - a)
    .forEach(([name, amount]) => {
      const pct = totalExpenses > 0 ? ((amount / totalExpenses) * 100).toFixed(1) : '0.0';
      rows.push([name, amount, `${pct}%`]);
    });

  const csv = rows.map(r => r.map(escapeCsv).join(',')).join('\n');

  // UTF-8 BOM so Excel / Google Sheets handle ₹ correctly
  const bom = '\uFEFF';
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `PaisaWise_${month}.csv`);
}

// ——— Document Export (formatted .doc — opens in Google Docs / Word / any text editor) ———

export function exportToDocument(transactions, categories, month, budgetAmount) {
  const { monthTxs, expenses, incomes, totalExpenses, totalIncome, getCategoryName } =
    prepareExportData(transactions, categories, month);

  const monthLabel = getMonthName(month);
  const budget = Number(budgetAmount) || 0;

  // Build an HTML document that Word / Google Docs can open natively
  const catMap = {};
  expenses.forEach(t => {
    const name = getCategoryName(t.categoryId);
    catMap[name] = (catMap[name] || 0) + Number(t.amount);
  });

  const catRows = Object.entries(catMap)
    .sort(([, a], [, b]) => b - a)
    .map(([name, amount]) => {
      const pct = totalExpenses > 0 ? ((amount / totalExpenses) * 100).toFixed(1) : '0.0';
      return `<tr><td>${name}</td><td style="text-align:right">${formatCurrency(amount)}</td><td style="text-align:right">${pct}%</td></tr>`;
    })
    .join('');

  const txRows = monthTxs
    .map(tx => {
      const sign = tx.type === 'income' ? '+' : '-';
      const color = tx.type === 'income' ? '#10b981' : '#f43f5e';
      return `<tr>
        <td>${formatDate(tx.date)}</td>
        <td>${tx.description}</td>
        <td>${getCategoryName(tx.categoryId)}</td>
        <td>${tx.type === 'income' ? 'Income' : 'Expense'}</td>
        <td>${tx.paymentMethod || '-'}</td>
        <td style="text-align:right;color:${color};font-weight:600">${sign}${formatCurrency(tx.amount)}</td>
      </tr>`;
    })
    .join('');

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>PaisaWise — ${monthLabel}</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; padding: 40px; max-width: 800px; margin: 0 auto; }
    h1 { color: #0f172a; border-bottom: 3px solid #14b8a6; padding-bottom: 8px; }
    h2 { color: #334155; margin-top: 32px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0 24px; }
    th, td { padding: 8px 12px; border: 1px solid #e2e8f0; font-size: 13px; }
    th { background: #f1f5f9; font-weight: 600; text-align: left; }
    .summary-box { display: flex; gap: 16px; flex-wrap: wrap; margin: 16px 0 24px; }
    .summary-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px 20px; flex: 1; min-width: 140px; }
    .summary-item .label { font-size: 12px; color: #64748b; margin-bottom: 4px; }
    .summary-item .value { font-size: 20px; font-weight: 700; }
    .income { color: #10b981; }
    .expense { color: #f43f5e; }
    .savings { color: #3b82f6; }
    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; }
  </style>
</head>
<body>
  <h1>💰 PaisaWise — Monthly Expense Report</h1>
  <p style="font-size: 15px; color: #64748b;">Report for <strong>${monthLabel}</strong> · Generated on ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>

  <div class="summary-box">
    ${budget > 0 ? `<div class="summary-item"><div class="label">Monthly Budget</div><div class="value">${formatCurrency(budget)}</div></div>` : ''}
    <div class="summary-item"><div class="label">Total Income</div><div class="value income">${formatCurrency(totalIncome)}</div></div>
    <div class="summary-item"><div class="label">Total Expenses</div><div class="value expense">${formatCurrency(totalExpenses)}</div></div>
    <div class="summary-item"><div class="label">Net Savings</div><div class="value savings">${formatCurrency(totalIncome - totalExpenses)}</div></div>
  </div>

  ${budget > 0 ? `<p><strong>Budget utilisation:</strong> ${totalExpenses > 0 ? ((totalExpenses / budget) * 100).toFixed(1) : '0.0'}% (${formatCurrency(Math.max(0, budget - totalExpenses))} remaining)</p>` : ''}

  <h2>📊 Category-wise Breakdown</h2>
  <table>
    <thead><tr><th>Category</th><th style="text-align:right">Amount</th><th style="text-align:right">% of Expenses</th></tr></thead>
    <tbody>${catRows || '<tr><td colspan="3" style="text-align:center;color:#94a3b8">No expenses recorded</td></tr>'}</tbody>
  </table>

  <h2>📋 All Transactions</h2>
  <table>
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Type</th><th>Payment</th><th style="text-align:right">Amount</th></tr></thead>
    <tbody>${txRows || '<tr><td colspan="6" style="text-align:center;color:#94a3b8">No transactions recorded</td></tr>'}</tbody>
  </table>

  <table>
    <tfoot>
      <tr style="font-weight:700;background:#f8fafc">
        <td colspan="5">Total Income</td>
        <td style="text-align:right;color:#10b981">+${formatCurrency(totalIncome)}</td>
      </tr>
      <tr style="font-weight:700;background:#f8fafc">
        <td colspan="5">Total Expenses</td>
        <td style="text-align:right;color:#f43f5e">-${formatCurrency(totalExpenses)}</td>
      </tr>
      <tr style="font-weight:700;background:#f1f5f9">
        <td colspan="5">Net Savings</td>
        <td style="text-align:right;color:#3b82f6">${formatCurrency(totalIncome - totalExpenses)}</td>
      </tr>
    </tfoot>
  </table>

  <div class="footer">
    Generated by PaisaWise · ${new Date().toLocaleString('en-IN')}
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'application/msword;charset=utf-8' });
  downloadBlob(blob, `PaisaWise_${month}.doc`);
}

