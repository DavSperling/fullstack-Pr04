import { useMemo } from 'react';
import styles from './PreviewPanel.module.css';

// Single document preview panel with styled text rendering
export default function PreviewPanel({ doc, isActive, onActivate, onClose, findQuery, matchPositions, findMatchIndex, direction }) {
  // Build a highlight map for find/replace matches
  const highlightMap = useMemo(() => {
    if (!findQuery || findQuery.length === 0 || matchPositions.length === 0) return {};
    const map = {};
    matchPositions.forEach((pos, mi) => {
      const isActive = mi === findMatchIndex;
      for (let i = pos; i < pos + findQuery.length; i++) {
        map[i] = isActive ? 'active' : 'match';
      }
    });
    return map;
  }, [findQuery, matchPositions, findMatchIndex]);

  return (
    <div
      className={`${styles.panel} ${isActive ? styles.active : ''}`}
      onClick={onActivate}
    >
      <div className={styles.header}>
        <span className={styles.docName}>{doc.name || 'Untitled'}</span>
        <button
          className={styles.closeBtn}
          onClick={e => { e.stopPropagation(); onClose(); }}
          title="Close"
        >
          ✕
        </button>
      </div>
      <div className={styles.content} style={{ direction, textAlign: direction === 'rtl' ? 'right' : 'left' }}>
        {doc.chars.length === 0 ? (
          <span className={styles.placeholder}>Start typing...</span>
        ) : (
          doc.chars.map((c, i) => {
            if (c.char === '\n') {
              return <br key={i} />;
            }
            const hl = highlightMap[i];
            const charStyle = {
              fontFamily: c.font,
              fontSize: c.size + 'px',
              color: hl ? '#000' : c.color,
              fontWeight: c.bold ? 'bold' : 'normal',
              fontStyle: c.italic ? 'italic' : 'normal',
              textDecoration: c.underline ? 'underline' : 'none',
              backgroundColor: hl === 'active' ? '#FF8C00' : hl === 'match' ? '#FFD700' : 'transparent',
              borderRadius: hl ? '2px' : undefined,
            };
            return (
              <span key={i} style={charStyle}>
                {c.char}
              </span>
            );
          })
        )}
        <span className={styles.cursor}>|</span>
      </div>
    </div>
  );
}
