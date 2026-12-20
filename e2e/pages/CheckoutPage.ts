import { BasePage } from './BasePage';
import { Locator } from '@playwright/test';

export class CheckoutPage extends BasePage {
  get name(): Locator { return this.page.locator('#passenger-name'); }
  get phone(): Locator { return this.page.locator('#passenger-phone'); }
  get agreement(): Locator { return this.page.getByRole('checkbox'); }
  get pay(): Locator { return this.page.getByRole('button', { name: /Оплатить/ }); }
  get fieldErrors(): Locator { return this.page.locator('.field__error'); }
  get errorBanner(): Locator { return this.page.getByText('Оплата не завершена'); }

  async errorText(): Promise<string> {
    return this.errorBanner.locator('xpath=..').innerText();
  }
  async fill(data: { name?: string; phone?: string; agree?: boolean }): Promise<this> {
    if (data.name !== undefined) await this.name.fill(data.name);
    if (data.phone !== undefined) await this.phone.fill(data.phone);
    if (data.agree) await this.agreement.check();
    return this;
  }
  async submitOrder(): Promise<void> {
    await this.pay.click();
  }
}
