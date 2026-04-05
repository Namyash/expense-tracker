const { getDb } = require('./schema');
const { v4: uuidv4 } = require('uuid');

function insertFailedSms(rawSms, reason) {
  const db = getDb();
  const id = uuidv4();
  db.prepare(`
    INSERT INTO failed_sms (id, raw_sms, reason) VALUES (?, ?, ?)
  `).run(id, rawSms, reason);
  return id;
}

function getFailedSms({ limit = 50, offset = 0, resolved } = {}) {
  const db = getDb();
  let where = [];
  let params = [];

  if (resolved !== undefined) { where.push('resolved = ?'); params.push(resolved ? 1 : 0); }

  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = db.prepare(`SELECT COUNT(*) as count FROM failed_sms ${whereClause}`).get(...params).count;
  const failed = db.prepare(`
    SELECT * FROM failed_sms ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  return { failed, total, limit, offset };
}

function resolveFailedSms(id, transactionId) {
  getDb().prepare(`
    UPDATE failed_sms SET resolved = 1, resolved_as_transaction_id = ? WHERE id = ?
  `).run(transactionId || null, id);
}

module.exports = { insertFailedSms, getFailedSms, resolveFailedSms };
