const express = require('express');

const Task = require('../models/Task');

const router = express.Router();

// GET /api/tasks?ownerEmail=
router.get('/', async (req, res) => {
  try {
    const { ownerEmail } = req.query;
    const filter = ownerEmail ? { ownerEmail } : {};

    const tasks = await Task.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('meetingId', 'title ownerEmail ownerRole');

    return res.status(200).json({ tasks });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/tasks
router.post('/', async (req, res) => {
  try {
    const { meetingId, ownerEmail, ownerRole, text } = req.body;

    if (!text || !String(text).trim()) {
      return res.status(400).json({ message: 'text is required' });
    }

    const task = await Task.create({
      meetingId: meetingId || undefined,
      ownerEmail: ownerEmail || '',
      createdByRole: ownerRole || '',
      text: String(text).trim(),
      status: 'open',
    });

    return res.status(201).json({ task });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;

