const express = require('express');
const router = express.Router();
const { extractAndStore } = require('../services/extractionPipeline');
const logger = require('../services/logger');

/**
 * POST /api/extract
 * Body: { raw_sms: string, sender?: string, timestamp?: string }
 */
router.post('/', async (req, res) => {
  const { raw_sms, sender = '', timestamp } = req.body;

  if (!raw_sms || typeof raw_sms !== 'string' || raw_sms.trim().length === 0) {
    return res.status(400).json({ success: false, error: 'raw_sms is required and must be a non-empty string' });
  }

  const smsTimestamp = timestamp && !isNaN(Date.parse(timestamp))
    ? new Date(timestamp).toISOString()
    : new Date().toISOString();

  try {
    const result = await extractAndStore(raw_sms.trim(), sender.trim(), smsTimestamp);

    if (result.success) {
      return res.status(201).json({ success: true, ...result });
    }

    // Non-error failures (duplicate, extraction failed)
    const statusCode = result.reason === 'duplicate' ? 200 : 422;
    return res.status(statusCode).json({ success: false, ...result });

  } catch (err) {
    logger.error('route:extract', 'Unexpected error', { error: err.message, stack: err.stack });
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

module.exports = router;
