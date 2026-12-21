import { test, expect, Page } from '@playwright/test';
import { TripsPage } from '../../pages/TripsPage';
import { NAMES, PHONES } from '../../fixtures/data';

async function openSeatPage(page: Page) {
  const trips = await new TripsPage(page).open('');
  await expect(trips.openCards.first()).toBeVisible();
  const seats = await trips.openFirst();
  await expect(seats.freeSeats.first()).toBeVisible();
  return seats;
}

test.describe('Выбор места и оформление', () => {
  test('BOOK-01 схема салона показывает свободные места', async ({ page }) => {
    const seats = await openSeatPage(page);
    await expect(seats.freeSeats.first()).toBeVisible();
  });

  test('BOOK-02 выбранное место получает aria-pressed=true', async ({ page }) => {
    const seats = await openSeatPage(page);
    await seats.selectFirstFreeSeat();
    await expect(seats.selectedSeats).toHaveCount(1);
  });

  test('BOOK-03 выбор другого места переносит выбор', async ({ page }) => {
    const seats = await openSeatPage(page);
    await seats.selectFirstFreeSeat();
    const second = seats.freeSeats.nth(1);
    const label = await second.getAttribute('aria-label');
    await second.click();
    await expect(seats.selectedSeats).toHaveCount(1);
    await expect(seats.selectedSeats.first()).toHaveAttribute('aria-label', label!);
  });

  test('BUG-001 повторный клик по выбранному месту снимает выбор', async ({ page }) => {
    test.fail(true, 'Известный дефект BUG-001: выбор места нельзя снять повторным кликом');
    const seats = await openSeatPage(page);
    await seats.selectFirstFreeSeat();
    await seats.selectedSeats.first().click();
    await expect(seats.selectedSeats).toHaveCount(0, { timeout: 3000 });
  });

  test('BOOK-04 без выбранного места нельзя перейти к оплате', async ({ page }) => {
    const seats = await openSeatPage(page);
    await expect(seats.continueButton).toBeDisabled();
  });

  test('BOOK-05 без согласия с правилами показывается ошибка', async ({ page }) => {
    const seats = await openSeatPage(page);
    await seats.selectFirstFreeSeat();
    const checkout = await seats.proceed();
    await checkout.pay.click();
    await expect(checkout.fieldErrors.first()).toBeVisible();
  });

  test('BOOK-06 некорректный телефон отклоняется', async ({ page }) => {
    const seats = await openSeatPage(page);
    await seats.selectFirstFreeSeat();
    const checkout = await seats.proceed();
    await checkout.fill({ name: NAMES.valid, phone: PHONES.short, agree: true });
    await checkout.pay.click();
    await expect(page.getByText('Укажите телефон для связи')).toBeVisible();
  });

  test('BOOK-07 XSS в имени не выполняется', async ({ page }) => {
    let dialogs = 0;
    page.on('dialog', async (d) => { dialogs++; await d.dismiss(); });
    const seats = await openSeatPage(page);
    await seats.selectFirstFreeSeat();
    const checkout = await seats.proceed();
    await checkout.fill({ name: NAMES.xss, phone: PHONES.valid });
    await checkout.pay.click();
    await expect(checkout.fieldErrors.first()).toBeVisible();
    expect(dialogs).toBe(0);
  });

  test('BOOK-08 успешная покупка реального рейса ведёт на страницу билета', async ({ page }) => {
    test.setTimeout(120_000);
    const trips = await new TripsPage(page).open('');
    await expect(trips.cards.first()).toBeVisible();
    test.skip((await trips.realCards.count()) === 0, 'В API нет предстоящих рейсов: приложение показывает только демо-рейсы');
    const seats = await trips.openFirstReal();
    await expect(seats.freeSeats.first()).toBeVisible();
    await seats.selectRandomFreeSeat();
    const checkout = await seats.proceed();
    await checkout.fill({ name: NAMES.valid, phone: PHONES.valid, agree: true });
    await checkout.submitOrder();
    await expect(async () => {
      if (await checkout.errorBanner.isVisible()) {
        throw new Error(`Оплата не прошла: ${await checkout.errorText()}`);
      }
      await expect(page).toHaveURL(/#\/tickets\/.+/, { timeout: 1000 });
    }).toPass({ timeout: 90_000 });
  });

  test('BUG-002 покупка демо-рейса: фиксируем, воспроизводится ли «Рейс не найден»', async ({ page }) => {
    test.setTimeout(90_000);
    const trips = await new TripsPage(page).open('');
    await expect(trips.cards.first()).toBeVisible();
    test.skip((await trips.demoCards.count()) === 0, 'Демо-рейсов нет: используются реальные данные');
    const seats = await trips.openFirstDemo();
    await expect(seats.freeSeats.first()).toBeVisible();
    await seats.selectRandomFreeSeat();
    const checkout = await seats.proceed();
    await checkout.fill({ name: NAMES.valid, phone: PHONES.valid, agree: true });
    await checkout.submitOrder();
    let reproduced = false;
    await expect(async () => {
      if (await checkout.errorBanner.isVisible()) {
        reproduced = true;
        return;
      }
      await expect(page).toHaveURL(/#\/tickets\/.+/, { timeout: 1000 });
    }).toPass({ timeout: 45_000 });
    test.info().annotations.push({
      type: 'BUG-002',
      description: reproduced
        ? 'Воспроизведён: заказ демо-рейса отклонён API'
        : 'Не воспроизведён: покупка демо-рейса прошла',
    });
  });
});
