const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, unique: true },
  password: { type: String, required: true, select: false }, // Controller hashes using bcrypt before saving.
  role: { type: String, enum: ['admin', 'user'], default: 'user', required: true }
}, { versionKey: false });
module.exports = mongoose.model('User', userSchema, 'users');
