import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { TicketsPage } from '../../pages/TicketsPage';
import { BAD_EMAILS } from '../../fixtures/data';

const EMAIL = process.env.TEST_EMAIL ?? 'test.user@example.com';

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
    await expect.poll(() => page.evaluate(() => localStorage.getItem('kvitok.auth'))).toBeTruthy();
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

  test('AUTH-05 выход очищает токен', async ({ page }) => {
    const login = await new LoginPage(page).open();
    await login.loginWith(EMAIL);
    await expect.poll(() => page.evaluate(() => localStorage.getItem('kvitok.auth'))).toBeTruthy();
    await login.open();
    await login.logout.click();
    await expect.poll(() => page.evaluate(() => localStorage.getItem('kvitok.auth'))).toBeNull();
  });

  test('AUTH-06 гость на /checkout перенаправляется на вход', async ({ page }) => {
    await page.goto('/#/checkout');
    await expect(page).toHaveURL(/#\/login/);
  });
});
