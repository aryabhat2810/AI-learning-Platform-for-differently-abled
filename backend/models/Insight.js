const mongoose = require('mongoose');

const InsightSchema = new mongoose.Schema(
  {
    meetingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Meeting', required: true },
    createdByEmail: { type: String, default: '' },

    summary: { type: String, default: '' },
    actionItems: [{ type: String, default: '' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Insight', InsightSchema);

