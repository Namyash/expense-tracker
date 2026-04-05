/**
 * Extraction pipeline — LLM only (Groq).
 * No regex. Every SMS is sent to the LLM which decides:
 *   1. Is this a financial transaction?
 *   2. If yes, extract amount / type / bank.
 * Then: validate → dedup → store (or quarantine).
 */

const llmParser = require('./llmParser');
const { validate } = require('./validator');
const { isDuplicate, generateHash } = require('./deduplicator');
const { insertTransaction } = require('../db/transactionDao');
const { insertFailedSms } = require('../db/failedSmsDao');
const logger = require('./logger');

async function extractAndStore(rawSms, sender = '', timestamp = new Date().toISOString()) {
  logger.info('pipeline', 'Processing SMS', { sender, snippet: rawSms.substring(0, 60) });

  // --- Step 1: LLM detection + extraction ---
  let llmResult;
  try {
    llmResult = await llmParser.parse(rawSms);
  } catch (err) {
    logger.error('pipeline', 'LLM error', { error: err.message });
    await quarantine(rawSms, `LLM error: ${err.message}`);
    return { success: false, reason: 'llm_error', error: err.message };
  }

  // LLM decided this is not a transaction (OTP, offer, etc.)
  if (!llmResult || llmResult.notTransaction) {
    logger.info('pipeline', 'Not a financial transaction — skipping');
    return { success: false, reason: 'not_transaction' };
  }

  // LLM failed to extract fields
  if (!llmResult.amount || !llmResult.transactionType || !llmResult.bankName) {
    logger.warn('pipeline', 'LLM returned incomplete data', { llmResult });
    await quarantine(rawSms, 'LLM could not extract all required fields');
    return { success: false, reason: 'extraction_failed' };
  }

  // --- Step 2: Validate ---
  const validation = validate(llmResult);
  if (!validation.valid) {
    logger.warn('pipeline', 'Validation failed', { errors: validation.errors });
    await quarantine(rawSms, `Validation failed: ${validation.errors.join(', ')}`);
    return { success: false, reason: 'validation_failed', errors: validation.errors };
  }

  // --- Step 3: Dedup ---
  const dedupResult = isDuplicate(llmResult.amount, llmResult.bankName, timestamp);
  if (dedupResult.duplicate) {
    logger.info('pipeline', 'Duplicate detected', { existingId: dedupResult.existingId });
    return { success: false, reason: 'duplicate', existingTransactionId: dedupResult.existingId };
  }

  // --- Step 4: Store ---
  const smsHash = dedupResult.hash || generateHash(llmResult.amount, llmResult.bankName, timestamp);

  const transactionId = insertTransaction({
    rawSms,
    amount: llmResult.amount,
    transactionType: llmResult.transactionType,
    bankName: llmResult.bankName,
    extractionMethod: 'llm',
    confidenceScore: 0.90,
    status: 'extracted',
    smsHash,
    llmUsed: llmResult.llmUsed
  });

  logger.info('pipeline', 'Transaction stored', { transactionId });

  return {
    success: true,
    transactionId,
    extracted: {
      amount: llmResult.amount,
      amountRupees: llmResult.amount / 100,
      transactionType: llmResult.transactionType,
      bankName: llmResult.bankName,
      extractionMethod: 'llm',
      confidenceScore: 0.90,
      llmUsed: llmResult.llmUsed
    }
  };
}

async function quarantine(rawSms, reason) {
  try {
    const id = insertFailedSms(rawSms, reason);
    logger.info('pipeline', 'SMS quarantined', { id, reason });
  } catch (err) {
    logger.error('pipeline', 'Failed to quarantine SMS', { error: err.message });
  }
}

module.exports = { extractAndStore };
