import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  BarChart3,
  Wallet,
  Lightbulb,
  Settings,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
} from 'lucide-react';
import { useData } from '../store/DataContext';
import { useAuth } from '../store/AuthContext';
import { getGreeting } from '../utils/helpers';

const navLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/budgets', label: 'Budgets & Goals', icon: Wallet },
  { to: '/insights', label: 'Insights', icon: Lightbulb },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const pageTitles = {
  '/dashboard': { title: 'Dashboard', sub: 'Your financial overview at a glance' },
  '/transactions': { title: 'Transactions', sub: 'Manage your income and expenses' },
  '/analytics': { title: 'Analytics', sub: 'Understand your spending patterns' },
  '/budgets': { title: 'Budgets & Goals', sub: 'Plan your finances and track goals' },
  '/insights': { title: 'Insights', sub: 'Smart financial recommendations' },
  '/settings': { title: 'Settings', sub: 'Customize your PaisaWise experience' },
};

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { state, toggleTheme } = useData();
  const { currentUser, logout } = useAuth();
  const pageInfo = pageTitles[location.pathname] || pageTitles['/dashboard'];
  const greeting = getGreeting();

  const displayName = currentUser?.name || state.settings?.userName || 'User';
  const displayAvatar = currentUser?.avatar || (displayName[0] || 'U').toUpperCase();

  return (
    <div className="app-layout">
      {/* Ambient gradient orbs */}
      <div className="gradient-orb gradient-orb-1" />
      <div className="gradient-orb gradient-orb-2" />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            zIndex: 45, backdropFilter: 'blur(4px)',
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">₹</div>
          <span className="sidebar-logo-text">PaisaWise</span>
        </div>

        <nav className="sidebar-nav">
          {navLinks.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <link.icon />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user-row">
            <div className="sidebar-user" style={{ flex: 1 }}>
              <div className="sidebar-avatar">
                {displayAvatar}
              </div>
              <div className="sidebar-user-info">
                <div className="sidebar-user-name" title={displayName}>{displayName}</div>
                <div className="sidebar-user-role">{currentUser?.email || 'Student'}</div>
              </div>
            </div>
            <button
              className="sidebar-logout-icon-btn"
              onClick={logout}
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="main-content">
        <header className="top-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle menu"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="top-header-left">
              <h1>{location.pathname === '/dashboard'
                ? `${greeting}, ${displayName} 👋`
                : pageInfo.title
              }</h1>
              <p>{location.pathname === '/dashboard'
                ? 'Your money, under control.'
                : pageInfo.sub
              }</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              className="theme-toggle-btn"
              onClick={toggleTheme}
              aria-label="Toggle light/dark theme"
              title={`Switch to ${state.settings.theme === 'light' ? 'Dark' : 'Light'} Mode`}
            >
              {state.settings.theme === 'light' ? (
                <>
                  <Moon size={16} />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun size={16} />
                  <span>Light Mode</span>
                </>
              )}
            </button>

            <button
              className="logout-btn"
              onClick={logout}
              title="Sign Out of PaisaWise"
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
