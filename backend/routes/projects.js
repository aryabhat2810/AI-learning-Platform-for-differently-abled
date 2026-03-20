const express = require('express');

const Project = require('../models/Project');

const router = express.Router();

// GET /api/projects (or /api/items alias)
router.get('/', async (_req, res) => {
  const projects = await Project.find().sort({ createdAt: -1 });
  return res.status(200).json({ projects });
});

// POST /api/projects (or /api/items alias)
router.post('/', async (req, res) => {
  try {
    const { title, description, ownerEmail, ownerRole } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'title is required' });
    }

    const project = await Project.create({
      title,
      description: description || '',
      ownerEmail: ownerEmail || '',
      ownerRole: ownerRole || '',
    });

    return res.status(201).json({
      message: 'Project created!',
      project,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;

