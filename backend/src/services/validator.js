/**
 * Validates extracted transaction data.
 * Pure function — testable without mocking.
 */

const MIN_AMOUNT_PAISE = 100;        // ₹1
const MAX_AMOUNT_PAISE = 50000000;   // ₹5,00,000

/**
 * @param {{ amount, transactionType, bankName }} data
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validate({ amount, transactionType, bankName }) {
  const errors = [];

  if (typeof amount !== 'number' || !Number.isInteger(amount)) {
    errors.push('amount must be an integer in paise');
  } else if (amount < MIN_AMOUNT_PAISE) {
    errors.push(`amount too small: ₹${(amount / 100).toFixed(2)} (min ₹1)`);
  } else if (amount > MAX_AMOUNT_PAISE) {
    errors.push(`amount too large: ₹${(amount / 100).toFixed(2)} (max ₹5,00,000)`);
  }

  if (!transactionType || !['debit', 'credit'].includes(transactionType)) {
    errors.push(`transaction_type must be 'debit' or 'credit', got: ${transactionType}`);
  }

  if (!bankName || typeof bankName !== 'string' || bankName.trim().length === 0) {
    errors.push('bank_name / service name is required');
  }

  return { valid: errors.length === 0, errors };
}

module.exports = { validate };
