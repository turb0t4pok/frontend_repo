import { BasePage } from './BasePage';
import { Locator } from '@playwright/test';
import { SeatMapPage } from './SeatMapPage';

export class TripsPage extends BasePage {
  get cards(): Locator { return this.page.locator('a.trip-card'); }
  get openCards(): Locator { return this.page.locator('a.trip-card:not(.is-disabled)'); }
  get realCards(): Locator { return this.openCards.filter({ hasNotText: 'демо' }); }
  get demoCards(): Locator { return this.openCards.filter({ hasText: 'демо' }); }
  get sort(): Locator { return this.page.locator('#sort-filter'); }
  get maxPrice(): Locator { return this.page.locator('#price-filter'); }
  get empty(): Locator { return this.page.getByText(/Рейсы не найдены|На эту дату рейсов нет/); }
  get loading(): Locator { return this.page.getByText(/Ищем рейсы/); }

  async open(query = ''): Promise<this> { await this.goto(`/trips${query}`); return this; }
  async sortBy(value: 'departure' | 'price' | 'duration'): Promise<this> {
    await this.sort.selectOption(value);
    return this;
  }
  async openFirst(): Promise<SeatMapPage> {
    await this.openCards.first().click();
    return new SeatMapPage(this.page);
  }
  async openFirstReal(): Promise<SeatMapPage> {
    await this.realCards.first().click();
    return new SeatMapPage(this.page);
  }
  async openFirstDemo(): Promise<SeatMapPage> {
    await this.demoCards.first().click();
    return new SeatMapPage(this.page);
  }
  async prices(): Promise<number[]> {
    const texts = await this.page.locator('.trip-card__price').allInnerTexts();
    return texts.map((t) => parseFloat(t.replace(/\s/g, '').replace(',', '.').replace(/[^\d.]/g, '')));
  }
}
