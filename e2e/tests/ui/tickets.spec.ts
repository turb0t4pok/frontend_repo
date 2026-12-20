import { test, expect } from '@playwright/test';
import { TicketsPage } from '../../pages/TicketsPage';

test.describe('Билеты', () => {
  test('TCK-01 список билетов открывается авторизованным', async ({ page }) => {
    const t = await new TicketsPage(page).open();
    await expect(page).toHaveURL(/#\/tickets/);
    await expect(t.tickets.first().or(t.empty)).toBeVisible();
  });

  test('TCK-02 вкладка «Архив» переключается', async ({ page }) => {
    const t = await new TicketsPage(page).open();
    await t.archiveTab.click();
    await expect(t.archiveTab).toHaveAttribute('aria-selected', 'true');
  });

  test('TCK-03 страница билета показывает QR', async ({ page }) => {
    const t = await new TicketsPage(page).open();
    test.skip((await t.tickets.count()) === 0, 'нет билетов — создаётся в BOOK-08');
    await t.openFirst();
    await expect(t.qr).toBeVisible();
  });

  test('TCK-04 несуществующий билет не роняет приложение', async ({ page }) => {
    await page.goto('/#/tickets/does-not-exist');
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('TCK-05 возврат билета требует подтверждения', async ({ page }) => {
    const t = await new TicketsPage(page).open();
    test.skip((await t.tickets.count()) === 0, 'нет билетов');
    await t.openFirst();
    await t.refund.click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });
});
