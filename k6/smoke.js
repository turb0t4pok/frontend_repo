import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 5,
  duration: '30s',
  thresholds: { http_req_failed: ['rate<0.01'], http_req_duration: ['p(95)<1500'] },
};
const BASE = __ENV.API_URL || 'https://hci-10-backend-api-group-2.onrender.com';

export default function () {
  const r = http.get(`${BASE}/trips?from=Минск&to=Витебск`);
  check(r, { 'status 200': (x) => x.status === 200 });
  sleep(1);
}
