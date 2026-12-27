// e2e/pages/StaffListPage.ts
import type { Locator, Page } from '@playwright/test';
import type { NewDoctor } from '../fixtures/data.fixture';
import type { Text } from '../fixtures/locale.fixture';
import { BasePage } from './BasePage';

export class StaffListPage extends BasePage {
  protected override readonly path = 'admin/staff';
  private readonly title: Locator;
  private readonly keyword: Locator;
  private readonly searchButton: Locator;
  private readonly createButton: Locator;
  private readonly form: Locator;

  constructor(page: Page, text: Text) {
    super(page, text);
    this.title = page.getByRole('heading', { name: text.staff.title, exact: true });
    this.keyword = page.getByRole('searchbox', { name: text.staff.keyword });
    this.searchButton = page.getByRole('button', { name: text.staff.search, exact: true });
    this.createButton = page.getByRole('button', { name: text.staff.create });
    this.form = page.getByRole('dialog', { name: text.staff.form.title });
  }

  async isPageDisplayed(): Promise<boolean> {
    return this.title.isVisible();
  }

  async search(keyword: string): Promise<void> {
    await this.keyword.fill(keyword);
    await this.searchButton.click();
  }

  async createDoctor(doctor: NewDoctor): Promise<void> {
    const { form: label } = this.text.staff;
    await this.createButton.click();
    await this.form.getByRole('textbox', { name: label.fullName }).fill(doctor.fullName);
    await this.form.getByRole('textbox', { name: label.email }).fill(doctor.email);
    await this.form.getByRole('combobox', { name: label.role }).selectOption(this.text.roles.doctor);
    await this.form.getByRole('combobox', { name: label.specialty }).selectOption(doctor.specialty);
    await this.form.getByLabel(label.password).fill(doctor.password);
    await this.form.getByRole('button', { name: label.save }).click();
  }
}
