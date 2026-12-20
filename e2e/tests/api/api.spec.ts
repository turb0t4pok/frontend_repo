import { test, expect } from '@playwright/test';

// Пути взяты из src/api/kvitok.js
const P = {
  health: '/health',
  trips: '/trips',
  login: '/login',
  me: '/users/me',
  tickets: '/tickets',
};
const email = process.env.TEST_EMAIL ?? 'test.user@example.com';

async function token(request: any): Promise<string> {
  const r = await request.post(P.login, { data: { email } });
  const j = await r.json();
  return j.token ?? j.access_token ?? j.accessToken;
}

test.describe('API', () => {
  test('API-01 GET /health -> 200', async ({ request }) => {
    expect((await request.get(P.health)).status()).toBe(200);
  });

  test('API-02 GET /trips -> 200 и массив', async ({ request }) => {
    const r = await request.get(P.trips);
    expect(r.status()).toBe(200);
    const j = await r.json();
    expect(Array.isArray(j.items ?? j)).toBe(true);
  });

  test('API-03 фильтр по направлению', async ({ request }) => {
    const r = await request.get(P.trips, { params: { from: 'Минск', to: 'Витебск' } });
    expect(r.ok()).toBe(true);
  });

  test('API-04 фильтр maxPrice=0 возвращает пустой список или 200', async ({ request }) => {
    const r = await request.get(P.trips, { params: { maxPrice: 0 } });
    expect(r.ok()).toBe(true);
  });

  test('API-05 места несуществующего рейса -> 404', async ({ request }) => {
    expect((await request.get(`${P.trips}/999999999/seats`)).status()).toBe(404);
  });

  test('API-06 некорректный id рейса -> 422/400/404', async ({ request }) => {
    const r = await request.get(`${P.trips}/abc/seats`);
    expect([400, 404, 422]).toContain(r.status());
  });

  test('API-07 login валидным e-mail -> токен', async ({ request }) => {
    expect(await token(request)).toBeTruthy();
  });

  test('API-08 login без e-mail -> 422/400', async ({ request }) => {
    const r = await request.post(P.login, { data: {} });
    expect([400, 422]).toContain(r.status());
  });

  test('API-09 билеты без токена -> 401', async ({ request }) => {
    expect((await request.get(P.tickets)).status()).toBe(401);
  });

  test('API-10 билеты с токеном -> 200', async ({ request }) => {
    const t = await token(request);
    const r = await request.get(P.tickets, { headers: { Authorization: `Bearer ${t}` } });
    expect(r.status()).toBe(200);
  });

  test('API-11 /users/me с токеном -> 200', async ({ request }) => {
    const t = await token(request);
    const r = await request.get(P.me, { headers: { Authorization: `Bearer ${t}` } });
    expect(r.status()).toBe(200);
  });

  test('API-12 невалидный токен -> 401', async ({ request }) => {
    const r = await request.get(P.tickets, { headers: { Authorization: 'Bearer invalid' } });
    expect(r.status()).toBe(401);
  });

  test('API-13 повторный возврат несуществующего билета даёт одинаковый ответ', async ({ request }) => {
    const t = await token(request);
    const h = { Authorization: `Bearer ${t}` };
    const a = await request.post(`${P.tickets}/999999999/refund`, { headers: h });
    const b = await request.post(`${P.tickets}/999999999/refund`, { headers: h });
    expect(a.status()).toBe(b.status());
    expect(a.status()).toBeGreaterThanOrEqual(400);
  });
});
