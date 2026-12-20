import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 3,
  duration: '20s',
  thresholds: { http_req_failed: ['rate<0.05'], http_req_duration: ['p(95)<3000'] },
};
const BASE = (__ENV.API_URL || 'https://hci-10-backend-api-group-2.onrender.com').replace(/\/+$/, '');
const FROM = encodeURIComponent('Минск');
const TO = encodeURIComponent('Витебск');

export function setup() {
  const r = http.get(`${BASE}/health`, { timeout: '60s' });
  console.log(`warm-up /health -> ${r.status}`);
}

export default function () {
  const r = http.get(`${BASE}/trips?from=${FROM}&to=${TO}`);
  const ok = check(r, { 'trips status 200': (x) => x.status === 200 });
  if (!ok) console.log(`GET /trips -> ${r.status} ${String(r.body).slice(0, 200)}`);
  sleep(1);
}
