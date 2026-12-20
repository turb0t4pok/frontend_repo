import { test, expect } from '@playwright/test';

// Пути эндпоинтов сверьте со Swagger: <API_URL>/docs
const P = { trips: '/trips', login: '/auth/login', tickets: '/tickets', me: '/me' };
const email = process.env.TEST_EMAIL ?? 'test.user@example.com';

async function token(request: any): Promise<string> {
  const r = await request.post(P.login, { data: { email } });
  const j = await r.json();
  return j.token ?? j.access_token;
}

test.describe('API', () => {
  test('API-01 GET trips -> 200 и массив', async ({ request }) => {
    const r = await request.get(P.trips);
    expect(r.status()).toBe(200);
    const j = await r.json();
    expect(Array.isArray(j.items ?? j)).toBe(true);
  });

  test('API-02 фильтр по направлению', async ({ request }) => {
    const r = await request.get(P.trips, { params: { from: 'Минск', to: 'Витебск' } });
    expect(r.ok()).toBe(true);
  });

  test('API-03 пагинация limit=1', async ({ request }) => {
    const r = await request.get(P.trips, { params: { limit: 1 } });
    const j = await r.json();
    expect((j.items ?? j).length).toBeLessThanOrEqual(1);
  });

  test('API-04 несуществующий рейс -> 404', async ({ request }) => {
    expect((await request.get(`${P.trips}/00000000-none`)).status()).toBe(404);
  });

  test('API-05 некорректный параметр -> 422/400', async ({ request }) => {
    const r = await request.get(P.trips, { params: { limit: 'abc' } });
    expect([400, 422]).toContain(r.status());
  });

  test('API-06 login валидным e-mail -> токен', async ({ request }) => {
    expect(await token(request)).toBeTruthy();
  });

  test('API-07 login без e-mail -> 422/400', async ({ request }) => {
    const r = await request.post(P.login, { data: {} });
    expect([400, 422]).toContain(r.status());
  });

  test('API-08 билеты без токена -> 401', async ({ request }) => {
    expect((await request.get(P.tickets)).status()).toBe(401);
  });

  test('API-09 билеты с токеном -> 200', async ({ request }) => {
    const t = await token(request);
    const r = await request.get(P.tickets, { headers: { Authorization: `Bearer ${t}` } });
    expect(r.status()).toBe(200);
  });

  test('API-10 невалидный токен -> 401', async ({ request }) => {
    const r = await request.get(P.tickets, { headers: { Authorization: 'Bearer invalid' } });
    expect(r.status()).toBe(401);
  });

  test('API-11 повторный возврат несуществующего билета идемпотентен (404)', async ({ request }) => {
    const t = await token(request);
    const h = { Authorization: `Bearer ${t}` };
    const a = await request.post(`${P.tickets}/none/refund`, { headers: h });
    const b = await request.post(`${P.tickets}/none/refund`, { headers: h });
    expect(a.status()).toBe(b.status());
  });
});
