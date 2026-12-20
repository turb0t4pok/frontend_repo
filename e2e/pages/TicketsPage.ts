import { BasePage } from './BasePage';
import { Locator } from '@playwright/test';

export class TicketsPage extends BasePage {
  get title(): Locator { return this.page.getByRole('heading', { name: 'Мои билеты' }); }
  get tickets(): Locator { return this.page.locator('a.ticket-row'); }
  get upcomingTab(): Locator { return this.page.getByRole('tab', { name: /Предстоящие/ }); }
  get archiveTab(): Locator { return this.page.getByRole('tab', { name: /Архив/ }); }
  get qr(): Locator { return this.page.locator('canvas, svg, img[alt*="QR" i]').filter({ hasNot: this.page.locator('[aria-hidden="true"]') }).first(); }
  get refund(): Locator { return this.page.getByRole('button', { name: /Вернуть|возврат/i }); }
  get guestLoginLink(): Locator { return this.page.getByRole('link', { name: 'Войти по e-mail' }); }

  async open(): Promise<this> { await this.goto('/tickets'); return this; }
  async openFirst(): Promise<this> { await this.tickets.first().click(); return this; }
}
