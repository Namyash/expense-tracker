const express = require('express');
const router = express.Router();
const { getFailedSms, resolveFailedSms } = require('../db/failedSmsDao');
const logger = require('../services/logger');

/**
 * GET /api/failed-sms
 * Query: limit, offset, resolved (true/false)
 */
router.get('/', (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const offset = parseInt(req.query.offset) || 0;
    const resolved = req.query.resolved === 'true' ? true : req.query.resolved === 'false' ? false : undefined;

    const result = getFailedSms({ limit, offset, resolved });
    return res.json({ success: true, ...result });
  } catch (err) {
    logger.error('route:failedSms', 'Error fetching failed SMS', { error: err.message });
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * PATCH /api/failed-sms/:id/resolve
 * Body: { transaction_id?: string }
 */
router.patch('/:id/resolve', (req, res) => {
  try {
    resolveFailedSms(req.params.id, req.body.transaction_id);
    return res.json({ success: true });
  } catch (err) {
    logger.error('route:failedSms', 'Error resolving failed SMS', { error: err.message });
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

module.exports = router;
