const express = require('express');
const router = express.Router();
const DailyRecord = require('../models/DailyRecord');

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

async function getOrCreateToday() {
  const date = todayStr();
  let record = await DailyRecord.findOne({ date });
  if (!record) {
    record = await DailyRecord.create({ date });
  }
  return record;
}

// Migrate old [String] mindNotes to [{text, display}] format
function migrateMindNotes(notes) {
  if (!notes || notes.length === 0) return [{ text: '', display: false }, { text: '', display: false }];
  return notes.map((n) =>
    typeof n === 'string' ? { text: n, display: false } : n
  );
}

// GET today's record
router.get('/today', async (req, res) => {
  try {
    const record = await getOrCreateToday();
    const data = record.toObject();
    data.completedTasks = data.completedTasks.sort(
      (a, b) => new Date(a.completedAt) - new Date(b.completedAt)
    );
    data.mindNotes = migrateMindNotes(data.mindNotes);
    if (!data.objectives || data.objectives.length < 2) {
      data.objectives = [{ text: '', display: false }, { text: '', display: false }];
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT add focus seconds
router.put('/focus-time', async (req, res) => {
  try {
    const { seconds } = req.body;
    const record = await getOrCreateToday();
    record.focusSeconds += seconds;
    await record.save();
    res.json({ focusSeconds: record.focusSeconds });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST complete a task
router.post('/complete-task', async (req, res) => {
  try {
    const { task } = req.body;
    const record = await getOrCreateToday();
    record.completedTasks.push({ task, completedAt: new Date() });
    await record.save();
    const sorted = record.toObject().completedTasks.sort(
      (a, b) => new Date(a.completedAt) - new Date(b.completedAt)
    );
    res.json({ completedTasks: sorted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update objectives [{text, display}]
router.put('/objectives', async (req, res) => {
  try {
    const { objectives } = req.body;
    const record = await getOrCreateToday();
    record.objectives = objectives;
    await record.save();
    res.json({ objectives: record.objectives });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update mind notes [{text, display}]
router.put('/mind-notes', async (req, res) => {
  try {
    const { mindNotes } = req.body;
    const record = await getOrCreateToday();
    record.mindNotes = mindNotes;
    await record.save();
    res.json({ mindNotes: record.mindNotes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
