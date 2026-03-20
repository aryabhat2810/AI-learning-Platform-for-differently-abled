const express = require('express');

const Transcript = require('../models/Transcript');

const router = express.Router();

// GET /api/transcripts?query=&ownerEmail=&limit=
router.get('/', async (req, res) => {
  try {
    const { query, ownerEmail, limit } = req.query;

    const filter = {};
    if (ownerEmail) filter.ownerEmail = ownerEmail;
    if (query) filter.text = { $regex: String(query), $options: 'i' };

    const numericLimit = Number(limit) || 20;

    const transcripts = await Transcript.find(filter)
      .sort({ createdAt: -1 })
      .limit(numericLimit)
      .populate('meetingId', 'title ownerEmail ownerRole');

    return res.status(200).json({ transcripts });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/transcripts/meetings/:meetingId
router.post('/meetings/:meetingId', async (req, res) => {
  try {
    const { meetingId } = req.params;
    const { ownerEmail, text } = req.body;

    if (!text || !String(text).trim()) {
      return res.status(400).json({ message: 'text is required' });
    }

    const transcript = await Transcript.create({
      meetingId,
      ownerEmail: ownerEmail || '',
      text: String(text),
    });

    return res.status(201).json({ transcript });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/transcripts/meetings/:meetingId
router.get('/meetings/:meetingId', async (req, res) => {
  try {
    const { meetingId } = req.params;
    const { ownerEmail } = req.query;

    const filter = { meetingId };
    if (ownerEmail) filter.ownerEmail = ownerEmail;

    const transcripts = await Transcript.find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('meetingId', 'title ownerEmail ownerRole');

    return res.status(200).json({ transcripts });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;

