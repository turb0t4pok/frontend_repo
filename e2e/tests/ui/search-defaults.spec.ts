import { test, expect } from '@playwright/test';
import { SearchPage } from '../../pages/SearchPage';
import { TripsPage } from '../../pages/TripsPage';

test('BUG-003 поиск с параметрами по умолчанию находит ближайшие рейсы', async ({ page }) => {
  test.fail(true, 'Известный дефект BUG-003: дата по умолчанию — сегодня, рейсы на завтра не показываются');
  const all = await new TripsPage(page).open('');
  await expect(all.cards.first()).toBeVisible();
  test.skip((await all.realCards.count()) > 0, 'Есть реальные рейсы: сценарий дефекта применим только к демо-рейсам');
  const search = await new SearchPage(page).open();
  await search.submit.click();
  const results = new TripsPage(page);
  await expect(results.cards.first()).toBeVisible({ timeout: 5000 });
});
