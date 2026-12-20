import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const [name, hash] of [['главная', '/'], ['рейсы', '/trips?from=Мінск&to=Віцебск'], ['вход', '/login'], ['помощь', '/help']]) {
  test(`A11Y-${name} нет серьёзных нарушений axe`, async ({ page }) => {
    await page.goto(`/#${hash}`);
    await page.getByRole('heading', { level: 1 }).first().waitFor();
    await page.waitForLoadState('networkidle');
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(r.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''))).toEqual([]);
  });
}
