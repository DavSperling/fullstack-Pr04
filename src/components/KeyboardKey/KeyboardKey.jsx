import { useCallback } from 'react';
import styles from './KeyboardKey.module.css';

// Single key button for the virtual keyboard
export default function KeyboardKey({ label, onClick, wide, extraWide, variant = 'default' }) {
  // Trigger the key press callback with the key label
  const handleClick = useCallback(() => {
    onClick(label);
  }, [label, onClick]);

  const classNames = [
    styles.key,
    wide && styles.wide,
    extraWide && styles.extraWide,
    variant === 'action' && styles.action,
    variant === 'special' && styles.special,
  ].filter(Boolean).join(' ');

  return (
    <button className={classNames} onClick={handleClick} type="button">
      {label}
    </button>
  );
}
