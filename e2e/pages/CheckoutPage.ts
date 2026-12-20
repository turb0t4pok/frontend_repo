import { BasePage } from './BasePage';
import { Locator } from '@playwright/test';
import { TicketsPage } from './TicketsPage';

export class CheckoutPage extends BasePage {
  get name(): Locator { return this.page.getByLabel(/имя|фио/i); }
  get phone(): Locator { return this.page.getByLabel(/телефон/i); }
  get email(): Locator { return this.page.getByLabel(/e-?mail|почт/i); }
  get pay(): Locator { return this.page.getByRole('button', { name: /оплат|подтверд/i }); }
  get fieldErrors(): Locator { return this.page.locator('[aria-invalid="true"], .field__error, [role="alert"]'); }

  async fill(data: { name?: string; phone?: string; email?: string }): Promise<this> {
    if (data.name !== undefined) await this.name.fill(data.name);
    if (data.phone !== undefined) await this.phone.fill(data.phone);
    if (data.email !== undefined) await this.email.fill(data.email);
    return this;
  }
  async submitOrder(): Promise<TicketsPage> {
    await this.pay.click();
    return new TicketsPage(this.page);
  }
}
