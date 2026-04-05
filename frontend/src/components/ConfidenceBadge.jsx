export default function ConfidenceBadge({ score }) {
  const pct = score ? Math.round(score * 100) : 0;
  const color = pct >= 90 ? '#22c55e' : pct >= 75 ? '#f59e0b' : '#ef4444';
  const dot = pct >= 90 ? '🟢' : pct >= 75 ? '🟡' : '🔴';

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <span style={{ fontSize: 10 }}>{dot}</span>
      <span style={{ color, fontWeight: 600 }}>{pct}%</span>
      <span style={{ color: '#64748b', fontSize: 11 }}>(AI)</span>
    </span>
  );
}
