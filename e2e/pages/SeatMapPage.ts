import { BasePage } from './BasePage';
import { Locator } from '@playwright/test';
import { CheckoutPage } from './CheckoutPage';

export class SeatMapPage extends BasePage {
  get freeSeats(): Locator { return this.page.getByRole('button', { name: /Место \d+, свободно/ }); }
  get selectedSeats(): Locator { return this.page.getByRole('button', { name: /Место \d+/, pressed: true }); }
  get continueButton(): Locator { return this.page.getByRole('button', { name: /Перейти к оплате|Войти и продолжить/ }); }

  async selectFirstFreeSeat(): Promise<this> { await this.freeSeats.first().click(); return this; }
  async selectRandomFreeSeat(): Promise<this> {
    const count = await this.freeSeats.count();
    await this.freeSeats.nth(Math.floor(Math.random() * count)).click();
    return this;
  }
  async proceed(): Promise<CheckoutPage> {
    await this.continueButton.click();
    return new CheckoutPage(this.page);
  }
}
