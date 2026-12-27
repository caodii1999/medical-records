// e2e/pages/AppHeader.ts
import type { Locator, Page } from '@playwright/test';
import type { Text } from '../fixtures/locale.fixture';
import { BasePage } from './BasePage';

export class AppHeader extends BasePage {
  private readonly currentUser: Locator;
  private readonly logoutButton: Locator;

  constructor(page: Page, text: Text) {
    super(page, text);
    // Khối họ tên và vai trò không có role hay nhãn nên dùng data-testid
    this.currentUser = page.getByTestId('current-user');
    this.logoutButton = page.getByRole('button', { name: text.header.logout });
  }

  async getCurrentUser(): Promise<string> {
    return this.currentUser.innerText();
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
  }
}
