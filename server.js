const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/subjects', require('./routes/subjectRoutes'));
app.use('/api/quizzes', require('./routes/quizRoutes'));
app.use('/api/doubts', require('./routes/doubtRoutes'));
app.use('/api/planner', require('./routes/plannerRoutes'));
app.use('/api/insights', require('./routes/insightRoutes'));
app.use('/api/gamification', require('./routes/gamificationRoutes'));

const path = require('path');

// Test Route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'RuralLearn API is healthy and running.' });
});

// // Serve frontend static assets
// app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

// // Wildcard route to serve React app for all other routes
// app.get('*', (req, res) => {
//   if (req.originalUrl.startsWith('/api')) {
//     return res.status(404).json({ message: 'API Route Not Found' });
//   }
//   res.sendFile(path.join(__dirname, '..', 'frontend', 'dist', 'index.html'));
// });

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 RuralLearn Express server is running on http://localhost:${PORT}`);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});
