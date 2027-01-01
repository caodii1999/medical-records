// e2e/pages/TodayQueuePage.ts
import type { Locator, Page } from '@playwright/test';
import type { Text } from '../fixtures/locale.fixture';
import { BasePage } from './BasePage';

export class TodayQueuePage extends BasePage {
  protected override readonly path = 'visits/today';
  private readonly tickets: Locator;
  private readonly doctorFilter: Locator;
  private readonly statusFilter: Locator;
  private readonly cancelDialog: Locator;
  private readonly reconnectingAlert: Locator;

  constructor(page: Page, text: Text) {
    super(page, text);
    this.tickets = page.getByRole('list', { name: text.todayQueue.title }).getByRole('listitem');
    this.doctorFilter = page.getByRole('combobox', { name: text.todayQueue.doctor });
    this.statusFilter = page.getByRole('group', { name: text.todayQueue.statusFilter });
    this.cancelDialog = page.getByRole('dialog', { name: text.todayQueue.cancel });
    this.reconnectingAlert = page.getByText(text.todayQueue.reconnecting);
  }

  /** Chữ trên từng phiếu, theo thứ tự hiển thị. */
  async getTickets(): Promise<string[]> {
    return this.tickets.allInnerTexts();
  }

  async filterByDoctor(doctorId: number): Promise<void> {
    await this.doctorFilter.selectOption(String(doctorId));
  }

  async filterByStatus(statusName: string): Promise<void> {
    await this.statusFilter.getByRole('button', { name: statusName }).click();
  }

  /** Hủy lượt khám đang chờ của bệnh nhân rồi xác nhận trong hộp thoại. */
  async cancelVisit(patientCode: string): Promise<void> {
    const cancelButton = { name: this.text.todayQueue.cancel };
    await this.tickets.filter({ hasText: patientCode }).getByRole('button', cancelButton).click();
    await this.cancelDialog.getByRole('button', cancelButton).click();
  }

  async isReconnectingDisplayed(): Promise<boolean> {
    return this.reconnectingAlert.isVisible();
  }

  async disconnect(): Promise<void> {
    await this.page.context().setOffline(true);
  }

  async reconnect(): Promise<void> {
    await this.page.context().setOffline(false);
  }
}
