import { test, expect } from '@playwright/test';
import { SearchPage } from '../../pages/SearchPage';
import { TripsPage } from '../../pages/TripsPage';
import { ROUTE } from '../../fixtures/data';

test.describe('Поиск, фильтры, сортировка', () => {
  test('SRCH-01 главная показывает форму поиска', async ({ page }) => {
    const s = await new SearchPage(page).open();
    await expect(s.from).toBeVisible();
    await expect(s.to).toBeVisible();
    await expect(s.submit).toBeVisible();
  });

  test('SRCH-02 поиск ведёт на список рейсов с параметрами в URL', async ({ page }) => {
    const s = await new SearchPage(page).open();
    await s.search(ROUTE.from, ROUTE.to);
    await expect(page).toHaveURL(/#\/trips\?.*from=/);
  });

  test('SRCH-03 в результатах есть хотя бы один рейс', async ({ page }) => {
    const t = await new TripsPage(page).open(`?from=${encodeURIComponent(ROUTE.from)}&to=${encodeURIComponent(ROUTE.to)}`);
    await expect(t.cards.first()).toBeVisible();
  });

  test('SRCH-04 несуществующее направление даёт пустое состояние', async ({ page }) => {
    const t = await new TripsPage(page).open('?from=Нигде&to=Никуда');
    await expect(t.empty).toBeVisible();
  });

  test('SRCH-05 фильтр по максимальной цене ограничивает результаты', async ({ page }) => {
    const t = await new TripsPage(page).open(`?from=${encodeURIComponent(ROUTE.from)}&to=${encodeURIComponent(ROUTE.to)}&maxPrice=20`);
    await expect(t.cards.first().or(t.empty)).toBeVisible();
    for (const p of await t.prices()) expect(p).toBeLessThanOrEqual(20);
  });

  test('SRCH-06 сортировка по цене упорядочивает по возрастанию', async ({ page }) => {
    const t = await new TripsPage(page).open(`?from=${encodeURIComponent(ROUTE.from)}&to=${encodeURIComponent(ROUTE.to)}`);
    await expect(t.cards.first()).toBeVisible();
    await t.sort.selectOption({ index: 1 });
    const prices = await t.prices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('SRCH-07 граничная цена 0 не ломает страницу', async ({ page }) => {
    const t = await new TripsPage(page).open('?maxPrice=0');
    await expect(t.cards.first().or(t.empty)).toBeVisible();
  });
});
