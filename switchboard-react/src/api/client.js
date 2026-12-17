// All calls to the Spring Boot backend live here. Change VITE_API_BASE in .env to point somewhere else.
const BASE = (import.meta.env.VITE_API_BASE || 'http://localhost:8080') + '/api';

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(BASE + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new Error(`Cannot reach backend at ${BASE}. Is it running?`);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
}

const json = (method, body) => ({ method, body: JSON.stringify(body) });

export const api = {
  meta: () => request('/meta'),
  status: () => request('/status'),
  history: () => request('/switch/history'),
  rows: (table, db) => request(`/data/${table}${db ? `?db=${db}` : ''}`),
  row: (table, id) => request(`/data/${table}/${id}`),
  create: (table, body) => request(`/data/${table}`, json('POST', body)),
  update: (table, id, body) => request(`/data/${table}/${id}`, json('PUT', body)),
  remove: (table, id) => request(`/data/${table}/${id}`, { method: 'DELETE' }),
  placeOrder: (body) => request('/orders/place', json('POST', body)),
  switchDb: (full) => request(`/switch${full ? '?full=true' : ''}`, { method: 'POST' }),
};
