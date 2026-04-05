const express = require('express');
const router = express.Router();
const { getTransactions, getTransactionById, updateTransactionStatus } = require('../db/transactionDao');
const logger = require('../services/logger');

/**
 * GET /api/transactions
 * Query: limit, offset, status, bank, startDate, endDate
 */
router.get('/', (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const offset = parseInt(req.query.offset) || 0;
    const { status, bank, startDate, endDate } = req.query;

    const result = getTransactions({ limit, offset, status, bank, startDate, endDate });

    // Format amounts for display
    const formatted = result.transactions.map(t => ({
      ...t,
      amount_rupees: (t.amount / 100).toFixed(2),
      confidence_percent: t.confidence_score ? Math.round(t.confidence_score * 100) : null
    }));

    return res.json({ success: true, ...result, transactions: formatted });
  } catch (err) {
    logger.error('route:transactions', 'Error fetching transactions', { error: err.message });
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/transactions/:id
 */
router.get('/:id', (req, res) => {
  try {
    const transaction = getTransactionById(req.params.id);
    if (!transaction) return res.status(404).json({ success: false, error: 'Transaction not found' });

    return res.json({
      success: true,
      transaction: {
        ...transaction,
        amount_rupees: (transaction.amount / 100).toFixed(2),
        confidence_percent: transaction.confidence_score ? Math.round(transaction.confidence_score * 100) : null
      }
    });
  } catch (err) {
    logger.error('route:transactions', 'Error fetching transaction', { error: err.message });
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * PATCH /api/transactions/:id/status
 * Body: { status: 'reviewed' }
 */
router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'extracted', 'failed', 'reviewed'];

  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ success: false, error: `status must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    updateTransactionStatus(req.params.id, status);
    return res.json({ success: true });
  } catch (err) {
    logger.error('route:transactions', 'Error updating status', { error: err.message });
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

module.exports = router;
