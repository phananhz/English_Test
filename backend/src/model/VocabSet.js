const mongoose = require('mongoose');

// Một thẻ: thuật ngữ (term) và nghĩa (definition). _id: false vì thẻ không cần id riêng
const cardSchema = new mongoose.Schema({
  term: { type: String, required: true, trim: true, maxlength: 200 },
  definition: { type: String, required: true, trim: true, maxlength: 500 }
}, { _id: false });

// Một học phần có từ 2 đến 20 thẻ
const vocabSetSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, default: '', maxlength: 500 },
  cards: {
    type: [cardSchema],
    required: true,
    validate: {
      validator: cards => cards.length >= 2 && cards.length <= 20,
      message: 'A set needs 2 to 20 cards'
    }
  }
}, { versionKey: false, timestamps: true });

module.exports = mongoose.model('VocabSet', vocabSetSchema, 'vocabsets');
