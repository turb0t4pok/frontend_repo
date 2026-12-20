import { BasePage } from './BasePage';
import { Locator } from '@playwright/test';

export class LoginPage extends BasePage {
  get email(): Locator { return this.page.getByLabel(/e-?mail|почт/i); }
  get submit(): Locator { return this.page.getByRole('button', { name: /войти|вход|продолж/i }); }
  get error(): Locator { return this.page.getByRole('alert'); }

  async open(): Promise<this> { await this.goto('/login'); return this; }
  async fillEmail(value: string): Promise<this> { await this.email.fill(value); return this; }
  async loginWith(value: string): Promise<void> {
    await this.fillEmail(value);
    await this.submit.click();
  }
}
