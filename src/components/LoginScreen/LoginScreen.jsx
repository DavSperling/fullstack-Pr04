import { useState } from 'react';
import { loginUser, registerUser } from '../../utils/storage';
import styles from './LoginScreen.module.css';

// Login and registration screen component
export default function LoginScreen({ onLogin }) {
  const [isRegisterWindow, setisRegisterWindow] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [error, setError] = useState('');

  // Handle form submission for login or registration
  const handleSubmit = () => {
    if (!usernameInput.trim() || !passwordInput.trim()) {
      setError('Please fill in all fields');
      return;
    }
    if (isRegisterWindow) {
      const result = registerUser(usernameInput.trim(), passwordInput);
      if (!result.ok) {
        setError(result.error);
        return;
      }
    }
    const result = loginUser(usernameInput.trim(), passwordInput);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onLogin(usernameInput.trim());
  };

  // Submit form on Enter key press
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSubmit();
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Visual Text Editor</h1>
        <p className={styles.subtitle}>A React-based rich text editor</p>

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${!isRegisterWindow ? styles.activeTab : ''}`}
            onClick={() => { setisRegisterWindow(false); setError(''); }}
          >
            Login
          </button>
          <button
            className={`${styles.tab} ${isRegisterWindow ? styles.activeTab : ''}`}
            onClick={() => { setisRegisterWindow(true); setError(''); }}
          >
            Register
          </button>
        </div>

        <div className={styles.form}>
          <input
            className={styles.input}
            type="text"
            placeholder="Username"
            value={usernameInput}
            onChange={e => setUsernameInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <input
            className={styles.input}
            type="password"
            placeholder="Password"
            value={passwordInput}
            onChange={e => setPasswordInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          {error && <p className={styles.error}>{error}</p>}
          <button className={styles.submitBtn} onClick={handleSubmit}>
            {isRegisterWindow ? 'Register & Login' : 'Login'}
          </button>
        </div>
      </div>
    </div>
  );
}
