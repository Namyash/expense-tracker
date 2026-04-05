const { getDb } = require('./schema');
const { v4: uuidv4 } = require('uuid');

function insertTransaction({ rawSms, amount, transactionType, bankName, extractionMethod, confidenceScore, status, smsHash, errorReason, llmUsed }) {
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO transactions (id, raw_sms, amount, transaction_type, bank_name, extraction_method, confidence_score, status, sms_hash, parsed_at, created_at, updated_at, error_reason, llm_used)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, rawSms, amount, transactionType, bankName, extractionMethod, confidenceScore, status || 'extracted', smsHash, now, now, now, errorReason || null, llmUsed || null);

  return id;
}

function findByHash(smsHash, windowMinutes = 5) {
  const db = getDb();
  const windowMs = windowMinutes * 60 * 1000;
  const since = new Date(Date.now() - windowMs).toISOString();

  return db.prepare(`
    SELECT * FROM transactions WHERE sms_hash = ? AND created_at > ?
  `).get(smsHash, since);
}

function getTransactions({ limit = 50, offset = 0, status, bank, startDate, endDate } = {}) {
  const db = getDb();
  let where = [];
  let params = [];

  if (status) { where.push('status = ?'); params.push(status); }
  if (bank) { where.push('bank_name = ?'); params.push(bank); }
  if (startDate) { where.push('created_at >= ?'); params.push(startDate); }
  if (endDate) { where.push('created_at <= ?'); params.push(endDate); }

  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const total = db.prepare(`SELECT COUNT(*) as count FROM transactions ${whereClause}`).get(...params).count;
  const transactions = db.prepare(`
    SELECT * FROM transactions ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  return { transactions, total, limit, offset };
}

function getTransactionById(id) {
  return getDb().prepare('SELECT * FROM transactions WHERE id = ?').get(id);
}

function updateTransactionStatus(id, status) {
  const db = getDb();
  db.prepare('UPDATE transactions SET status = ?, updated_at = ? WHERE id = ?')
    .run(status, new Date().toISOString(), id);
}

module.exports = { insertTransaction, findByHash, getTransactions, getTransactionById, updateTransactionStatus };
