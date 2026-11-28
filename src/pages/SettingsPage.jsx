import { useState } from 'react';
import {
  User, IndianRupee, Calendar, Palette, Download, Database, Plus, Trash2, Sun, Moon, LogOut, ShieldCheck,
} from 'lucide-react';
import { useData } from '../store/DataContext';
import { useAuth } from '../store/AuthContext';

export default function SettingsPage() {
  const { state, dispatch } = useData();
  const { currentUser, userDataKey, logout } = useAuth();
  const [form, setForm] = useState({ ...state.settings });
  const [saved, setSaved] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCat, setNewCat] = useState({ name: '', type: 'expense', color: '#14b8a6', icon: '📦' });

  function handleSave() {
    dispatch({ type: 'UPDATE_SETTINGS', payload: form });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleExport() {
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paisawise-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.transactions && data.categories) {
          dispatch({ type: 'LOAD_STATE', payload: data });
          alert('Data imported successfully!');
        } else {
          alert('Invalid file format.');
        }
      } catch {
        alert('Failed to parse file.');
      }
    };
    reader.readAsText(file);
  }

  function handleAddCategory(e) {
    e.preventDefault();
    if (!newCat.name.trim()) return;
    dispatch({ type: 'ADD_CATEGORY', payload: { ...newCat, isDefault: false } });
    setNewCat({ name: '', type: 'expense', color: '#14b8a6', icon: '📦' });
    setShowAddCategory(false);
  }

  function handleResetData() {
    if (confirm('This will delete ALL your data. Are you sure?')) {
      if (userDataKey) localStorage.removeItem(userDataKey);
      localStorage.removeItem('paisawise_data');
      window.location.reload();
    }
  }

  return (
    <>
      {/* Account Info */}
      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div className="glass-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={18} /> Account & Security
          </h3>
          <button className="logout-btn" onClick={logout}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
        <div className="glass-card-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="sidebar-avatar" style={{ width: '46px', height: '46px', fontSize: '18px' }}>
              {(currentUser?.name || state.settings?.userName || 'U')[0].toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {currentUser?.name || state.settings?.userName}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                {currentUser?.email || 'Logged In User'}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Profile Settings */}
      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div className="glass-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User size={18} /> Profile Settings
          </h3>
        </div>
        <div className="glass-card-body">
          <div className="settings-section">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Your Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.userName}
                  onChange={e => setForm(f => ({ ...f, userName: e.target.value }))}
                  placeholder="Enter your name"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Monthly Pocket Money (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  value={form.monthlyPocketMoney}
                  onChange={e => setForm(f => ({ ...f, monthlyPocketMoney: Number(e.target.value) }))}
                  min="0"
                />
              </div>
            </div>
          </div>

          <div className="settings-section">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Currency</label>
                <select
                  className="form-select"
                  value={form.currency}
                  onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}
                >
                  <option value="INR">₹ Indian Rupee (INR)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Month Start Date</label>
                <select
                  className="form-select"
                  value={form.monthStartDate}
                  onChange={e => setForm(f => ({ ...f, monthStartDate: Number(e.target.value) }))}
                >
                  {Array.from({ length: 28 }, (_, i) => i + 1).map(d => (
                    <option key={d} value={d}>Day {d}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="settings-section">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Appearance & Theme</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', maxWidth: '340px' }}>
                <button
                  type="button"
                  className={`btn ${form.theme !== 'light' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => {
                    setForm(f => ({ ...f, theme: 'dark' }));
                    dispatch({ type: 'UPDATE_SETTINGS', payload: { theme: 'dark' } });
                  }}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <Moon size={16} /> Dark Mode
                </button>
                <button
                  type="button"
                  className={`btn ${form.theme === 'light' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => {
                    setForm(f => ({ ...f, theme: 'light' }));
                    dispatch({ type: 'UPDATE_SETTINGS', payload: { theme: 'light' } });
                  }}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <Sun size={16} /> Light Mode
                </button>
              </div>
            </div>
          </div>

          <button className="btn btn-primary" onClick={handleSave}>
            Save Settings
          </button>
          {saved && (
            <span style={{ marginLeft: '12px', color: 'var(--emerald-500)', fontSize: '13px' }}>
              ✓ Saved successfully!
            </span>
          )}
        </div>
      </div>

      {/* Categories */}
      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div className="glass-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Palette size={18} /> Categories
          </h3>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowAddCategory(!showAddCategory)}
          >
            <Plus size={14} /> Add Category
          </button>
        </div>
        <div className="glass-card-body">
          {showAddCategory && (
            <form onSubmit={handleAddCategory} style={{
              display: 'flex', gap: '10px', alignItems: 'flex-end',
              padding: '16px', background: 'var(--navy-800)', borderRadius: '10px',
              marginBottom: '16px', flexWrap: 'wrap',
            }}>
              <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '140px' }}>
                <label className="form-label">Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Category name"
                  value={newCat.name}
                  onChange={e => setNewCat(c => ({ ...c, name: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Type</label>
                <select
                  className="form-select"
                  value={newCat.type}
                  onChange={e => setNewCat(c => ({ ...c, type: e.target.value }))}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Icon</label>
                <input
                  type="text"
                  className="form-input"
                  value={newCat.icon}
                  onChange={e => setNewCat(c => ({ ...c, icon: e.target.value }))}
                  style={{ width: '60px', textAlign: 'center' }}
                  maxLength={2}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Color</label>
                <input
                  type="color"
                  value={newCat.color}
                  onChange={e => setNewCat(c => ({ ...c, color: e.target.value }))}
                  style={{
                    width: '42px', height: '38px', padding: '2px', border: '1px solid var(--navy-600)',
                    borderRadius: '8px', background: 'var(--navy-800)', cursor: 'pointer',
                  }}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">Add</button>
            </form>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '8px' }}>
            {state.categories.map(cat => (
              <div key={cat.id} style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 14px', borderRadius: '8px',
                background: 'var(--navy-800)', border: '1px solid var(--glass-border)',
              }}>
                <div style={{
                  width: '8px', height: '8px', borderRadius: '3px',
                  background: cat.color, flexShrink: 0,
                }} />
                <span style={{ fontSize: '16px' }}>{cat.icon}</span>
                <span style={{ flex: 1, fontSize: '13px', color: 'var(--text-secondary)' }}>{cat.name}</span>
                <span className={`badge ${cat.type}`} style={{ fontSize: '10px' }}>{cat.type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="glass-card">
        <div className="glass-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={18} /> Data Management
          </h3>
        </div>
        <div className="glass-card-body">
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" onClick={handleExport}>
              <Download size={16} /> Export All Data (JSON)
            </button>
            <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
              <Download size={16} style={{ transform: 'rotate(180deg)' }} /> Import Data
              <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
            </label>
            <button className="btn btn-danger" onClick={handleResetData}>
              <Trash2 size={16} /> Reset All Data
            </button>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-subtle)', marginTop: '12px' }}>
            Your data is stored locally in your browser. Export regularly to create backups.
            When the backend is connected, data will sync to the database automatically.
          </p>
        </div>
      </div>
    </>
  );
}
