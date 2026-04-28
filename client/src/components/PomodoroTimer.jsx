import { useState, useEffect, useRef, useCallback } from 'react';
import { addFocusSeconds } from '../api/daily';

const DEFAULT_FOCUS = 25 * 60;
const DEFAULT_BREAK = 5 * 60;

function secsToDisplay(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function parseInput(raw) {
  const trimmed = raw.trim();
  if (/^\d{1,2}:\d{2}$/.test(trimmed)) {
    const [m, s] = trimmed.split(':').map(Number);
    const total = Math.min(m, 99) * 60 + Math.min(s, 59);
    return total > 0 ? total : null;
  }
  const n = parseInt(trimmed, 10);
  if (!isNaN(n) && n > 0) return Math.min(n, 99) * 60;
  return null;
}

export default function PomodoroTimer({ onFocusUpdate }) {
  const [selectedMode, setSelectedMode] = useState('focus');
  const [isRunning, setIsRunning]       = useState(false);
  const [timeLeft, setTimeLeft]         = useState(DEFAULT_FOCUS);
  const [editing, setEditing]           = useState(false);
  const [inputVal, setInputVal]         = useState('');

  const intervalRef      = useRef(null);
  const focusAccRef      = useRef(0);
  const flushIntervalRef = useRef(null);
  // Keep refs current so interval callbacks always see latest values
  const selectedModeRef  = useRef(selectedMode);
  selectedModeRef.current = selectedMode;

  const flushFocus = useCallback(async () => {
    if (focusAccRef.current <= 0) return;
    const secs = focusAccRef.current;
    focusAccRef.current = 0;
    try {
      const data = await addFocusSeconds(secs);
      onFocusUpdate(data.focusSeconds);
    } catch (_) {}
  }, [onFocusUpdate]);

  // Periodic DB sync (every 10 s while running)
  useEffect(() => {
    flushIntervalRef.current = setInterval(flushFocus, 10000);
    return () => clearInterval(flushIntervalRef.current);
  }, [flushFocus]);

  // Timer tick — only depends on isRunning to avoid restarting on mode changes
  useEffect(() => {
    if (!isRunning) {
      clearInterval(intervalRef.current);
      return;
    }
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) return 0;
        if (selectedModeRef.current === 'focus') focusAccRef.current += 1;
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  // Stop timer when it reaches 0 (no setState inside setTimeLeft updater)
  useEffect(() => {
    if (timeLeft === 0 && isRunning) {
      clearInterval(intervalRef.current);
      if (selectedMode === 'focus') flushFocus();
      setIsRunning(false);
    }
  }, [timeLeft, isRunning, selectedMode, flushFocus]);

  function handleModeSelect(mode) {
    if (mode === selectedMode) return;
    if (isRunning) {
      clearInterval(intervalRef.current);
      if (selectedMode === 'focus') flushFocus();
      setIsRunning(false);
    }
    setSelectedMode(mode);
    setTimeLeft(mode === 'focus' ? DEFAULT_FOCUS : DEFAULT_BREAK);
  }

  function handleStartPause() {
    if (isRunning) {
      clearInterval(intervalRef.current);
      if (selectedMode === 'focus') flushFocus();
      setIsRunning(false);
    } else {
      if (timeLeft === 0) {
        setTimeLeft(selectedMode === 'focus' ? DEFAULT_FOCUS : DEFAULT_BREAK);
      }
      setIsRunning(true);
    }
  }

  function handleReset() {
    clearInterval(intervalRef.current);
    if (selectedMode === 'focus') flushFocus();
    setIsRunning(false);
    setTimeLeft(0);
  }

  function handleDisplayClick() {
    if (!isRunning) {
      setInputVal(secsToDisplay(timeLeft));
      setEditing(true);
    }
  }

  function commitEdit() {
    const parsed = parseInput(inputVal);
    if (parsed !== null) setTimeLeft(parsed);
    setEditing(false);
  }

  function handleInputKeyDown(e) {
    if (e.key === 'Enter') commitEdit();
    if (e.key === 'Escape') setEditing(false);
  }

  return (
    <>
      {/* Timer display */}
      <div
        className="sdv-timer-display"
        onClick={handleDisplayClick}
        title={!isRunning ? 'Click to edit' : ''}
        style={{ cursor: !isRunning ? 'text' : 'default' }}
      >
        {editing ? (
          <input
            className="sdv-timer-input"
            autoFocus
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={handleInputKeyDown}
          />
        ) : (
          <span className="sdv-timer-text">{secsToDisplay(timeLeft)}</span>
        )}
      </div>

      {/* Focus / Break toggle */}
      <div className="sdv-mode-toggle">
        <button
          className={`sdv-mode-btn${selectedMode === 'focus' ? ' sdv-mode-active' : ' sdv-mode-dimmed'}`}
          onClick={() => handleModeSelect('focus')}
          title="Focus mode"
        >
          <img className="sdv-btn-img" src="/Focus.png" alt="Focus" />
        </button>
        <button
          className={`sdv-mode-btn${selectedMode === 'break' ? ' sdv-mode-active' : ' sdv-mode-dimmed'}`}
          onClick={() => handleModeSelect('break')}
          title="Break mode"
        >
          <img className="sdv-btn-img" src="/Break.png" alt="Break" />
        </button>
      </div>

      {/* Start/Pause + Reset */}
      <div className="sdv-btn-grid">
        <button className="sdv-btn" onClick={handleStartPause} title={isRunning ? 'Pause' : 'Start'}>
          <img className="sdv-btn-img" src={isRunning ? '/Pause.png' : '/Start.png'} alt={isRunning ? 'Pause' : 'Start'} />
        </button>
        <button className="sdv-btn" onClick={handleReset} title="Reset">
          <img className="sdv-btn-img" src="/Reset.png" alt="Reset" />
        </button>
      </div>
    </>
  );
}
