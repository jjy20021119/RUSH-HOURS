import { useState, useEffect, useRef } from 'react';
import { updateMindNotes } from '../api/daily';

const MAX_CHARS = 100;
const EMPTY = [{ text: '', display: false }, { text: '', display: false }];

export default function MindNotes({ initialNotes, dataLoaded, onChange }) {
  const [notes, setNotes] = useState(EMPTY);
  const debounceRef = useRef(null);

  // Sync from server once data arrives
  useEffect(() => {
    if (dataLoaded && initialNotes) {
      setNotes(initialNotes);
    }
  }, [dataLoaded]);

  function update(next) {
    setNotes(next);
    onChange(next);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      updateMindNotes(next).catch(() => {});
    }, 600);
  }

  function handleTextChange(idx, val) {
    update(notes.map((n, i) => (i === idx ? { ...n, text: val.slice(0, MAX_CHARS) } : n)));
  }

  function handleDisplayToggle(idx) {
    update(notes.map((n, i) => (i === idx ? { ...n, display: !n.display } : n)));
  }

  return (
    <>
      <p className="sdv-section-title">On Your Mind</p>
      {notes.map((note, idx) => (
        <div key={idx} className="sdv-mind-row">
          <span className="sdv-cloud-icon">☁️</span>
          <div className="sdv-mind-col">
            <textarea
              className="sdv-mind-input"
              rows={2}
              value={note.text}
              onChange={(e) => handleTextChange(idx, e.target.value)}
              placeholder="Type something..."
              maxLength={MAX_CHARS}
            />
            <label className="sdv-display-label">
              <input
                type="checkbox"
                className="sdv-display-checkbox"
                checked={note.display}
                onChange={() => handleDisplayToggle(idx)}
              />
              <span>Display</span>
            </label>
          </div>
        </div>
      ))}
    </>
  );
}
