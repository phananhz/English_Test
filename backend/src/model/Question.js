const mongoose = require('mongoose');
const questionSchema = new mongoose.Schema({
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true, index: true },
  content: { type: String, required: true, trim: true },
  options: { type: [String], required: true, validate: v => Array.isArray(v) && v.length === 4 && v.every(s => typeof s === 'string' && s.trim().length > 0) },
  correctAnswer: { type: Number, required: true, enum: [0, 1, 2, 3] }
}, { versionKey: false });
module.exports = mongoose.model('Question', questionSchema, 'questions');
