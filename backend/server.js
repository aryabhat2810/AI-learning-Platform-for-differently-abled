require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const meetingRoutes = require('./routes/meetings');
const transcriptRoutes = require('./routes/transcripts');
const tasksRoutes = require('./routes/tasks');
const insightsRoutes = require('./routes/insights');

const app = express();

// 1. Middleware
app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json()); // Parses incoming JSON requests

// 2. Database Connection
async function start() {
  const MONGODB_URI = process.env.MONGODB_URI;
  const PORT = process.env.PORT;

  if (!MONGODB_URI) {
    throw new Error('Missing environment variable `MONGODB_URI`');
  }

  await mongoose
    .connect(MONGODB_URI)
    .then(() => console.log('✅ MongoDB Connected Successfully'))
    .catch((err) => {
      console.error('❌ MongoDB connection error:', err);
      throw err;
    });

  // 3. Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);

  // AI hub routes
  app.use('/api/meetings', meetingRoutes);
  app.use('/api/transcripts', transcriptRoutes);
  app.use('/api/tasks', tasksRoutes);
  app.use('/api/meetings', insightsRoutes);

  // Backward compatible alias for your existing frontend service
  app.use('/api/items', projectRoutes);

  // 4. Start Server
  app.listen(PORT || 5000, () => {
    console.log(`🚀 Server running on http://localhost:${PORT || 5000}`);
  });
}

start().catch((err) => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});
