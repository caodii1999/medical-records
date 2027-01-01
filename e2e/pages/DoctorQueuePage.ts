// e2e/pages/DoctorQueuePage.ts
import type { Locator, Page } from '@playwright/test';
import type { Text } from '../fixtures/locale.fixture';
import { BasePage } from './BasePage';

export class DoctorQueuePage extends BasePage {
  protected override readonly path = 'doctor/queue';
  private readonly waitingTickets: Locator;
  private readonly currentPatient: Locator;
  private readonly callNextButton: Locator;

  constructor(page: Page, text: Text) {
    super(page, text);
    this.waitingTickets = page.getByRole('list', { name: text.doctorQueue.waiting }).getByRole('listitem');
    // Hồ sơ không có role riêng nên tìm theo data-testid
    this.currentPatient = page.getByTestId('doctor-queue-current');
    this.callNextButton = page.getByRole('button', { name: text.doctorQueue.callNext });
  }

  /** Chữ trên từng phiếu đang chờ, theo thứ tự hiển thị. */
  async getWaitingTickets(): Promise<string[]> {
    return this.waitingTickets.allInnerTexts();
  }

  async getCurrentPatient(): Promise<string> {
    return this.currentPatient.innerText();
  }

  async canCallNext(): Promise<boolean> {
    return this.callNextButton.isEnabled();
  }

  async callNext(): Promise<void> {
    await this.callNextButton.click();
  }
}
