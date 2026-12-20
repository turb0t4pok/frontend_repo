import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { BAD_EMAILS } from '../../fixtures/data';

test.describe('Регистрация и вход', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('AUTH-01 страница входа содержит поле e-mail и кнопку', async ({ page }) => {
    const login = await new LoginPage(page).open();
    await expect(login.email).toBeVisible();
    await expect(login.submit).toBeVisible();
  });

  test('AUTH-02 успешный вход демо-пользователем', async ({ page }) => {
    const login = await new LoginPage(page).open();
    await login.loginWith(process.env.TEST_EMAIL ?? 'test.user@example.com');
    await expect(page).not.toHaveURL(/#\/login/);
    const token = await page.evaluate(() => localStorage.getItem('kvitok.auth'));
    expect(token).toBeTruthy();
  });

  for (const bad of BAD_EMAILS) {
    test(`AUTH-03 некорректный e-mail "${bad}" не пускает`, async ({ page }) => {
      const login = await new LoginPage(page).open();
      await login.loginWith(bad);
      await expect(page).toHaveURL(/#\/login/);
    });
  }

  test('AUTH-04 неавторизованного перенаправляет с /tickets на вход', async ({ page }) => {
    await page.goto('/#/tickets');
    await expect(page).toHaveURL(/#\/login/);
  });

  test('AUTH-05 выход очищает токен', async ({ page }) => {
    const login = await new LoginPage(page).open();
    await login.loginWith(process.env.TEST_EMAIL ?? 'test.user@example.com');
    await page.goto('/#/profile');
    await page.getByRole('button', { name: /выйти|выход/i }).click();
    const token = await page.evaluate(() => localStorage.getItem('kvitok.auth'));
    expect(token).toBeNull();
  });
});
