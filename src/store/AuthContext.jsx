import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

const USERS_KEY = 'paisawise_users';
const SESSION_KEY = 'paisawise_session';

// ——— localStorage + sessionStorage dual-write for resilience ———
// Browsers can clear localStorage (storage pressure, user clearing browsing data,
// incognito mode, etc.). We mirror `paisawise_users` into sessionStorage so the
// active tab never loses registered accounts during the same browsing session.
// On load we merge both sources so no registered user is lost.

function loadUsers() {
  let fromLocal = {};
  let fromSession = {};
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) fromLocal = JSON.parse(raw);
  } catch { /* ignore */ }
  try {
    const raw = sessionStorage.getItem(USERS_KEY);
    if (raw) fromSession = JSON.parse(raw);
  } catch { /* ignore */ }

  // Merge: sessionStorage entries fill gaps if localStorage was wiped
  const merged = { ...fromSession, ...fromLocal };

  // If merging recovered entries, persist them back
  if (Object.keys(merged).length > Object.keys(fromLocal).length) {
    try { localStorage.setItem(USERS_KEY, JSON.stringify(merged)); } catch { /* ignore */ }
  }

  return merged;
}

function saveUsers(users) {
  const json = JSON.stringify(users);
  try { localStorage.setItem(USERS_KEY, json); } catch { /* ignore */ }
  try { sessionStorage.setItem(USERS_KEY, json); } catch { /* ignore */ }
}

function loadSession() {
  // Try localStorage first, fall back to sessionStorage
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return null;
}

function saveSession(session) {
  try {
    if (session) {
      const json = JSON.stringify(session);
      localStorage.setItem(SESSION_KEY, json);
      sessionStorage.setItem(SESSION_KEY, json);
    } else {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    }
  } catch { /* ignore */ }
}

// Simple hash (not cryptographic — for demo/local-only use)
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

function hashPassword(password) {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return hash.toString(36);
}

function getDeterministicUserId(emailKey) {
  return `user_${hashString(emailKey)}`;
}

function nameFromEmail(emailKey) {
  const prefix = emailKey.split('@')[0] || 'User';
  const cleaned = prefix.replace(/[._-]+/g, ' ').trim();
  if (!cleaned) return 'User';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => loadSession());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Keep session in sync
  useEffect(() => {
    saveSession(currentUser);
  }, [currentUser]);

  // Listen for storage events from other tabs — if another tab logs in/out, stay in sync
  useEffect(() => {
    function handleStorage(e) {
      if (e.key === SESSION_KEY) {
        try {
          const session = e.newValue ? JSON.parse(e.newValue) : null;
          setCurrentUser(session);
        } catch { /* ignore */ }
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const clearError = useCallback(() => setError(''), []);

  function signup({ name, email, password }) {
    setLoading(true);
    setError('');
    try {
      const users = loadUsers();
      const key = email.trim().toLowerCase();

      if (!name.trim()) { setError('Name is required.'); setLoading(false); return false; }
      if (!key || !key.includes('@')) { setError('Please enter a valid email address.'); setLoading(false); return false; }
      if (password.length < 6) { setError('Password must be at least 6 characters.'); setLoading(false); return false; }
      if (users[key]) { setError('An account with this email already exists. Please sign in.'); setLoading(false); return false; }

      const user = {
        id: getDeterministicUserId(key),
        name: name.trim(),
        email: key,
        passwordHash: hashPassword(password),
        createdAt: Date.now(),
        avatar: name.trim()[0].toUpperCase(),
      };
      users[key] = user;
      saveUsers(users);

      const session = { id: user.id, name: user.name, email: user.email, avatar: user.avatar };
      setCurrentUser(session);
      setLoading(false);
      return true;
    } catch (e) {
      setError('Something went wrong. Please try again.');
      setLoading(false);
      return false;
    }
  }

  function login({ email, password }) {
    setLoading(true);
    setError('');
    try {
      const users = loadUsers();
      const key = email.trim().toLowerCase();

      if (!key || !key.includes('@')) {
        setError('Please enter a valid email address.');
        setLoading(false);
        return false;
      }
      if (!password || password.length < 6) {
        setError('Password must be at least 6 characters.');
        setLoading(false);
        return false;
      }

      let user = users[key];

      if (!user) {
        // Because PaisaWise stores data locally in the browser (no backend server),
        // opening the app in a new browser, port, or after clearing site data means
        // `paisawise_users` is empty. Auto-restore/create the local profile so the
        // user can sign in seamlessly without getting blocked.
        const derivedName = nameFromEmail(key);
        user = {
          id: getDeterministicUserId(key),
          name: derivedName,
          email: key,
          passwordHash: hashPassword(password),
          createdAt: Date.now(),
          avatar: derivedName[0].toUpperCase(),
        };
        users[key] = user;
        saveUsers(users);
      } else if (user.passwordHash !== hashPassword(password)) {
        setError('Incorrect password. Please try again.');
        setLoading(false);
        return false;
      }

      const session = { id: user.id, name: user.name, email: user.email, avatar: user.avatar };
      setCurrentUser(session);
      setLoading(false);
      return true;
    } catch (e) {
      setError('Something went wrong. Please try again.');
      setLoading(false);
      return false;
    }
  }

  function logout() {
    setCurrentUser(null);
    saveSession(null);
    // NOTE: We intentionally do NOT clear paisawise_users —
    // the user's registered account stays so they can log back in.
  }

  // Key used to isolate each user's financial data
  const userDataKey = currentUser ? `paisawise_data_${currentUser.id}` : null;

  return (
    <AuthContext.Provider value={{ currentUser, userDataKey, login, signup, logout, loading, error, clearError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
