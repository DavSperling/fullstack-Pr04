import { useState, useCallback, useEffect } from 'react';
import LoginScreen from './components/LoginScreen/LoginScreen';
import EditorWorkspace from './components/EditorWorkspace/EditorWorkspace';

export default function App() {
  const [user, setUser] = useState(() => {
    return sessionStorage.getItem('vte_currentUser') || null;
  });

  useEffect(() => {
    if (user) sessionStorage.setItem('vte_currentUser', user);
    else sessionStorage.removeItem('vte_currentUser');
  }, [user]);

  const handleLogin = useCallback((username) => {
    setUser(username);
  }, []);

  const handleLogout = useCallback(() => {
    setUser(null);
  }, []);

  // Disable physical keyboard input on the editor
  useEffect(() => {
    const handler = (e) => {
      if (user && !e.target.closest('input') && !e.target.closest('select')) {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [user]);

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return <EditorWorkspace userId={user} onLogout={handleLogout} />;
}
