import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const [name, hash] of [['главная', '/'], ['рейсы', '/trips?from=Минск&to=Витебск'], ['вход', '/login'], ['помощь', '/help']]) {
  test(`A11Y-${name} нет серьёзных нарушений axe`, async ({ page }) => {
    await page.goto(`/#${hash}`);
    await page.getByRole('heading').first().waitFor();
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(r.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''))).toEqual([]);
  });
}
