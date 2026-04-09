import { useState, useCallback } from 'react';
import { loginUser, registerUser } from '../../utils/storage';
import styles from './LoginScreen.module.css';

// Login and registration screen component
export default function LoginScreen({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Handle form submission for login or registration
  const handleSubmit = useCallback(() => {
    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }
    if (isRegister) {
      const result = registerUser(username.trim(), password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
    }
    const result = loginUser(username.trim(), password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onLogin(username.trim());
  }, [username, password, isRegister, onLogin]);

  // Submit form on Enter key press
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter') handleSubmit();
  }, [handleSubmit]);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Visual Text Editor</h1>
        <p className={styles.subtitle}>A React-based rich text editor</p>

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${!isRegister ? styles.activeTab : ''}`}
            onClick={() => { setIsRegister(false); setError(''); }}
          >
            Login
          </button>
          <button
            className={`${styles.tab} ${isRegister ? styles.activeTab : ''}`}
            onClick={() => { setIsRegister(true); setError(''); }}
          >
            Register
          </button>
        </div>

        <div className={styles.form}>
          <input
            className={styles.input}
            type="text"
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <input
            className={styles.input}
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          {error && <p className={styles.error}>{error}</p>}
          <button className={styles.submitBtn} onClick={handleSubmit}>
            {isRegister ? 'Register & Login' : 'Login'}
          </button>
        </div>
      </div>
    </div>
  );
}
