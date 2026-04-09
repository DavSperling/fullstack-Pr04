import { useCallback, useState } from 'react';
import KeyboardKey from '../KeyboardKey/KeyboardKey';
import { KEYBOARDS } from '../../utils/keyboards';
import styles from './VirtualKeyboard.module.css';

// Virtual on-screen keyboard with multiple layouts
export default function VirtualKeyboard({ onKeyPress, layout, onLayoutChange }) {
  const [shift, setShift] = useState(false);

  // Forward key press to parent
  const handleKey = useCallback((key) => {
    onKeyPress(key);
  }, [onKeyPress]);

  // Toggle shift mode for uppercase letters
  const handleShift = useCallback(() => {
    setShift(s => !s);
  }, []);

  const activeLayout = layout === 'english' && shift ? 'englishUpper' : layout;
  const kb = KEYBOARDS[activeLayout];

  const layouts = [
    { key: 'english', label: 'EN' },
    { key: 'hebrew', label: '\u05E2\u05D1' },
    { key: 'digits', label: '123' },
    { key: 'emoji', label: '\uD83D\uDE00' },
  ];

  return (
    <div className={styles.keyboard}>
      <div className={styles.layoutRow}>
        {layouts.map(l => (
          <button
            key={l.key}
            className={`${styles.layoutBtn} ${layout === l.key ? styles.activeLayout : ''}`}
            onClick={() => { onLayoutChange(l.key); setShift(false); }}
          >
            {l.label}
          </button>
        ))}
      </div>
      <div className={styles.keysArea}>
        {kb.rows.map((row, ri) => (
          <div key={ri} className={styles.row}>
            {row.map((char) => (
              <KeyboardKey key={char} label={char} onClick={handleKey} />
            ))}
          </div>
        ))}
        <div className={styles.row}>
          {layout === 'english' && (
            <KeyboardKey
              label={shift ? '\u21E7 ON' : '\u21E7'}
              onClick={handleShift}
              wide
              variant={shift ? 'action' : 'default'}
            />
          )}
          <KeyboardKey label="SPACE" onClick={() => handleKey('SPACE')} extraWide />
          <KeyboardKey label="Enter" onClick={() => handleKey('ENTER')} wide variant="action" />
          <KeyboardKey label="Tab" onClick={() => handleKey('TAB')} wide />
        </div>
      </div>
    </div>
  );
}
