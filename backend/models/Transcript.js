const mongoose = require('mongoose');

const TranscriptSchema = new mongoose.Schema(
  {
    meetingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Meeting', required: true },
    ownerEmail: { type: String, default: '' },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transcript', TranscriptSchema);

