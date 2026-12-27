// e2e/pages/AccessLogListPage.ts
import type { Locator, Page } from '@playwright/test';
import type { Text } from '../fixtures/locale.fixture';
import { BasePage } from './BasePage';

export class AccessLogListPage extends BasePage {
  protected override readonly path = 'admin/access-logs';
  private readonly action: Locator;
  private readonly filterButton: Locator;

  constructor(page: Page, text: Text) {
    super(page, text);
    this.action = page.getByRole('combobox', { name: text.accessLog.action });
    this.filterButton = page.getByRole('button', { name: text.accessLog.filter });
  }

  async filterByAction(action: string): Promise<void> {
    await this.action.selectOption(action);
    await this.filterButton.click();
  }
}
