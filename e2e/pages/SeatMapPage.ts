import { BasePage } from './BasePage';
import { Locator } from '@playwright/test';
import { CheckoutPage } from './CheckoutPage';

export class SeatMapPage extends BasePage {
  get freeSeats(): Locator { return this.page.getByRole('button', { name: /место/i }).and(this.page.locator(':not([disabled])')); }
  get selectedSeats(): Locator { return this.page.locator('[aria-pressed="true"]'); }
  get disabledSeats(): Locator { return this.page.getByRole('button', { name: /место/i }).and(this.page.locator('[disabled]')); }
  get continueButton(): Locator { return this.page.getByRole('button', { name: /продолжить|оформить|далее/i }); }

  async selectFirstFreeSeat(): Promise<this> { await this.freeSeats.first().click(); return this; }
  async proceed(): Promise<CheckoutPage> {
    await this.continueButton.click();
    return new CheckoutPage(this.page);
  }
}
