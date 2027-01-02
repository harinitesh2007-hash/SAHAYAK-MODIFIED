const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  formType: { type: String, required: true, trim: true },
  language: { type: String, default: 'en-IN' },
  answers: { type: mongoose.Schema.Types.Mixed, default: {} },
  status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress' },
  referenceNumber: { type: String, default: null },
  confirmationEmailSentAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
