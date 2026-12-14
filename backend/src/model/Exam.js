const mongoose = require('mongoose');
const examSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' }
}, { versionKey: false });
module.exports = mongoose.model('Exam', examSchema, 'exams');
