function Card({ title, value, sub, color }) {
  return (
    <div style={{
      background: '#1e293b',
      border: '1px solid #334155',
      borderRadius: 10,
      padding: '16px 20px',
      minWidth: 150,
      flex: 1,
    }}>
      <div style={{ color: '#64748b', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{title}</div>
      <div style={{ color: color || '#f1f5f9', fontSize: 22, fontWeight: 700, marginTop: 6 }}>{value}</div>
      {sub && <div style={{ color: '#475569', fontSize: 11, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

export default function SummaryCards({ transactions }) {
  const debits = transactions.filter(t => t.transaction_type === 'debit');
  const credits = transactions.filter(t => t.transaction_type === 'credit');

  const totalDebit = debits.reduce((s, t) => s + t.amount, 0);
  const totalCredit = credits.reduce((s, t) => s + t.amount, 0);
  const net = totalCredit - totalDebit;

  function fmt(paise) {
    return '₹' + (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 });
  }

  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
      <Card title="Total Transactions" value={transactions.length} sub="in current view" />
      <Card title="Total Debits" value={fmt(totalDebit)} sub={`${debits.length} transactions`} color="#fca5a5" />
      <Card title="Total Credits" value={fmt(totalCredit)} sub={`${credits.length} transactions`} color="#86efac" />
      <Card
        title="Net Balance"
        value={fmt(Math.abs(net))}
        sub={net >= 0 ? 'net credit' : 'net debit'}
        color={net >= 0 ? '#86efac' : '#fca5a5'}
      />
    </div>
  );
}
