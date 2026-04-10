import styles from './PreviewPanel.module.css';

// Single document preview panel with styled text rendering
export default function PreviewPanel({ doc, isActive, onActivate, onClose, findQuery, matchPositions, findMatchIndex, direction }) {
  // Build a highlight map for find/replace matches (recomputed each render)
  const highlightMap = (() => {
    if (!findQuery || findQuery.length === 0 || matchPositions.length === 0) return {};
    const map = {};
    matchPositions.forEach((pos, mi) => {
      const isMatchActive = mi === findMatchIndex;
      for (let i = pos; i < pos + findQuery.length; i++) {
        map[i] = isMatchActive ? 'active' : 'match';
      }
    });
    return map;
  })();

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
