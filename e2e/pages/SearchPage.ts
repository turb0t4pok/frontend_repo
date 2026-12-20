import { BasePage } from './BasePage';
import { Locator } from '@playwright/test';
import { TripsPage } from './TripsPage';

export class SearchPage extends BasePage {
  get from(): Locator { return this.page.getByLabel(/откуда/i); }
  get to(): Locator { return this.page.getByLabel(/куда/i); }
  get date(): Locator { return this.page.getByLabel(/дата|когда/i); }
  get submit(): Locator { return this.page.getByRole('button', { name: /найти|поиск/i }); }
  get popular(): Locator { return this.page.getByRole('link').filter({ hasText: /→|—|-/ }); }

  async open(): Promise<this> { await this.goto('/'); return this; }
  async search(from: string, to: string, date?: string): Promise<TripsPage> {
    await this.from.fill(from);
    await this.to.fill(to);
    if (date) await this.date.fill(date);
    await this.submit.click();
    return new TripsPage(this.page);
  }
}
