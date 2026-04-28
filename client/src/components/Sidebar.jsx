import { useState, useEffect } from 'react';
import PomodoroTimer from './PomodoroTimer';
import Objective from './TodoList';
import MindNotes from './MindNotes';
import GrassFooter from './GrassFooter';
import { getToday } from '../api/daily';
import '../styles/stardew.css';

const EMPTY_OBJECTIVES = [{ text: '', display: false }, { text: '', display: false }];
const EMPTY_NOTES      = [{ text: '', display: false }, { text: '', display: false }];

export default function Sidebar({ onDisplayUpdate }) {
  const [focusSeconds, setFocusSeconds] = useState(0);
  const [objectives, setObjectives]     = useState(EMPTY_OBJECTIVES);
  const [mindNotes, setMindNotes]       = useState(EMPTY_NOTES);
  const [dataLoaded, setDataLoaded]     = useState(false);

  useEffect(() => {
    getToday()
      .then((data) => {
        const objs  = data.objectives ?? EMPTY_OBJECTIVES;
        const notes = data.mindNotes  ?? EMPTY_NOTES;
        setFocusSeconds(data.focusSeconds ?? 0);
        setObjectives(objs);
        setMindNotes(notes);
        setDataLoaded(true);
        broadcastDisplay(objs, notes);
      })
      .catch(() => setDataLoaded(true));
  }, []);

  function handleObjectivesChange(next) {
    setObjectives(next);
    broadcastDisplay(next, mindNotes);
  }

  function handleMindNotesChange(next) {
    setMindNotes(next);
    broadcastDisplay(objectives, next);
  }

  function broadcastDisplay(objs, notes) {
    if (!onDisplayUpdate) return;
    const items = [
      ...(objs || [])
        .filter((o) => o.display && o.text.trim())
        .map((o) => ({ type: 'Objective', text: o.text })),
      ...(notes || [])
        .filter((n) => n.display && n.text.trim())
        .map((n) => ({ type: 'On Your Mind', text: n.text })),
    ];
    onDisplayUpdate(items);
  }

  return (
    <aside className="sdv-sidebar">
      {/* Header */}
      <div className="sdv-header">
        <div className="sdv-icon-frame">
          <img
            src="/tomato.png"
            alt="tomato"
            style={{ width: 60, height: 60, objectFit: 'contain', imageRendering: 'pixelated' }}
            onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }}
          />
          <span className="icon-fallback" style={{ display: 'none', fontSize: 42 }}>🍅</span>
        </div>
        <span className="sdv-header-title">Tomato Timer</span>
      </div>

      {/* Scrollable body */}
      <div className="sdv-body">
        <PomodoroTimer focusSeconds={focusSeconds} onFocusUpdate={setFocusSeconds} />

        <div className="sdv-divider" />

        <Objective
          initialObjectives={objectives}
          dataLoaded={dataLoaded}
          onChange={handleObjectivesChange}
        />

        <div className="sdv-divider" />

        <MindNotes
          initialNotes={mindNotes}
          dataLoaded={dataLoaded}
          onChange={handleMindNotesChange}
        />

        <div className="sdv-spacer" />
      </div>

      {/* Pixel grass footer */}
      <div className="sdv-footer">
        <GrassFooter />
      </div>
    </aside>
  );
}
