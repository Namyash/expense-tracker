const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, '../../data/transactions.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      raw_sms TEXT NOT NULL,
      amount INTEGER NOT NULL,
      transaction_type TEXT NOT NULL CHECK (transaction_type IN ('debit', 'credit')),
      bank_name TEXT NOT NULL,
      extraction_method TEXT NOT NULL DEFAULT 'llm',
      confidence_score REAL CHECK (confidence_score BETWEEN 0.0 AND 1.0),
      status TEXT NOT NULL DEFAULT 'extracted' CHECK (status IN ('pending', 'extracted', 'failed', 'reviewed')),
      sms_hash TEXT,
      parsed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      error_reason TEXT,
      llm_used TEXT
    );

    CREATE TABLE IF NOT EXISTS banks (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      regex_pattern TEXT NOT NULL,
      keywords TEXT
    );

    CREATE TABLE IF NOT EXISTS failed_sms (
      id TEXT PRIMARY KEY,
      raw_sms TEXT NOT NULL,
      reason TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      resolved INTEGER DEFAULT 0,
      resolved_as_transaction_id TEXT REFERENCES transactions(id)
    );

    CREATE INDEX IF NOT EXISTS idx_transactions_bank ON transactions(bank_name);
    CREATE INDEX IF NOT EXISTS idx_transactions_created ON transactions(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
    CREATE INDEX IF NOT EXISTS idx_transactions_hash ON transactions(sms_hash);
    CREATE INDEX IF NOT EXISTS idx_failed_sms_created ON failed_sms(created_at DESC);
  `);

  seedBanks();
}

function seedBanks() {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO banks (id, name, regex_pattern, keywords) VALUES (?, ?, ?, ?)
  `);

  const banks = [
    [
      'bank-hdfc',
      'HDFC',
      '(?:Rs\\.?|INR|₹)\\s*([\\d,]+(?:\\.\\d{1,2})?).*?(?:(debited|credited|debit|credit)|(?:DEBIT|CREDIT))',
      JSON.stringify(['HDFC', 'hdfcbank', 'HDFC Bank'])
    ],
    [
      'bank-axis',
      'Axis',
      '(?:Rs\\.?|INR|₹)\\s*([\\d,]+(?:\\.\\d{1,2})?).*?(?:(debited|credited|debit|credit))',
      JSON.stringify(['Axis', 'AxisBank', 'Axis Bank'])
    ],
    [
      'bank-sbi',
      'SBI',
      '(?:Rs\\.?|INR|₹)\\s*([\\d,]+(?:\\.\\d{1,2})?).*?(?:(debited|credited|debit|credit)|(?:Dr\\.|Cr\\.))',
      JSON.stringify(['SBI', 'State Bank', 'SBIINB'])
    ],
    [
      'bank-icici',
      'ICICI',
      '(?:Rs\\.?|INR|₹)\\s*([\\d,]+(?:\\.\\d{1,2})?).*?(?:(debited|credited|debit|credit))',
      JSON.stringify(['ICICI', 'iMobile', 'ICICI Bank'])
    ],
    [
      'bank-kotak',
      'Kotak',
      '(?:Rs\\.?|INR|₹)\\s*([\\d,]+(?:\\.\\d{1,2})?).*?(?:(debited|credited|debit|credit|withdrawal|deposit))',
      JSON.stringify(['Kotak', 'KotakBank', 'Kotak Mahindra'])
    ],
    [
      'bank-yes',
      'Yes Bank',
      '(?:Rs\\.?|INR|₹)\\s*([\\d,]+(?:\\.\\d{1,2})?).*?(?:(debited|credited|debit|credit))',
      JSON.stringify(['YES', 'YesBank', 'Yes Bank'])
    ],
    [
      'bank-idbi',
      'IDBI',
      '(?:Rs\\.?|INR|₹)\\s*([\\d,]+(?:\\.\\d{1,2})?).*?(?:(debited|credited|debit|credit))',
      JSON.stringify(['IDBI'])
    ],
    [
      'bank-indusind',
      'IndusInd',
      '(?:Rs\\.?|INR|₹)\\s*([\\d,]+(?:\\.\\d{1,2})?).*?(?:(debited|credited|debit|credit))',
      JSON.stringify(['IndusInd', 'Indusind Bank'])
    ],
    [
      'bank-pnb',
      'PNB',
      '(?:Rs\\.?|INR|₹)\\s*([\\d,]+(?:\\.\\d{1,2})?).*?(?:(debited|credited|debit|credit|Dr\\.|Cr\\.))',
      JSON.stringify(['PNB', 'Punjab National'])
    ],
    [
      'bank-boi',
      'Bank of India',
      '(?:Rs\\.?|INR|₹)\\s*([\\d,]+(?:\\.\\d{1,2})?).*?(?:(debited|credited|debit|credit))',
      JSON.stringify(['BOI', 'Bank of India'])
    ]
  ];

  const insertMany = db.transaction((banks) => {
    for (const bank of banks) insert.run(...bank);
  });

  insertMany(banks);
}

module.exports = { getDb };
