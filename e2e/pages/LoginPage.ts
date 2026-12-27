// e2e/pages/LoginPage.ts
import type { Locator, Page } from '@playwright/test';
import type { Text } from '../fixtures/locale.fixture';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  protected override readonly path = 'login';
  private readonly title: Locator;
  private readonly email: Locator;
  private readonly password: Locator;
  private readonly submitButton: Locator;
  private readonly invalidCredentialsError: Locator;

  constructor(page: Page, text: Text) {
    super(page, text);
    this.title = page.getByRole('heading', { name: text.login.title });
    this.email = page.getByRole('textbox', { name: text.login.email });
    // Ô mật khẩu không có role
    this.password = page.getByLabel(text.login.password);
    this.submitButton = page.getByRole('button', { name: text.login.submit });
    this.invalidCredentialsError = page.getByText(text.login.invalidCredentials);
  }

  async login(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submitButton.click();
  }

  async isPageDisplayed(): Promise<boolean> {
    return this.title.isVisible();
  }

  async isInvalidCredentialsErrorDisplayed(): Promise<boolean> {
    return this.invalidCredentialsError.isVisible();
  }
}
