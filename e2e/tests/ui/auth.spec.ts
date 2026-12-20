import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { ProfilePage } from '../../pages/ProfilePage';
import { TicketsPage } from '../../pages/TicketsPage';
import { BAD_EMAILS } from '../../fixtures/data';

const EMAIL = process.env.TEST_EMAIL ?? 'test.user@example.com';
const hasToken = (page: import('@playwright/test').Page) =>
  page.evaluate(() => {
    const raw = localStorage.getItem('kvitok.auth');
    if (!raw) return false;
    try { return Boolean(JSON.parse(raw)?.token); } catch { return true; }
  });

test.describe('Регистрация и вход', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('AUTH-01 страница входа содержит поле e-mail и кнопку', async ({ page }) => {
    const login = await new LoginPage(page).open();
    await expect(login.email).toBeVisible();
    await expect(login.submit).toBeVisible();
  });

  test('AUTH-02 успешный вход демо-пользователем', async ({ page }) => {
    const login = await new LoginPage(page).open();
    await login.loginWith(EMAIL);
    await expect(page).not.toHaveURL(/#\/login/);
    await expect.poll(() => hasToken(page)).toBe(true);
  });

  for (const bad of BAD_EMAILS) {
    test(`AUTH-03 некорректный e-mail "${bad}" не пускает`, async ({ page }) => {
      const login = await new LoginPage(page).open();
      await login.loginWith(bad);
      await expect(page).toHaveURL(/#\/login/);
    });
  }

  test('AUTH-04 гость на /tickets видит приглашение войти', async ({ page }) => {
    const tickets = await new TicketsPage(page).open();
    await expect(tickets.guestLoginLink).toBeVisible();
  });

  test('AUTH-05 выход из профиля очищает токен', async ({ page }) => {
    const login = await new LoginPage(page).open();
    await login.loginWith(EMAIL);
    await expect.poll(() => hasToken(page)).toBe(true);
    const profile = await new ProfilePage(page).open();
    await profile.logout.click();
    await expect.poll(() => hasToken(page)).toBe(false);
  });

  test('AUTH-06 гость на /checkout перенаправляется на вход', async ({ page }) => {
    await page.goto('/#/checkout');
    await expect(page).toHaveURL(/#\/login/);
  });
});
