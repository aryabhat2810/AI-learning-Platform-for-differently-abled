const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },

    // No auth/session in this template yet, so we store optional owner info
    ownerEmail: { type: String, default: '' },
    ownerRole: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', ProjectSchema);

