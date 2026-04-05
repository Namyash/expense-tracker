import { useState } from 'react';
import { useTransactions } from './hooks/useTransactions';
import TransactionTable from './components/TransactionTable';
import Filters from './components/Filters';
import SummaryCards from './components/SummaryCards';
import TestSmsModal from './components/TestSmsModal';
import FailedSmsPanel from './components/FailedSmsPanel';

const LIMIT = 50;

export default function App() {
  const [filters, setFilters] = useState({ limit: LIMIT, offset: 0 });
  const [showTest, setShowTest] = useState(false);
  const { transactions, total, loading, error, refetch } = useTransactions(filters);

  const page = Math.floor(filters.offset / LIMIT) + 1;
  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a' }}>
      {/* Header */}
      <header style={{
        background: '#1e293b',
        borderBottom: '1px solid #334155',
        padding: '14px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 22 }}>💳</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>Finance Transaction Tracker</div>
            <div style={{ color: '#64748b', fontSize: 11 }}>SMS-powered • Regex + AI extraction</div>
          </div>
        </div>
        <button
          onClick={() => setShowTest(true)}
          style={{
            background: '#2563eb',
            color: '#fff',
            border: 'none',
            padding: '8px 16px',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          + Test SMS
        </button>
      </header>

      <main style={{ padding: '20px 24px', maxWidth: 1400, margin: '0 auto' }}>
        {/* Summary */}
        <SummaryCards transactions={transactions} />

        {/* Failed SMS panel */}
        <FailedSmsPanel />

        {/* Filters + Table */}
        <div style={{
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: 10,
          overflow: 'hidden',
        }}>
          {/* Toolbar */}
          <div style={{
            padding: '14px 16px',
            borderBottom: '1px solid #334155',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
          }}>
            <Filters filters={filters} onChange={setFilters} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ color: '#475569', fontSize: 12 }}>
                {total} transaction{total !== 1 ? 's' : ''}
              </span>
              <button
                onClick={refetch}
                style={{
                  background: 'transparent',
                  border: '1px solid #334155',
                  color: '#94a3b8',
                  padding: '5px 10px',
                  borderRadius: 6,
                  fontSize: 12,
                }}
              >
                {loading ? '↻ Loading...' : '↻ Refresh'}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{ padding: 16, color: '#fca5a5', background: '#450a0a', fontSize: 13 }}>
              ❌ {error} — Is the backend running on port 3000?
            </div>
          )}

          {/* Table */}
          <TransactionTable transactions={transactions} onRefetch={refetch} />

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{
              padding: '12px 16px',
              borderTop: '1px solid #334155',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 12,
            }}>
              <button
                disabled={page <= 1}
                onClick={() => setFilters(f => ({ ...f, offset: f.offset - LIMIT }))}
                style={{
                  background: '#0f172a', border: '1px solid #334155', color: '#94a3b8',
                  padding: '5px 12px', borderRadius: 6, fontSize: 12,
                  opacity: page <= 1 ? 0.4 : 1,
                }}
              >← Prev</button>
              <span style={{ color: '#64748b', fontSize: 12 }}>Page {page} / {totalPages}</span>
              <button
                disabled={page >= totalPages}
                onClick={() => setFilters(f => ({ ...f, offset: f.offset + LIMIT }))}
                style={{
                  background: '#0f172a', border: '1px solid #334155', color: '#94a3b8',
                  padding: '5px 12px', borderRadius: 6, fontSize: 12,
                  opacity: page >= totalPages ? 0.4 : 1,
                }}
              >Next →</button>
            </div>
          )}
        </div>
      </main>

      {showTest && (
        <TestSmsModal
          onClose={() => setShowTest(false)}
          onSuccess={() => { setShowTest(false); refetch(); }}
        />
      )}
    </div>
  );
}
