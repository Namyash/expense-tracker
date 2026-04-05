import { useState } from 'react';
import ConfidenceBadge from './ConfidenceBadge';
import StatusBadge from './StatusBadge';
import { markReviewed } from '../services/api';

const COL_STYLE = {
  padding: '10px 12px',
  borderBottom: '1px solid #1e293b',
  textAlign: 'left',
};

const TH_STYLE = {
  ...COL_STYLE,
  color: '#94a3b8',
  fontWeight: 600,
  fontSize: 11,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  background: '#131f30',
  position: 'sticky',
  top: 0,
  zIndex: 1,
};

export default function TransactionTable({ transactions, onRefetch }) {
  const [reviewing, setReviewing] = useState(null);

  async function handleMarkReviewed(id) {
    setReviewing(id);
    try {
      await markReviewed(id);
      onRefetch();
    } finally {
      setReviewing(null);
    }
  }

  if (!transactions.length) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: '#475569' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
        <div>No transactions found</div>
        <div style={{ fontSize: 12, marginTop: 6 }}>Send an SMS from your Android device to get started</div>
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800 }}>
        <thead>
          <tr>
            {['Date & Time', 'Bank', 'Type', 'Amount', 'Confidence', 'Status', 'Raw SMS', 'Action'].map(h => (
              <th key={h} style={TH_STYLE}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {transactions.map((t, i) => (
            <tr
              key={t.id}
              style={{
                background: i % 2 === 0 ? '#1e293b' : '#1a2840',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#273449'}
              onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? '#1e293b' : '#1a2840'}
            >
              <td style={COL_STYLE}>
                <div style={{ fontSize: 12, color: '#f1f5f9' }}>
                  {new Date(t.created_at).toLocaleDateString('en-IN')}
                </div>
                <div style={{ fontSize: 11, color: '#64748b' }}>
                  {new Date(t.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </td>
              <td style={COL_STYLE}>
                <span style={{
                  background: '#1e3a5f',
                  color: '#93c5fd',
                  padding: '2px 8px',
                  borderRadius: 6,
                  fontSize: 11,
                  fontWeight: 600
                }}>{t.bank_name}</span>
              </td>
              <td style={COL_STYLE}>
                <span style={{
                  color: t.transaction_type === 'debit' ? '#ef4444' : '#22c55e',
                  fontWeight: 700,
                  fontSize: 13,
                  textTransform: 'uppercase',
                }}>
                  {t.transaction_type === 'debit' ? '↓ DEBIT' : '↑ CREDIT'}
                </span>
              </td>
              <td style={{ ...COL_STYLE, fontVariantNumeric: 'tabular-nums' }}>
                <span style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: t.transaction_type === 'debit' ? '#fca5a5' : '#86efac'
                }}>
                  ₹{parseFloat(t.amount_rupees).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </td>
              <td style={COL_STYLE}>
                <ConfidenceBadge score={t.confidence_score} />
              </td>
              <td style={COL_STYLE}>
                <StatusBadge status={t.status} />
              </td>
              <td style={{ ...COL_STYLE, maxWidth: 220 }}>
                <div style={{
                  fontSize: 11,
                  color: '#64748b',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: 220
                }} title={t.raw_sms}>
                  {t.raw_sms}
                </div>
              </td>
              <td style={COL_STYLE}>
                {t.status !== 'reviewed' && (
                  <button
                    onClick={() => handleMarkReviewed(t.id)}
                    disabled={reviewing === t.id}
                    style={{
                      background: 'transparent',
                      border: '1px solid #334155',
                      color: '#94a3b8',
                      padding: '3px 8px',
                      borderRadius: 4,
                      fontSize: 11,
                      opacity: reviewing === t.id ? 0.5 : 1,
                    }}
                  >
                    {reviewing === t.id ? '...' : 'Review'}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
