import { BasePage } from './BasePage';
import { Locator } from '@playwright/test';
import { SeatMapPage } from './SeatMapPage';

export class TripsPage extends BasePage {
  get cards(): Locator { return this.page.getByRole('article').or(this.page.locator('[data-testid="trip-card"]')); }
  get sort(): Locator { return this.page.getByLabel(/сортиров/i); }
  get maxPrice(): Locator { return this.page.getByLabel(/цен/i); }
  get empty(): Locator { return this.page.getByText(/ничего не найдено|рейсов нет|не найден/i); }
  get loading(): Locator { return this.page.getByRole('progressbar').or(this.page.getByText(/загрузк/i)); }

  async open(query = ''): Promise<this> { await this.goto(`/trips${query}`); return this; }
  async sortBy(label: RegExp | string): Promise<this> { await this.sort.selectOption({ label: String(label) }); return this; }
  async openFirst(): Promise<SeatMapPage> {
    await this.cards.first().getByRole('link').first().click();
    return new SeatMapPage(this.page);
  }
  async prices(): Promise<number[]> {
    const texts = await this.cards.locator('text=/\\d+[.,]?\\d*\\s*(BYN|Br|руб)/i').allInnerTexts();
    return texts.map((t) => parseFloat(t.replace(',', '.').replace(/[^\d.]/g, '')));
  }
}
