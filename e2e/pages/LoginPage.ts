import { BasePage } from './BasePage';
import { Locator } from '@playwright/test';

export class LoginPage extends BasePage {
  get email(): Locator { return this.page.getByLabel(/e-?mail/i); }
  get submit(): Locator { return this.page.getByRole('button', { name: /^Войти/ }); }
  get logout(): Locator { return this.page.getByRole('button', { name: 'Выйти' }); }
  get alreadyLoggedIn(): Locator { return this.page.getByRole('heading', { name: 'Вы уже вошли' }); }

  async open(): Promise<this> { await this.goto('/login'); return this; }
  async fillEmail(value: string): Promise<this> { await this.email.fill(value); return this; }
  async loginWith(value: string): Promise<void> {
    await this.fillEmail(value);
    await this.submit.click();
  }
}
