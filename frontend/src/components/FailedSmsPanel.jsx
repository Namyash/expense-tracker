import { useState, useEffect } from 'react';
import { getFailedSms } from '../services/api';

export default function FailedSmsPanel() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await getFailedSms({ resolved: false });
      setData(res.failed);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (!data.length && !loading) return null;

  return (
    <div style={{
      background: '#1e293b',
      border: '1px solid #7f1d1d',
      borderRadius: 10,
      padding: 16,
      marginBottom: 20,
    }}>
      <div style={{ color: '#fca5a5', fontWeight: 600, marginBottom: 12 }}>
        ⚠️ Failed SMS ({data.length} unresolved)
      </div>
      {loading ? (
        <div style={{ color: '#64748b' }}>Loading...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {data.map(f => (
            <div key={f.id} style={{
              background: '#0f172a',
              border: '1px solid #334155',
              borderRadius: 6,
              padding: '8px 12px',
            }}>
              <div style={{ fontSize: 11, color: '#ef4444', marginBottom: 4 }}>Reason: {f.reason}</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>{f.raw_sms}</div>
              <div style={{ fontSize: 10, color: '#475569', marginTop: 4 }}>
                {new Date(f.created_at).toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
