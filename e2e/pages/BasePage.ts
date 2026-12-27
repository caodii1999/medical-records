// e2e/pages/BasePage.ts
import type { Locator, Page } from '@playwright/test';
import type { Text } from '../fixtures/locale.fixture';

export abstract class BasePage {
  /** Đường dẫn sau /app/, trang con khai báo lại. */
  protected readonly path: string = '';
  private readonly toast: Locator;
  private readonly tableRows: Locator;

  constructor(
    protected readonly page: Page,
    protected readonly text: Text,
  ) {
    this.toast = page
      .getByRole('status')
      .filter({ has: page.getByRole('button', { name: text.toast.close }) });
    // Dòng tiêu đề chỉ có columnheader nên không lọt vào đây
    this.tableRows = page.getByRole('row').filter({ has: page.getByRole('cell') });
  }

  async goto(): Promise<void> {
    await this.page.goto(`/app/${this.path}`);
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }

  async getToastMessage(): Promise<string> {
    return this.toast.innerText();
  }

  /** Chữ của từng dòng trong bảng, không gồm dòng tiêu đề. */
  async getTableRows(): Promise<string[]> {
    return this.tableRows.allInnerTexts();
  }
}
