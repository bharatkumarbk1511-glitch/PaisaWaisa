/**
 * Default expense/income categories with colors and icons
 */
export const DEFAULT_CATEGORIES = [
  { id: 'cat-1', name: 'Food & Dining', type: 'expense', color: '#f97316', icon: '🍔', isDefault: true },
  { id: 'cat-2', name: 'Transport', type: 'expense', color: '#3b82f6', icon: '🚌', isDefault: true },
  { id: 'cat-3', name: 'Education', type: 'expense', color: '#8b5cf6', icon: '📚', isDefault: true },
  { id: 'cat-4', name: 'Entertainment', type: 'expense', color: '#ec4899', icon: '🎮', isDefault: true },
  { id: 'cat-5', name: 'Shopping', type: 'expense', color: '#14b8a6', icon: '🛒', isDefault: true },
  { id: 'cat-6', name: 'Health', type: 'expense', color: '#10b981', icon: '💊', isDefault: true },
  { id: 'cat-7', name: 'Bills & Recharge', type: 'expense', color: '#f43f5e', icon: '📱', isDefault: true },
  { id: 'cat-8', name: 'Personal', type: 'expense', color: '#0ea5e9', icon: '👤', isDefault: true },
  { id: 'cat-9', name: 'Other Expense', type: 'expense', color: '#64748b', icon: '📦', isDefault: true },
  { id: 'cat-10', name: 'Pocket Money', type: 'income', color: '#10b981', icon: '💰', isDefault: true },
  { id: 'cat-11', name: 'Part-time Job', type: 'income', color: '#14b8a6', icon: '💼', isDefault: true },
  { id: 'cat-12', name: 'Gift', type: 'income', color: '#f59e0b', icon: '🎁', isDefault: true },
  { id: 'cat-13', name: 'Other Income', type: 'income', color: '#8b5cf6', icon: '📥', isDefault: true },
];

export const PAYMENT_METHODS = [
  'Cash',
  'UPI',
  'Card',
  'Bank Transfer',
  'Other',
];
