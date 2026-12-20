import { test, expect } from '@playwright/test';
import { TripsPage } from '../../pages/TripsPage';
import { isApiTrips } from '../../fixtures/data';

test.describe('Состояния интерфейса', () => {
  test('ST-01 индикатор загрузки при медленном API', async ({ page }) => {
    await page.route(isApiTrips, async (route) => {
      await new Promise((r) => setTimeout(r, 2000));
      await route.continue();
    });
    const t = new TripsPage(page);
    await t.open('?from=Мінск&to=Віцебск');
    await expect(t.loading).toBeVisible();
  });

  test('ST-02 пустой список рейсов', async ({ page }) => {
    await page.route(isApiTrips, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    const t = await new TripsPage(page).open('?from=A&to=B');
    await expect(t.empty).toBeVisible();
  });

  test('ST-03 ошибка сервера 500 не ломает страницу', async ({ page }) => {
    await page.route(isApiTrips, (route) => route.fulfill({ status: 500, body: 'error' }));
    const t = new TripsPage(page);
    await t.open('?from=Мінск&to=Віцебск');
    await expect(page.getByText(/ошибк|не удалось|повторить|офлайн/i).first()).toBeVisible();
  });

  test('ST-04 офлайн: показывается офлайн-режим', async ({ page, context }) => {
    await page.goto('/#/');
    await context.setOffline(true);
    await page.evaluate(() => { window.location.hash = '#/trips?from=Мінск&to=Віцебск'; });
    await expect(page.getByText(/офлайн|нет связи/i).first()).toBeVisible();
    await context.setOffline(false);
  });
});
