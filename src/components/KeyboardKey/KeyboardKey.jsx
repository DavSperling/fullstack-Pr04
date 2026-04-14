import styles from './KeyboardKey.module.css';

// Single key button for the virtual keyboard
export default function KeyboardKey({ label, onClick, wide, extraWide, variant = 'default' }) {
  // Trigger the key press callback with the key label
  const handleClick = () => {
    onClick(label);
  };

  const classNames = [
    styles.key,
    wide && styles.wide,
    extraWide && styles.extraWide,
    variant === 'action' && styles.action,
    variant === 'special' && styles.special,
    // throw all falsey values so only truthy ones remain, then join with spaces for the final className string
  ].filter(Boolean).join(' ');

  return (
    <button className={classNames} onClick={handleClick} type="button">
      {label}
    </button>
  );
}
