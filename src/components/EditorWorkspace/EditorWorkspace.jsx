import { useState } from 'react';
import PreviewArea from '../PreviewArea/PreviewArea';
import Toolbar from '../Toolbar/Toolbar';
import VirtualKeyboard from '../VirtualKeyboard/VirtualKeyboard';
import FileModal from '../FileModal/FileModal';
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog';
import { saveDocument, loadDocument, listDocuments, deleteDocument } from '../../utils/storage';
import styles from './EditorWorkspace.module.css';

let nextDocId = 1;

// Create a new empty document object
function createDoc(name = '') {
  return { id: nextDocId++, name, chars: [], saved: true };
}

// Deep clone an array of character objects
function cloneChars(chars) {
  return chars.map(c => ({ ...c }));
}

// Main editor workspace with documents, toolbar, and virtual keyboard
export default function EditorWorkspace({ userId, onLogout }) {
  const [documents, setDocuments] = useState(() => {
    const doc = createDoc();
    return [doc];
  });
  const [activeDocId, setActiveDocId] = useState(1);
  const [history, setHistory] = useState({});

  // Style state
  const [currentFont, setCurrentFont] = useState('Arial');
  const [currentSize, setCurrentSize] = useState(16);
  const [currentColor, setCurrentColor] = useState('#FFFFFF');
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);
  const [applyMode, setApplyMode] = useState('forward');
  const [keyboardLayout, setKeyboardLayout] = useState('english');

  // Find/Replace
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [findMatchIndex, setFindMatchIndex] = useState(0);

  // Modals
  const [fileModal, setFileModal] = useState(null); // null | { mode: 'open'|'save' }
  const [confirmDialog, setConfirmDialog] = useState(null); // null | { message, onConfirm }

  // Currently active document (plain derived value, recomputed each render)
  const activeDoc = documents.find(d => d.id === activeDocId);

  // Find all positions of the search query in the active document
  const matchPositions = (() => {
    if (!activeDoc || !findQuery || findQuery.length === 0) return [];
    const text = activeDoc.chars.map(c => c.char).join('');
    const positions = [];
    let idx = 0;
    while (idx <= text.length - findQuery.length) {
      const found = text.indexOf(findQuery, idx);
      if (found === -1) break;
      positions.push(found);
      idx = found + 1;
    }
    return positions;
  })();

  // Update search query and reset match index
  const handleFindChange = (query) => {
    setFindQuery(query);
    setFindMatchIndex(0);
  };

  // Save current state to undo history stack
  const pushHistory = (docId, chars) => {
    setHistory(prev => {
      const stack = prev[docId] || [];
      const newStack = [...stack, cloneChars(chars)].slice(-20);
      return { ...prev, [docId]: newStack };
    });
  };

  // Update the active document with provided changes
  const updateActiveDoc = (updater) => {
    setDocuments(prev => prev.map(d => {
      if (d.id !== activeDocId) return d;
      const updated = updater(d);
      return { ...d, ...updated, saved: false };
    }));
  };

  // Handle virtual keyboard key presses (characters, backspace, space, etc.)
  const handleKeyPress = (key) => {
    if (!activeDoc) return;

    const currentChars = activeDoc.chars;

    // Handle delete one character (backspace)
    if (key === 'BACKSPACE') {
      if (currentChars.length === 0) return;
      pushHistory(activeDocId, currentChars);
      updateActiveDoc(d => ({ chars: d.chars.slice(0, -1) }));
      return;
    }

    if (key === 'DELETE_WORD') {
      if (currentChars.length === 0) return;
      pushHistory(activeDocId, currentChars);
      let i = currentChars.length - 1;
      // skip trailing spaces
      while (i >= 0 && currentChars[i].char === ' ') i--;
      // skip word chars
      while (i >= 0 && currentChars[i].char !== ' ' && currentChars[i].char !== '\n') i--;
      updateActiveDoc(() => ({ chars: currentChars.slice(0, i + 1) }));
      return;
    }

    if (key === 'DELETE_ALL') {
      if (currentChars.length === 0) return;
      setConfirmDialog({
        message: 'Delete all text in this document?',
        onConfirm: () => {
          pushHistory(activeDocId, currentChars);
          updateActiveDoc(() => ({ chars: [] }));
          setConfirmDialog(null);
        },
      });
      return;
    }

    if (key === 'SPACE') {
      pushHistory(activeDocId, currentChars);
      const newChar = { char: ' ', font: currentFont, size: currentSize, color: currentColor, bold, italic, underline };
      updateActiveDoc(d => ({ chars: [...d.chars, newChar] }));
      return;
    }

    if (key === 'ENTER') {
      pushHistory(activeDocId, currentChars);
      const newChar = { char: '\n', font: currentFont, size: currentSize, color: currentColor, bold, italic, underline };
      updateActiveDoc(d => ({ chars: [...d.chars, newChar] }));
      return;
    }

    if (key === 'TAB') {
      pushHistory(activeDocId, currentChars);
      const tabs = '    '.split('').map(c => ({
        char: c, font: currentFont, size: currentSize, color: currentColor, bold, italic, underline,
      }));
      updateActiveDoc(d => ({ chars: [...d.chars, ...tabs] }));
      return;
    }

    // Regular character
    pushHistory(activeDocId, currentChars);
    const newChar = { char: key, font: currentFont, size: currentSize, color: currentColor, bold, italic, underline };
    updateActiveDoc(d => ({ chars: [...d.chars, newChar] }));
  };

  // Change font - applies to all text if "all" mode is active
  const handleFontChange = (font) => {
    setCurrentFont(font);
    if (applyMode === 'all' && activeDoc) {
      pushHistory(activeDocId, activeDoc.chars);
      updateActiveDoc(d => ({
        chars: d.chars.map(c => ({ ...c, font })),
      }));
    }
  };

  // Change font size - applies to all text if "all" mode is active
  const handleSizeChange = (size) => {
    setCurrentSize(size);
    if (applyMode === 'all' && activeDoc) {
      pushHistory(activeDocId, activeDoc.chars);
      updateActiveDoc(d => ({
        chars: d.chars.map(c => ({ ...c, size })),
      }));
    }
  };

  // Change text color - applies to all text if "all" mode is active
  const handleColorChange = (color) => {
    setCurrentColor(color);
    if (applyMode === 'all' && activeDoc) {
      pushHistory(activeDocId, activeDoc.chars);
      updateActiveDoc(d => ({
        chars: d.chars.map(c => ({ ...c, color })),
      }));
    }
  };

  // Toggle bold style
  const handleBoldToggle = () => {
    const newBold = !bold;
    setBold(newBold);
    if (applyMode === 'all' && activeDoc) {
      pushHistory(activeDocId, activeDoc.chars);
      updateActiveDoc(d => ({
        chars: d.chars.map(c => ({ ...c, bold: newBold })),
      }));
    }
  };

  // Toggle italic style
  const handleItalicToggle = () => {
    const newItalic = !italic;
    setItalic(newItalic);
    if (applyMode === 'all' && activeDoc) {
      pushHistory(activeDocId, activeDoc.chars);
      updateActiveDoc(d => ({
        chars: d.chars.map(c => ({ ...c, italic: newItalic })),
      }));
    }
  };

  // Toggle underline style
  const handleUnderlineToggle = () => {
    const newUnderline = !underline;
    setUnderline(newUnderline);
    if (applyMode === 'all' && activeDoc) {
      pushHistory(activeDocId, activeDoc.chars);
      updateActiveDoc(d => ({
        chars: d.chars.map(c => ({ ...c, underline: newUnderline })),
      }));
    }
  };

  // Undo last action by restoring from history stack
  const handleUndo = () => {
    if (!activeDocId) return;
    setHistory(prev => {
      const stack = prev[activeDocId];
      if (!stack || stack.length === 0) return prev;
      const restored = stack[stack.length - 1];
      const newStack = stack.slice(0, -1);
      setDocuments(docs => docs.map(d =>
        d.id === activeDocId ? { ...d, chars: restored } : d
      ));
      return { ...prev, [activeDocId]: newStack };
    });
  };

  // Navigate to next search match
  const handleFindNext = () => {
    if (matchPositions.length === 0) return;
    setFindMatchIndex(prev => (prev + 1) % matchPositions.length);
  };

  // Navigate to previous search match
  const handleFindPrev = () => {
    if (matchPositions.length === 0) return;
    setFindMatchIndex(prev => (prev - 1 + matchPositions.length) % matchPositions.length);
  };

  // Replace the current search match with replacement text
  const handleReplaceNext = () => {
    if (!activeDoc || !findQuery || matchPositions.length === 0) return;
    const idx = matchPositions[findMatchIndex];
    if (idx === undefined) return;
    pushHistory(activeDocId, activeDoc.chars);
    const before = activeDoc.chars.slice(0, idx);
    const after = activeDoc.chars.slice(idx + findQuery.length);
    const style = activeDoc.chars[idx] || {
      font: currentFont, size: currentSize, color: currentColor, bold, italic, underline,
    };
    const replacementChars = replaceQuery.split('').map(ch => ({ ...style, char: ch }));
    updateActiveDoc(() => ({ chars: [...before, ...replacementChars, ...after] }));
    // Adjust index: if we're past the last match after replacement, wrap to 0
    setFindMatchIndex(prev => prev >= matchPositions.length - 1 ? 0 : prev);
  };

  // Replace all occurrences of search query with replacement text
  const handleReplaceAll = () => {
    if (!activeDoc || !findQuery) return;
    pushHistory(activeDocId, activeDoc.chars);
    const text = activeDoc.chars.map(c => c.char).join('');
    const newText = text.split(findQuery).join(replaceQuery);
    // rebuild chars preserving styles where possible
    const newChars = [];
    let origIdx = 0;
    let newIdx = 0;
    while (newIdx < newText.length) {
      const origFound = text.indexOf(findQuery, origIdx);
      if (origFound === origIdx && findQuery.length > 0) {
        // this position was a match; insert replacement chars with style from first matched char
        const style = activeDoc.chars[origIdx] || {
          font: currentFont, size: currentSize, color: currentColor, bold, italic, underline,
        };
        for (const ch of replaceQuery) {
          newChars.push({ ...style, char: ch });
        }
        origIdx += findQuery.length;
        newIdx += replaceQuery.length;
      } else {
        if (origIdx < activeDoc.chars.length) {
          newChars.push({ ...activeDoc.chars[origIdx], char: newText[newIdx] });
        } else {
          // just to be safe if lengths differ, append new chars with current style
          newChars.push({
            char: newText[newIdx], font: currentFont, size: currentSize, color: currentColor, bold, italic, underline,
          });
        }
        origIdx++;
        newIdx++;
      }
    }
    updateActiveDoc(() => ({ chars: newChars }));
  };

  // Create a new empty document
  const handleNew = () => {
    const doc = createDoc();
    setDocuments(prev => [...prev, doc]);
    setActiveDocId(doc.id);
  };

  // Save the active document to localStorage
  const handleSave = () => {
    if (!activeDoc) return;
    if (!activeDoc.name) {
      setFileModal({ mode: 'save' });
      return;
    }
    saveDocument(userId, activeDoc.name, activeDoc.chars);
    setDocuments(prev => prev.map(d =>
      d.id === activeDocId ? { ...d, saved: true } : d
    ));
  };

  // Open the save-as modal to save with a new name
  const handleSaveAs = () => {
    if (!activeDoc) return;
    setFileModal({ mode: 'save' });
  };

  // Save document with a specific name
  const handleSaveWithName = (name) => {
    if (!activeDoc) return;
    saveDocument(userId, name, activeDoc.chars);
    setDocuments(prev => prev.map(d =>
      d.id === activeDocId ? { ...d, name, saved: true } : d
    ));
    setFileModal(null);
  };

  // Open the file browser modal
  const handleOpen = () => {
    setFileModal({ mode: 'open' });
  };

  // Load a saved document and add it to the workspace
