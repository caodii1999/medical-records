// e2e/pages/AppMenu.ts
import type { Locator, Page } from '@playwright/test';
import type { Text } from '../fixtures/locale.fixture';
import { BasePage } from './BasePage';

export class AppMenu extends BasePage {
  private readonly menu: Locator;
  private readonly items: Locator;

  constructor(page: Page, text: Text) {
    super(page, text);
    this.menu = page.getByRole('navigation', { name: text.menu.title });
    this.items = this.menu.getByRole('link');
  }

  async isDisplayed(): Promise<boolean> {
    return this.menu.isVisible();
  }

  async getItems(): Promise<string[]> {
    return this.items.allInnerTexts();
  }
}
