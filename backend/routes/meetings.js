const express = require('express');

const Meeting = require('../models/Meeting');

const router = express.Router();

// GET /api/meetings?ownerEmail=...
router.get('/', async (req, res) => {
  try {
    const { ownerEmail } = req.query;
    const filter = ownerEmail ? { ownerEmail } : {};

    const meetings = await Meeting.find(filter).sort({ createdAt: -1 }).limit(50);
    return res.status(200).json({ meetings });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/meetings
router.post('/', async (req, res) => {
  try {
    const { title, ownerEmail, ownerRole } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'title is required' });
    }

    const meeting = await Meeting.create({
      title,
      ownerEmail: ownerEmail || '',
      ownerRole: ownerRole || '',
      status: 'live',
    });

    return res.status(201).json({ meeting });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;

