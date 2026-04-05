const Groq = require('groq-sdk');
const logger = require('./logger');

let groqClient = null;

function getGroqClient() {
  if (!groqClient) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY is not set');
    }
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groqClient;
}

const SYSTEM_PROMPT = `You analyze SMS messages for any money-related transactions. Respond with ONLY a JSON object, no explanation.

If the SMS mentions any movement of money — bank debit/credit, UPI payment, Paytm/PhonePe/Google Pay transfer, wallet payment, bill payment, recharge, EMI, subscription charge, cashback, refund, or ANY amount paid/received — return:
{"amount": <rupees as integer paise, e.g. 250000 for Rs 2500>, "transaction_type": <"debit" or "credit">, "bank_name": <bank, app or service name e.g. "HDFC", "Paytm", "PhonePe", "Google Pay", "Amazon Pay", "Jio", "Airtel", etc.>}

transaction_type rules:
- "debit" = money going OUT (paid, debited, spent, charged, withdrawn, transferred to someone)
- "credit" = money coming IN (received, credited, refund, cashback, transferred from someone)

If the SMS is an OTP, offer, promotional, login alert, delivery update, or has NO money amount — return:
{"not_transaction": true}

Examples:
- "Rs 2,500 debited from a/c XX9012" → {"amount": 250000, "transaction_type": "debit", "bank_name": "ICICI"}
- "You paid Rs 499 to Netflix via Paytm" → {"amount": 49900, "transaction_type": "debit", "bank_name": "Paytm"}
- "Received Rs 1,000 from Rahul via PhonePe" → {"amount": 100000, "transaction_type": "credit", "bank_name": "PhonePe"}
- "Recharge of Rs 239 successful on Airtel" → {"amount": 23900, "transaction_type": "debit", "bank_name": "Airtel"}
- "Cashback of Rs 50 credited to your Paytm wallet" → {"amount": 5000, "transaction_type": "credit", "bank_name": "Paytm"}
- "Your OTP is 123456" → {"not_transaction": true}
- "Your order has been shipped" → {"not_transaction": true}

Rules: amount = rupees × 100 as integer. Return ONLY the JSON.`;

/**
 * Parse SMS using Groq LLM.
 * @param {string} rawSms
 * @returns {{ amount, transactionType, bankName, llmUsed } | null}
 */
async function parse(rawSms) {
  const startTime = Date.now();

  try {
    const client = getGroqClient();
    const response = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Parse this SMS:\n${rawSms}` }
      ],
      temperature: 0,
      max_tokens: 150,
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0]?.message?.content;
    const latencyMs = Date.now() - startTime;

    logger.info('llmParser', 'LLM response received', { latencyMs, model: 'llama3-8b-8192' });

    if (!content) return null;

    const parsed = JSON.parse(content);

    if (parsed.not_transaction) {
      logger.info('llmParser', 'SMS is not a financial transaction');
      return { notTransaction: true };
    }

    if (parsed.error) {
      logger.warn('llmParser', 'LLM could not parse SMS', { error: parsed.error });
      return null;
    }

    const { amount, transaction_type, bank_name } = parsed;

    if (!amount || !transaction_type || !bank_name) return null;
    if (!['debit', 'credit'].includes(transaction_type)) return null;
    if (typeof amount !== 'number' || amount <= 0) return null;

    return {
      amount: Math.round(amount),
      transactionType: transaction_type,
      bankName: bank_name,
      llmUsed: 'llama-3.3-70b-versatile'
    };
  } catch (err) {
    logger.error('llmParser', 'LLM parsing failed', { error: err.message });
    return null;
  }
}

module.exports = { parse };
