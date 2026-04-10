import { useState } from 'react';
import { FONTS, SIZES, COLORS } from '../../utils/keyboards';
import styles from './Toolbar.module.css';

// Module-level registry for the color dropdown's click-outside check.
// A single document mousedown listener is installed once and delegates
// to whatever handler the latest Toolbar render registered.
let activeColorOutsideCheck = null;
let colorDropdownListenerInstalled = false;

function installColorDropdownListener() {
  if (colorDropdownListenerInstalled) return;
  colorDropdownListenerInstalled = true;
  document.addEventListener('mousedown', (e) => {
    if (activeColorOutsideCheck) activeColorOutsideCheck(e);
  });
}

// Toolbar with style controls, find/replace, and undo
export default function Toolbar({
  currentFont, currentSize, currentColor,
  bold, italic, underline,
  applyMode,
  onFontChange, onSizeChange, onColorChange,
  onBoldToggle, onItalicToggle, onUnderlineToggle,
  onApplyModeChange,
  onUndo,
  findQuery, replaceQuery,
  onFindChange, onReplaceChange,
  onFindNext, onFindPrev, matchCount, matchIndex,
  onReplaceNext, onReplaceAll,
  hasActiveDoc,
}) {
  installColorDropdownListener();

  const [colorOpen, setColorOpen] = useState(false);
  // Callback ref via useState — stores the wrapper DOM node so we can
  // detect clicks outside it without useRef.
  const [colorWrapperEl, setColorWrapperEl] = useState(null);

  // Refresh the module-level click-outside check with the current closure
  // on every render so it sees the latest colorOpen/colorWrapperEl values.
  activeColorOutsideCheck = (e) => {
    if (colorOpen && colorWrapperEl && !colorWrapperEl.contains(e.target)) {
      setColorOpen(false);
    }
  };

  return (
    <div className={styles.toolbar}>
      <div className={styles.row}>
        {/* Style Controls */}
        <div className={styles.group}>
          <select
            className={styles.select}
            value={currentFont}
            onChange={e => onFontChange(e.target.value)}
            disabled={!hasActiveDoc}
          >
            {FONTS.map(f => (
              <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>
            ))}
          </select>

          <select
            className={styles.select}
            value={currentSize}
            onChange={e => onSizeChange(Number(e.target.value))}
            disabled={!hasActiveDoc}
          >
            {SIZES.map(s => (
              <option key={s} value={s}>{s}px</option>
            ))}
          </select>

          <div className={styles.colorWrapper} ref={setColorWrapperEl}>
            <button
              className={styles.colorBtn}
              onClick={() => setColorOpen(o => !o)}
              disabled={!hasActiveDoc}
              title="Text Color"
            >
              <span className={styles.colorLabel}>A</span>
              <span className={styles.colorBar} style={{ backgroundColor: currentColor }} />
              <span className={styles.colorArrow}>▾</span>
            </button>
            {colorOpen && (
              <div className={styles.colorDropdown}>
                {COLORS.map(c => (
                  <button
                    key={c}
                    className={`${styles.colorSwatch} ${currentColor === c ? styles.activeSwatch : ''}`}
                    style={{ backgroundColor: c }}
                    onClick={() => { onColorChange(c); setColorOpen(false); }}
                    title={c}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={styles.divider} />

        {/* Bold / Italic / Underline */}
        <div className={styles.group}>
          <button
            className={`${styles.styleBtn} ${bold ? styles.activeStyle : ''}`}
            onClick={onBoldToggle}
            disabled={!hasActiveDoc}
            title="Bold"
          >
            <strong>B</strong>
          </button>
          <button
            className={`${styles.styleBtn} ${italic ? styles.activeStyle : ''}`}
            onClick={onItalicToggle}
            disabled={!hasActiveDoc}
            title="Italic"
          >
            <em>I</em>
          </button>
          <button
            className={`${styles.styleBtn} ${underline ? styles.activeStyle : ''}`}
            onClick={onUnderlineToggle}
            disabled={!hasActiveDoc}
            title="Underline"
          >
            <u>U</u>
          </button>
        </div>

        <div className={styles.divider} />

        {/* Apply Mode Toggle */}
        <div className={styles.group}>
          <div className={styles.toggleWrap}>
            <button
              className={`${styles.toggleBtn} ${applyMode === 'forward' ? styles.activeToggle : ''}`}
              onClick={() => onApplyModeChange('forward')}
              disabled={!hasActiveDoc}
            >
              From here →
            </button>
            <button
              className={`${styles.toggleBtn} ${applyMode === 'all' ? styles.activeToggle : ''}`}
              onClick={() => onApplyModeChange('all')}
              disabled={!hasActiveDoc}
            >
              All text
            </button>
          </div>
        </div>

        <div className={styles.divider} />

        {/* Undo */}
        <div className={styles.group}>
          <button className={styles.fileBtn} onClick={onUndo} disabled={!hasActiveDoc} title="Undo">
            ↩ Undo
          </button>
        </div>

        <div className={styles.divider} />

        {/* Find/Replace */}
        <div className={styles.group}>
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Find..."
            value={findQuery}
            onChange={e => onFindChange(e.target.value)}
            disabled={!hasActiveDoc}
          />
          <button
            className={styles.fileBtn}
            onClick={onFindPrev}
            disabled={!hasActiveDoc || !findQuery || matchCount === 0}
            title="Previous Match"
          >
            ◀
          </button>
          <button
            className={styles.fileBtn}
            onClick={onFindNext}
            disabled={!hasActiveDoc || !findQuery || matchCount === 0}
            title="Next Match"
          >
            ▶
          </button>
          {findQuery && (
            <span className={styles.matchCount}>
              {matchCount > 0 ? `${matchIndex + 1}/${matchCount}` : '0/0'}
            </span>
          )}
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Replace..."
            value={replaceQuery}
            onChange={e => onReplaceChange(e.target.value)}
            disabled={!hasActiveDoc}
          />
          <button
            className={styles.fileBtn}
            onClick={onReplaceNext}
            disabled={!hasActiveDoc || !findQuery}
            title="Replace Next"
          >
            Replace
          </button>
          <button
            className={styles.fileBtn}
            onClick={onReplaceAll}
            disabled={!hasActiveDoc || !findQuery}
            title="Replace All"
          >
            Replace All
          </button>
        </div>
      </div>
    </div>
  );
}
