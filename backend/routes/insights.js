const express = require('express');

const Insight = require('../models/Insight');
const Transcript = require('../models/Transcript');
const Task = require('../models/Task');

const router = express.Router();

function generateSummaryAndActions(text) {
  const cleaned = String(text || '').trim();
  if (!cleaned) {
    return {
      summary: 'No transcript available yet.',
      actionItems: ['Add a transcript first to generate insights.'],
    };
  }

  // Naive sentence extraction for a functional MVP
  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const summary = sentences.slice(0, 2).join(' ');

  // Naive action-item detection: lines containing task/action/next
  const lines = cleaned.split('\n').map((l) => l.trim()).filter(Boolean);
  const actionItems = lines
    .filter((l) => /(task|action|next|todo|assignment)/i.test(l))
    .slice(0, 5)
    .map((l) => l.replace(/^[-*]\s*/, ''));

  if (actionItems.length === 0) {
    return {
      summary: summary || cleaned.slice(0, 200),
      actionItems: ['Review the transcript and identify next steps.'],
    };
  }

  return { summary: summary || cleaned.slice(0, 200), actionItems };
}

// POST /api/meetings/:meetingId/insights
router.post('/:meetingId/insights', async (req, res) => {
  try {
    const { meetingId } = req.params;
    const { ownerEmail, ownerRole } = req.body;

    const latestTranscript = await Transcript.findOne({ meetingId })
      .sort({ createdAt: -1 })
      .lean();

    if (!latestTranscript) {
      return res.status(400).json({ message: 'No transcript found for this meeting.' });
    }

    const { summary, actionItems } = generateSummaryAndActions(latestTranscript.text);

    const insight = await Insight.create({
      meetingId,
      createdByEmail: ownerEmail || '',
      summary,
      actionItems,
    });

    // Also create tasks so the Tasks screen has real data
    const createdTasks = await Task.insertMany(
      actionItems.map((t) => ({
        meetingId,
        ownerEmail: ownerEmail || '',
        createdByRole: ownerRole || '',
        text: t,
        status: 'open',
      }))
    );

    return res.status(201).json({ insight, tasksCreated: createdTasks.length });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/meetings/:meetingId/insights
router.get('/:meetingId/insights', async (req, res) => {
  try {
    const { meetingId } = req.params;

    const insight = await Insight.findOne({ meetingId })
      .sort({ createdAt: -1 })
      .populate('meetingId', 'title ownerEmail ownerRole');

    return res.status(200).json({ insight });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;

