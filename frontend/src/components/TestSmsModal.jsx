import { useState } from 'react';
import { extractSms } from '../services/api';

const SAMPLE_SMS = [
  { label: 'HDFC Debit', sms: 'Dear Customer, Rs.5,000 debited from your HDFC Bank A/c XX1234 on 05-04-2026. Bal: Rs.45,231.50' },
  { label: 'SBI Credit', sms: 'Your SBI a/c XXXX5678 credited Rs. 15,000.00 on 05/04/2026. Avl. bal. is Rs.60,000.00.' },
  { label: 'ICICI Debit', sms: 'ICICI Bank: Rs 2,500 debited from a/c XX9012 on 05-Apr-26. Info: AMAZON' },
  { label: 'Axis Credit', sms: 'INR 8,000 credited to your Axis Bank A/c ending 3456 on 05-04-2026.' },
];

export default function TestSmsModal({ onClose, onSuccess }) {
  const [rawSms, setRawSms] = useState('');
  const [sender, setSender] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!rawSms.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const res = await extractSms(rawSms, sender);
      setResult(res);
      if (res.success) onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const overlay = {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
  };
  const modal = {
    background: '#1e293b', border: '1px solid #334155', borderRadius: 12,
    padding: 24, width: '100%', maxWidth: 560,
  };
  const label = { display: 'block', marginBottom: 6, color: '#94a3b8', fontSize: 12, fontWeight: 600 };
  const input = {
    width: '100%', background: '#0f172a', border: '1px solid #334155',
    color: '#f1f5f9', padding: '8px 12px', borderRadius: 6, fontSize: 13,
  };

  return (
    <div style={overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={modal}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontSize: 16 }}>Test SMS Extraction</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 20 }}>×</button>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ ...label }}>Quick samples:</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {SAMPLE_SMS.map(s => (
              <button key={s.label} onClick={() => setRawSms(s.sms)} style={{
                background: '#0f172a', border: '1px solid #334155', color: '#93c5fd',
                padding: '4px 10px', borderRadius: 6, fontSize: 11,
              }}>{s.label}</button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 14 }}>
            <label style={label}>Sender ID (optional)</label>
            <input style={input} value={sender} onChange={e => setSender(e.target.value)} placeholder="e.g. HDFCBK" />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={label}>SMS Body *</label>
            <textarea
              style={{ ...input, height: 100, resize: 'vertical' }}
              value={rawSms}
              onChange={e => setRawSms(e.target.value)}
              placeholder="Paste bank SMS here..."
              required
            />
          </div>

          <button type="submit" disabled={loading || !rawSms.trim()} style={{
            background: '#2563eb', color: '#fff', border: 'none',
            padding: '8px 20px', borderRadius: 6, fontSize: 13, fontWeight: 600,
            opacity: loading || !rawSms.trim() ? 0.6 : 1, width: '100%',
          }}>
            {loading ? 'Extracting...' : 'Extract Transaction'}
          </button>
        </form>

        {result && (
          <div style={{
            marginTop: 16,
            padding: 12,
            background: result.success ? '#14532d' : '#450a0a',
            border: `1px solid ${result.success ? '#166534' : '#7f1d1d'}`,
            borderRadius: 6,
            fontSize: 12,
          }}>
            {result.success ? (
              <>
                <div style={{ color: '#86efac', fontWeight: 600, marginBottom: 6 }}>✅ Extracted Successfully</div>
                <div>Bank: <strong>{result.extracted.bankName}</strong></div>
                <div>Amount: <strong>₹{parseFloat(result.extracted.amountRupees).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>
                <div>Type: <strong style={{ color: result.extracted.transactionType === 'debit' ? '#fca5a5' : '#86efac' }}>{result.extracted.transactionType.toUpperCase()}</strong></div>
                <div>Confidence: <strong>{Math.round(result.extracted.confidenceScore * 100)}%</strong> (AI · {result.extracted.llmUsed || 'llama3'})</div>
              </>
            ) : (
              <div style={{ color: '#fca5a5' }}>
                {result.reason === 'duplicate' ? '⚠️ Duplicate transaction detected' : `❌ ${result.reason || 'Extraction failed'}`}
              </div>
            )}
          </div>
        )}

        {error && (
          <div style={{ marginTop: 16, padding: 12, background: '#450a0a', border: '1px solid #7f1d1d', borderRadius: 6, color: '#fca5a5', fontSize: 12 }}>
            ❌ Error: {error}
          </div>
        )}
      </div>
    </div>
  );
}
