const express = require('express');

const User = require('../models/User');

const router = express.Router();

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { email, password, role, fullName } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ message: 'email, password, and role are required' });
    }

    // Keep behavior close to your UI: email is the identity, role is a profile attribute.
    const existingUser = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const newUser = new User({
      email,
      fullName: fullName || '',
      password,
      role,
    });

    await newUser.save();

    return res.status(201).json({
      message: 'Account created!',
      user: { email: newUser.email, role: newUser.role, fullName: newUser.fullName },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ message: 'email, password, and role are required' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim(), role });
    if (!user || user.password !== password) {
      return res.status(401).json({ message: 'Invalid email, password, or role' });
    }

    return res.status(200).json({
      message: 'Welcome back!',
      user: { email: user.email, role: user.role, fullName: user.fullName },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;

