import { useState, useEffect, useCallback } from 'react';
import { getTransactions } from '../services/api';

export function useTransactions(filters = {}) {
  const [data, setData] = useState({ transactions: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getTransactions(filters);
      setData({ transactions: result.transactions, total: result.total });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { ...data, loading, error, refetch: fetch };
}
