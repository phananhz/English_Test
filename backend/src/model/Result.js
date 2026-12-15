const mongoose = require('mongoose');
const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  content: { type: String, required: true },
  options: { type: [String], required: true, validate: v => v.length === 4 && v.every(s => typeof s === 'string' && s.trim().length > 0) },
  selectedAnswer: { type: Number, default: null, validate: v => v === null || [0, 1, 2, 3].includes(v) },
  correctAnswer: { type: Number, required: true, enum: [0, 1, 2, 3] },
  isCorrect: { type: Boolean, required: true }
}, { _id: false });
const resultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  examTitle: { type: String, required: true },
  answers: { type: [answerSchema], required: true, validate: v => v.length > 0 },
  totalQuestions: { type: Number, required: true, min: 1, validate: Number.isInteger },
  correctCount: { type: Number, required: true, min: 0, validate: Number.isInteger },
  score: { type: Number, required: true, min: 0, max: 10 },
  submittedAt: { type: Date, default: Date.now, required: true }
}, { versionKey: false });
resultSchema.index({ userId: 1, submittedAt: -1 });
module.exports = mongoose.model('Result', resultSchema, 'results');
