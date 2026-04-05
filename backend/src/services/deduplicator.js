const crypto = require('crypto');
const { findByHash } = require('../db/transactionDao');

/**
 * Generate a dedup hash for a transaction.
 * Uses: amount + bankName + timestamp floored to the minute.
 */
function generateHash(amount, bankName, timestamp) {
  const minuteTs = Math.floor(new Date(timestamp).getTime() / 60000);
  const raw = `${amount}:${bankName.toLowerCase()}:${minuteTs}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
}

/**
 * Check if this transaction is a duplicate.
 * Window: ±5 minutes.
 */
function isDuplicate(amount, bankName, timestamp) {
  // Generate hashes for current minute and adjacent minutes to handle boundary cases
  const hashes = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map(offset => {
    const offsetTs = new Date(timestamp).getTime() + offset * 60000;
    return generateHash(amount, bankName, new Date(offsetTs).toISOString());
  });

  // Use current-minute hash as the stored hash
  const primaryHash = generateHash(amount, bankName, timestamp);

  for (const hash of hashes) {
    const existing = findByHash(hash, 10);
    if (existing) return { duplicate: true, existingId: existing.id };
  }

  return { duplicate: false, hash: primaryHash };
}

module.exports = { generateHash, isDuplicate };
