import { BasePage } from './BasePage';
import { Locator } from '@playwright/test';

export class TicketsPage extends BasePage {
  get tickets(): Locator { return this.page.locator('[data-testid="ticket"]').or(this.page.getByRole('article')); }
  get upcomingTab(): Locator { return this.page.getByRole('tab', { name: /предстоящ/i }); }
  get archiveTab(): Locator { return this.page.getByRole('tab', { name: /архив/i }); }
  get qr(): Locator { return this.page.locator('canvas, svg[aria-label*="QR" i], img[alt*="QR" i]').first(); }
  get refund(): Locator { return this.page.getByRole('button', { name: /вернуть|возврат/i }); }
  get confirm(): Locator { return this.page.getByRole('dialog').getByRole('button', { name: /подтверд|вернуть|да/i }); }
  get empty(): Locator { return this.page.getByText(/нет билетов|пока пусто|билетов нет/i); }

  async open(): Promise<this> { await this.goto('/tickets'); return this; }
  async openFirst(): Promise<this> { await this.tickets.first().getByRole('link').first().click(); return this; }
  async refundCurrent(): Promise<this> {
    await this.refund.click();
    await this.confirm.click();
    return this;
  }
}
