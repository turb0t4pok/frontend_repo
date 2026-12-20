import { BasePage } from './BasePage';
import { Locator } from '@playwright/test';

export class ProfilePage extends BasePage {
  get logout(): Locator { return this.page.getByRole('main').getByRole('button', { name: 'Выйти' }); }

  async open(): Promise<this> { await this.goto('/profile'); return this; }
}
