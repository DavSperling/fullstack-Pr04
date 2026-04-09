import PreviewPanel from '../PreviewPanel/PreviewPanel';
import styles from './PreviewArea.module.css';

// Display area showing all open document preview panels
export default function PreviewArea({ documents, activeDocId, onActivate, onClose, findQuery, matchPositions, findMatchIndex, direction }) {
  if (documents.length === 0) {
    return (
      <div className={styles.area}>
        <div className={styles.empty}>
          <p>No documents open</p>
          <p className={styles.hint}>Click "New" to create a document</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.area}>
      <div className={styles.grid}>
        {documents.map(doc => (
          <PreviewPanel
            key={doc.id}
            doc={doc}
            isActive={doc.id === activeDocId}
            onActivate={() => onActivate(doc.id)}
            onClose={() => onClose(doc.id)}
            findQuery={findQuery}
            matchPositions={doc.id === activeDocId ? matchPositions : []}
            findMatchIndex={doc.id === activeDocId ? findMatchIndex : -1}
            direction={direction}
          />
        ))}
      </div>
    </div>
  );
}
