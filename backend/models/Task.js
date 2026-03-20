const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema(
  {
    meetingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Meeting' },
    ownerEmail: { type: String, default: '' },

    text: { type: String, required: true, trim: true },
    status: { type: String, default: 'open', enum: ['open', 'done'] },
    createdByRole: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', TaskSchema);

