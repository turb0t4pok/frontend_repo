import { BasePage } from './BasePage';
import { Locator } from '@playwright/test';
import { TripsPage } from './TripsPage';

export class SearchPage extends BasePage {
  private get form(): Locator { return this.page.getByTestId('search-form').first(); }
  get from(): Locator { return this.form.locator('#search-from'); }
  get to(): Locator { return this.form.locator('#search-to'); }
  get date(): Locator { return this.form.locator('#search-date'); }
  get submit(): Locator { return this.form.getByTestId('search-submit'); }

  async open(): Promise<this> { await this.goto('/'); return this; }
  async search(from: string, to: string): Promise<TripsPage> {
    await this.from.fill(from);
    await this.to.fill(to);
    await this.submit.click();
    return new TripsPage(this.page);
  }
}
