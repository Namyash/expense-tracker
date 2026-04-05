const STATUS_STYLES = {
  extracted: { bg: '#14532d', color: '#86efac', label: '✅ Extracted' },
  pending:   { bg: '#1e3a5f', color: '#93c5fd', label: '⏳ Pending' },
  failed:    { bg: '#450a0a', color: '#fca5a5', label: '❌ Failed' },
  reviewed:  { bg: '#312e81', color: '#c4b5fd', label: '👁 Reviewed' },
};

export default function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.pending;
  return (
    <span style={{
      background: s.bg,
      color: s.color,
      padding: '2px 8px',
      borderRadius: 12,
      fontSize: 11,
      fontWeight: 600,
      whiteSpace: 'nowrap'
    }}>
      {s.label}
    </span>
  );
}
