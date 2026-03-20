const mongoose = require('mongoose');

const MeetingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },

    ownerEmail: { type: String, default: '' },
    ownerRole: { type: String, default: '' },

    status: { type: String, default: 'live', enum: ['live', 'ended'] },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Meeting', MeetingSchema);

