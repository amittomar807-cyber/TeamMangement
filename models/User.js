const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  role: { type: String, enum: ['admin', 'member'], default: 'member' },
  avatar: { type: String },
  color: { type: String, default: '#6366f1' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