// Load a saved document and add it to the workspace
  const handleOpenDoc = (docName) => {
    // Check if the document is already open to prevent duplicates
    const existingDoc = documents.find(d => d.name === docName);
    
    if (existingDoc) {
      alert(`הקובץ "${docName}" כבר פתוח במסך העריכה.`);
      
      // replace the current document with the existing one to bring it to the front
      setActiveDocId(existingDoc.id); 
      setFileModal(null);
      return;
    }

    // if not already open, load from storage and add to workspace
    const chars = loadDocument(userId, docName);
    if (chars) {
      const doc = createDoc(docName);
      doc.chars = chars;
      doc.saved = true;
      setDocuments(prev => [...prev, doc]);
      setActiveDocId(doc.id);
    }
    setFileModal(null);
  };

  // Delete a saved document from storage (with confirmation)
  const handleDeleteDoc = (docName) => {
    setConfirmDialog({
      message: `Delete "${docName}" permanently?`,
      onConfirm: () => {
        deleteDocument(userId, docName);
        // Also close the document if it's currently open
        setDocuments(prev => {
          const remaining = prev.filter(d => d.name !== docName);
          if (activeDoc && activeDoc.name === docName) {
            setActiveDocId(remaining.length > 0 ? remaining[0].id : null);
          }
          return remaining;
        });
        setConfirmDialog(null);
      },
    });
  };

  // מטפל בבקשת התנתקות מהמערכת ובודק אם יש קבצים שלא נשמרו
  const handleLogoutClick = () => {
    // מסנן את כל המסמכים שיש בהם טקסט והם מסומנים כלא-שמורים
    const unsavedDocs = documents.filter(d => !d.saved && d.chars.length > 0);

    if (unsavedDocs.length > 0) {
      // אם יש קבצים שלא נשמרו, נקפיץ את מודל האישור הקיים
      setConfirmDialog({
        message: `יש לך ${unsavedDocs.length} קבצים שלא נשמרו. האם לשמור אותם לפני ההתנתקות?`,
        onConfirm: () => {
          // המשתמש בחר לשמור: נשמור את כולם ואז נתנתק
          unsavedDocs.forEach(doc => {
            // אם לקובץ אין שם, ניתן לו שם זמני כדי שהשמירה תעבוד
            const docName = doc.name || `מסמך ללא שם ${doc.id}`;
            saveDocument(userId, docName, doc.chars);
          });
          setConfirmDialog(null);
          onLogout();
        },
        onCancel: () => {
          // המשתמש בחר שלא לשמור: נתנתק ישירות
          setConfirmDialog(null);
          onLogout();
        }
      });
    } else {
      // אין קבצים שצריך לשמור, מתנתקים מיד
      onLogout();
    }
  };

  // Close a document panel, with save prompt if unsaved
  const handleClosePanel = (docId) => {
    const doc = documents.find(d => d.id === docId);
    if (!doc) return;

    const doClose = () => {
      setDocuments(prev => {
        const remaining = prev.filter(d => d.id !== docId);
        if (activeDocId === docId) {
          setActiveDocId(remaining.length > 0 ? remaining[0].id : null);
        }
        return remaining;
      });
      setConfirmDialog(null);
    };

    if (!doc.saved && doc.chars.length > 0) {
      setConfirmDialog({
        message: `Save "${doc.name || 'Untitled'}" before closing?`,
        onConfirm: () => {
          if (doc.name) {
            saveDocument(userId, doc.name, doc.chars);
            doClose();
          } else {
            setConfirmDialog(null);
            // need to get a name first — set a special state
            setFileModal({
              mode: 'save',
              afterSave: () => doClose(),
              docId,
            });
          }
        },
        onCancel: doClose,
      });
    } else {
      doClose();
    }
  };

  // Get list of saved documents for the current user (recomputed each render)
  const savedDocs = listDocuments(userId);

  return (
    <div className={styles.workspace}>
      {/* Top bar — username + logout */}
      <div className={styles.topBar}>
        <div className={styles.topBarSpacer} />
        <span className={styles.topUser}>{userId}</span>
        <button className={styles.topLogoutBtn} onClick={handleLogoutClick}>Logout</button>
      </div>

      <PreviewArea
        documents={documents}
        activeDocId={activeDocId}
        onActivate={setActiveDocId}
        onClose={handleClosePanel}
        findQuery={findQuery}
        matchPositions={matchPositions}
        findMatchIndex={findMatchIndex}
        direction={keyboardLayout === 'hebrew' ? 'rtl' : 'ltr'}
      />
      <div className={styles.editorPanel}>
        <Toolbar
          currentFont={currentFont}
          currentSize={currentSize}
          currentColor={currentColor}
          bold={bold}
          italic={italic}
          underline={underline}
          applyMode={applyMode}
          onFontChange={handleFontChange}
          onSizeChange={handleSizeChange}
          onColorChange={handleColorChange}
          onBoldToggle={handleBoldToggle}
          onItalicToggle={handleItalicToggle}
          onUnderlineToggle={handleUnderlineToggle}
          onApplyModeChange={setApplyMode}
          onUndo={handleUndo}
          findQuery={findQuery}
          replaceQuery={replaceQuery}
          onFindChange={handleFindChange}
          onReplaceChange={setReplaceQuery}
          onFindNext={handleFindNext}
          onFindPrev={handleFindPrev}
          matchCount={matchPositions.length}
          matchIndex={findMatchIndex}
          onReplaceNext={handleReplaceNext}
          onReplaceAll={handleReplaceAll}
          hasActiveDoc={!!activeDoc}
        />
        <div className={styles.keyboardRow}>
          {/* Left sidebar — File operations */}
          <div className={styles.sidebar}>
            <button className={styles.sideBtn} onClick={handleNew} title="New Document">+ New</button>
            <button className={styles.sideBtn} onClick={handleOpen} title="Open">Open</button>
            <button className={styles.sideBtn} onClick={handleSave} disabled={!activeDoc} title="Save">Save</button>
            <button className={styles.sideBtn} onClick={handleSaveAs} disabled={!activeDoc} title="Save As">Save As</button>
          </div>

          {/* Center — Keyboard */}
          <VirtualKeyboard onKeyPress={handleKeyPress} layout={keyboardLayout} onLayoutChange={setKeyboardLayout} />

          {/* Right sidebar — Delete actions */}
          <div className={styles.sidebar}>
            <button className={styles.sideBtnDanger} onClick={() => handleKeyPress('BACKSPACE')} disabled={!activeDoc} title="Delete last character">Delete</button>
            <button className={styles.sideBtnDanger} onClick={() => handleKeyPress('DELETE_WORD')} disabled={!activeDoc} title="Delete last word">Del Word</button>
            <button className={styles.sideBtnDanger} onClick={() => handleKeyPress('DELETE_ALL')} disabled={!activeDoc} title="Delete all text">Clear All</button>
          </div>
        </div>
      </div>

      {fileModal && (
        <FileModal
          mode={fileModal.mode}
          documents={savedDocs}
          onSelect={handleOpenDoc}
          onDelete={fileModal.mode === 'open' ? handleDeleteDoc : undefined}
          onSave={(name) => {
            handleSaveWithName(name);
            if (fileModal.afterSave) fileModal.afterSave();
          }}
          onClose={() => setFileModal(null)}
        />
      )}

      {confirmDialog && (
        <ConfirmDialog
          message={confirmDialog.message}
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => {
            if (confirmDialog.onCancel) confirmDialog.onCancel();
            else setConfirmDialog(null);
          }}
        />
      )}
    </div>
  );
}
