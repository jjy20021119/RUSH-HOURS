const BASE = '/api/daily';

export async function getToday() {
  const res = await fetch(`${BASE}/today`);
  return res.json();
}

export async function addFocusSeconds(seconds) {
  const res = await fetch(`${BASE}/focus-time`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seconds }),
  });
  return res.json();
}

export async function completeTask(task) {
  const res = await fetch(`${BASE}/complete-task`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task }),
  });
  return res.json();
}

export async function updateObjectives(objectives) {
  const res = await fetch(`${BASE}/objectives`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ objectives }),
  });
  return res.json();
}

export async function updateMindNotes(mindNotes) {
  const res = await fetch(`${BASE}/mind-notes`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mindNotes }),
  });
  return res.json();
}
