import { useState, useEffect, useRef } from 'react';
import { updateObjectives } from '../api/daily';

const MAX_CHARS = 100;
const EMPTY = [{ text: '', display: false }, { text: '', display: false }];

export default function Objective({ initialObjectives, dataLoaded, onChange }) {
  const [objectives, setObjectives] = useState(EMPTY);
  const debounceRef = useRef(null);

  // Sync from server once data arrives
  useEffect(() => {
    if (dataLoaded && initialObjectives) {
      setObjectives(initialObjectives);
    }
  }, [dataLoaded]);

  function update(next) {
    setObjectives(next);
    onChange(next);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      updateObjectives(next).catch(() => {});
    }, 600);
  }

  function handleTextChange(idx, val) {
    update(objectives.map((o, i) => (i === idx ? { ...o, text: val.slice(0, MAX_CHARS) } : o)));
  }

  function handleDisplayToggle(idx) {
    update(objectives.map((o, i) => (i === idx ? { ...o, display: !o.display } : o)));
  }

  return (
    <>
      <p className="sdv-section-title">Objective</p>
      {objectives.map((obj, idx) => (
        <div key={idx} className="sdv-objective-row">
          <textarea
            className="sdv-mind-input"
            rows={2}
            value={obj.text}
            onChange={(e) => handleTextChange(idx, e.target.value)}
            placeholder="Type objective..."
            maxLength={MAX_CHARS}
          />
          <label className="sdv-display-label">
            <input
              type="checkbox"
              className="sdv-display-checkbox"
              checked={obj.display}
              onChange={() => handleDisplayToggle(idx)}
            />
            <span>Display</span>
          </label>
        </div>
      ))}
    </>
  );
}
