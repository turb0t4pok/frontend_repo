import { test, expect } from '@playwright/test';
import { TripsPage } from '../../pages/TripsPage';

test.describe('Состояния интерфейса', () => {
  test('ST-01 индикатор загрузки при медленном API', async ({ page }) => {
    await page.route('**/trips**', async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    const t = new TripsPage(page);
    await t.open('?from=Минск&to=Витебск');
    await expect(t.loading.first()).toBeVisible();
  });

  test('ST-02 пустой список рейсов', async ({ page }) => {
    await page.route('**/trips**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    const t = await new TripsPage(page).open('?from=A&to=B');
    await expect(t.empty).toBeVisible();
  });

  test('ST-03 ошибка сервера 500 показывается пользователю', async ({ page }) => {
    await page.route('**/trips**', (route) => route.fulfill({ status: 500, body: 'error' }));
    const t = new TripsPage(page);
    await t.open('?from=Минск&to=Витебск');
    await expect(t.toast.or(page.getByText(/ошибк|не удалось|повторить/i).first())).toBeVisible();
  });

  test('ST-04 офлайн: показывается страница или баннер офлайна', async ({ page, context }) => {
    await page.goto('/#/help');
    await context.setOffline(true);
    await page.reload().catch(() => undefined);
    await expect(page.getByText(/офлайн|нет соединения|offline/i).first()).toBeVisible();
    await context.setOffline(false);
  });
});
