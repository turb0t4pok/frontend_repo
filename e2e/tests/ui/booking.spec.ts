import { test, expect } from '@playwright/test';
import { TripsPage } from '../../pages/TripsPage';
import { NAMES, PHONES, ROUTE } from '../../fixtures/data';

const q = `?from=${encodeURIComponent(ROUTE.from)}&to=${encodeURIComponent(ROUTE.to)}`;

test.describe('Выбор места и оформление', () => {
  test('BOOK-01 схема салона показывает свободные места', async ({ page }) => {
    const seats = await (await new TripsPage(page).open(q)).openFirst();
    await expect(seats.freeSeats.first()).toBeVisible();
  });

  test('BOOK-02 выбранное место получает aria-pressed=true', async ({ page }) => {
    const seats = await (await new TripsPage(page).open(q)).openFirst();
    await seats.selectFirstFreeSeat();
    await expect(seats.selectedSeats).toHaveCount(1);
  });

  test('BOOK-03 повторный клик снимает выбор', async ({ page }) => {
    const seats = await (await new TripsPage(page).open(q)).openFirst();
    await seats.selectFirstFreeSeat();
    await seats.selectedSeats.first().click();
    await expect(seats.selectedSeats).toHaveCount(0);
  });

  test('BOOK-04 без выбранного места нельзя перейти к оплате', async ({ page }) => {
    const seats = await (await new TripsPage(page).open(q)).openFirst();
    await expect(seats.continueButton).toBeDisabled();
  });

  test('BOOK-05 пустая форма пассажира показывает ошибки', async ({ page }) => {
    const seats = await (await new TripsPage(page).open(q)).openFirst();
    await seats.selectFirstFreeSeat();
    const checkout = await seats.proceed();
    await checkout.pay.click();
    await expect(checkout.fieldErrors.first()).toBeVisible();
  });

  test('BOOK-06 короткий номер телефона отклоняется', async ({ page }) => {
    const seats = await (await new TripsPage(page).open(q)).openFirst();
    await seats.selectFirstFreeSeat();
    const checkout = await seats.proceed();
    await checkout.fill({ name: NAMES.valid, phone: PHONES.short, email: 'a@b.by' });
    await checkout.pay.click();
    await expect(checkout.fieldErrors.first()).toBeVisible();
  });

  test('BOOK-07 XSS в имени экранируется', async ({ page }) => {
    let dialogs = 0;
    page.on('dialog', async (d) => { dialogs++; await d.dismiss(); });
    const seats = await (await new TripsPage(page).open(q)).openFirst();
    await seats.selectFirstFreeSeat();
    const checkout = await seats.proceed();
    await checkout.fill({ name: NAMES.xss, phone: PHONES.valid, email: 'a@b.by' });
    await checkout.pay.click();
    expect(dialogs).toBe(0);
  });

  test('BOOK-08 успешная покупка ведёт к билетам', async ({ page }) => {
    const seats = await (await new TripsPage(page).open(q)).openFirst();
    await seats.selectFirstFreeSeat();
    const checkout = await seats.proceed();
    await checkout.fill({ name: NAMES.valid, phone: PHONES.valid, email: 'test.user@example.com' });
    const tickets = await checkout.submitOrder();
    await expect(page).toHaveURL(/#\/tickets/);
    await expect(tickets.tickets.first()).toBeVisible();
  });
});
