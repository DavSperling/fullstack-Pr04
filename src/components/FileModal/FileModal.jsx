import { useState } from 'react';
import styles from './FileModal.module.css';

// Modal for opening or saving documents
export default function FileModal({ mode, documents, onSelect, onSave, onDelete, onClose }) {
  const [name, setName] = useState('');

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3>{mode === 'open' ? 'Open Document' : 'Save As'}</h3>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>
        {mode === 'open' ? (
          <div className={styles.docList}>
            {documents.length === 0 ? (
              <p className={styles.empty}>No saved documents</p>
            ) : (
              documents.map(doc => (
                <div key={doc} className={styles.docRow}>
                  <button className={styles.docItem} onClick={() => onSelect(doc)}>
                    {doc}
                  </button>
                  {onDelete && (
                    <button className={styles.deleteBtn} onClick={() => onDelete(doc)} title="Delete">
                      🗑
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        ) : (
          <div className={styles.saveForm}>
            <input
              className={styles.input}
              type="text"
              placeholder="Document name..."
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && name.trim()) onSave(name.trim()); }}
            />
            <button
              className={styles.saveBtn}
              disabled={!name.trim()}
              onClick={() => onSave(name.trim())}
            >
              Save
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
