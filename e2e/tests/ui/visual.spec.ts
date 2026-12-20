import { test, expect } from '@playwright/test';

test('VIS-01 главная (desktop)', async ({ page }) => {
  await page.goto('/#/');
  await page.getByRole('heading', { level: 1 }).waitFor();
  await expect(page).toHaveScreenshot('home-desktop.png', { maxDiffPixelRatio: 0.02, animations: 'disabled' });
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 375, height: 812 } });
  test('VIS-02 главная (mobile)', async ({ page }) => {
    await page.goto('/#/');
    await page.getByRole('heading', { level: 1 }).waitFor();
    await expect(page).toHaveScreenshot('home-mobile.png', { maxDiffPixelRatio: 0.02, animations: 'disabled' });
  });
});
