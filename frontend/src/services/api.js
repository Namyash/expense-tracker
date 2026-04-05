const BASE_URL = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export async function getTransactions(params = {}) {
  const qs = new URLSearchParams();
  if (params.limit) qs.set('limit', params.limit);
  if (params.offset) qs.set('offset', params.offset);
  if (params.status) qs.set('status', params.status);
  if (params.bank) qs.set('bank', params.bank);
  if (params.startDate) qs.set('startDate', params.startDate);
  if (params.endDate) qs.set('endDate', params.endDate);
  return request(`/api/transactions?${qs}`);
}

export async function getFailedSms(params = {}) {
  const qs = new URLSearchParams();
  if (params.limit) qs.set('limit', params.limit);
  if (params.offset) qs.set('offset', params.offset);
  if (params.resolved !== undefined) qs.set('resolved', params.resolved);
  return request(`/api/failed-sms?${qs}`);
}

export async function extractSms(rawSms, sender = '') {
  return request('/api/extract', { method: 'POST', body: { raw_sms: rawSms, sender } });
}

export async function markReviewed(id) {
  return request(`/api/transactions/${id}/status`, { method: 'PATCH', body: { status: 'reviewed' } });
}
