import { test as setup } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

setup('authenticate and save storageState', async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.loginWith(process.env.TEST_EMAIL ?? 'test.user@example.com');
  await page.waitForURL(/#\/(?!login)/);
  await page.context().storageState({ path: '.auth/user.json' });
});
