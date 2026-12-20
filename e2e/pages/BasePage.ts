import { Page, Locator } from '@playwright/test';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  async goto(hash: string): Promise<void> {
    await this.page.goto(`/#${hash}`);
  }
  get heading(): Locator {
    return this.page.getByRole('heading', { level: 1 });
  }
  get navigation(): Locator {
    return this.page.getByRole('navigation').first();
  }
  get toast(): Locator {
    return this.page.getByRole('status').or(this.page.getByRole('alert')).first();
  }
  navLink(name: RegExp | string): Locator {
    return this.page.getByRole('link', { name });
  }
}
