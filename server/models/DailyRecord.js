const mongoose = require('mongoose');

const completedTaskSchema = new mongoose.Schema(
  {
    task: { type: String, required: true },
    completedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const objectiveSchema = new mongoose.Schema(
  { text: { type: String, default: '' }, display: { type: Boolean, default: false } },
  { _id: false }
);

const mindNoteSchema = new mongoose.Schema(
  { text: { type: String, default: '' }, display: { type: Boolean, default: false } },
  { _id: false }
);

const dailyRecordSchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true },
  focusSeconds: { type: Number, default: 0 },
  completedTasks: { type: [completedTaskSchema], default: [] },
  objectives: {
    type: [objectiveSchema],
    default: [{ text: '', display: false }, { text: '', display: false }],
  },
  mindNotes: {
    type: [mindNoteSchema],
    default: [{ text: '', display: false }, { text: '', display: false }],
  },
});

module.exports = mongoose.model('DailyRecord', dailyRecordSchema);
