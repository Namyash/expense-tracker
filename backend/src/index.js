require('dotenv').config({ override: true });
const express = require('express');
const cors = require('cors');
const { getDb } = require('./db/schema');
const logger = require('./services/logger');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Request logging
app.use((req, res, next) => {
  logger.info('http', `${req.method} ${req.path}`, { query: req.query });
  next();
});

// Routes
app.use('/api/extract', require('./routes/extract'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/failed-sms', require('./routes/failedSms'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  logger.error('app', 'Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({ error: 'Internal server error' });
});

// Initialize DB on startup
try {
  getDb();
  logger.info('app', 'Database initialized');
} catch (err) {
  logger.error('app', 'Database initialization failed', { error: err.message });
  process.exit(1);
}

app.listen(PORT, () => {
  logger.info('app', `Server running on port ${PORT}`, { nodeEnv: process.env.NODE_ENV });
});

module.exports = app;
