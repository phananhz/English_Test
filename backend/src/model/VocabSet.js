const mongoose = require('mongoose');
const cardSchema = new mongoose.Schema({
  term: { type: String, required: true, trim: true, maxlength: 200 },
  definition: { type: String, required: true, trim: true, maxlength: 500 }
}, { _id: false });
const vocabSetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, default: '', maxlength: 500 },
  cards: { type: [cardSchema], required: true, validate: { validator: v => v.length >= 2 && v.length <= 200, message: 'A set needs 2 to 200 cards' } }
}, { versionKey: false, timestamps: true });
module.exports = mongoose.model('VocabSet', vocabSetSchema, 'vocabsets');
