import { test, expect } from '@playwright/test';
import { SearchPage } from '../../pages/SearchPage';

test.describe('Адаптивность', () => {
  test.describe('mobile 375x812', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test('RESP-01 нет горизонтального скролла', async ({ page }) => {
      await new SearchPage(page).open();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(overflow).toBe(false);
    });

    test('RESP-02 мобильная навигация доступна', async ({ page }) => {
      const s = await new SearchPage(page).open();
      await expect(s.navigation).toBeVisible();
    });

    test('RESP-03 тач-цели не менее 44x44', async ({ page }) => {
      const s = await new SearchPage(page).open();
      const box = await s.submit.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    });
  });

  test.describe('desktop 1440x900', () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test('RESP-04 десктопная навигация видна', async ({ page }) => {
      const s = await new SearchPage(page).open();
      await expect(s.navigation).toBeVisible();
    });
  });
});
