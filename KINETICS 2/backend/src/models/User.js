const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firebaseUid: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  phone: String,
  email: String,
  preferredLanguage: { type: String, default: 'en-IN' },
  accessibilityMode: { type: String, enum: ['blind', 'lowVision', 'deaf', 'none'], default: 'none' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
