import { useState } from 'react';
import LoginScreen from './components/LoginScreen/LoginScreen';
import EditorWorkspace from './components/EditorWorkspace/EditorWorkspace';

// Module-level snapshot of the current user so the global keydown
// listener installed once below can always read the latest value.
let currentUserSnapshot = null;
let keyboardBlockerInstalled = false;

// Install a global keydown listener exactly once. It disables physical
// keyboard input when a user is logged in (except on input/select elements).
function installKeyboardBlocker() {
  if (keyboardBlockerInstalled) return;
  keyboardBlockerInstalled = true;
  window.addEventListener('keydown', (e) => {
    if (currentUserSnapshot && !e.target.closest('input') && !e.target.closest('select')) {
      e.preventDefault();
    }
  });
}

// Main app component - handles user authentication state
export default function App() {
  installKeyboardBlocker();

  // Load current user from session storage on mount
  const [user, setUser] = useState(() => {
    const stored = sessionStorage.getItem('vte_currentUser') || null;
    currentUserSnapshot = stored;
    return stored;
  });

  // Set the logged-in user and persist to session storage
  const handleLogin = (username) => {
    sessionStorage.setItem('vte_currentUser', username);
    currentUserSnapshot = username;
    setUser(username);
  };

  // Clear user state to log out and remove from session storage
  const handleLogout = () => {
    sessionStorage.removeItem('vte_currentUser');
    currentUserSnapshot = null;
    setUser(null);
  };

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return <EditorWorkspace userId={user} onLogout={handleLogout} />;
}
