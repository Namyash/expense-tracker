const BANKS = ['', 'HDFC', 'Axis', 'SBI', 'ICICI', 'Kotak', 'Yes Bank', 'IDBI', 'IndusInd', 'PNB', 'Bank of India'];
const STATUSES = ['', 'extracted', 'pending', 'failed', 'reviewed'];

const inputStyle = {
  background: '#1e293b',
  border: '1px solid #334155',
  color: '#f1f5f9',
  padding: '6px 10px',
  borderRadius: 6,
  fontSize: 13,
  outline: 'none',
};

export default function Filters({ filters, onChange }) {
  function set(key, val) {
    onChange({ ...filters, [key]: val || undefined, offset: 0 });
  }

  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
      <select style={inputStyle} value={filters.bank || ''} onChange={e => set('bank', e.target.value)}>
        {BANKS.map(b => <option key={b} value={b}>{b || 'All Banks'}</option>)}
      </select>

      <select style={inputStyle} value={filters.status || ''} onChange={e => set('status', e.target.value)}>
        {STATUSES.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
      </select>

      <input
        type="date"
        style={inputStyle}
        value={filters.startDate || ''}
        onChange={e => set('startDate', e.target.value)}
        placeholder="From date"
      />

      <input
        type="date"
        style={inputStyle}
        value={filters.endDate || ''}
        onChange={e => set('endDate', e.target.value)}
        placeholder="To date"
      />

      {(filters.bank || filters.status || filters.startDate || filters.endDate) && (
        <button
          onClick={() => onChange({ limit: filters.limit, offset: 0 })}
          style={{
            background: 'transparent',
            border: '1px solid #475569',
            color: '#94a3b8',
            padding: '6px 12px',
            borderRadius: 6,
            fontSize: 13,
          }}
        >
          Clear
        </button>
      )}
    </div>
  );
}
