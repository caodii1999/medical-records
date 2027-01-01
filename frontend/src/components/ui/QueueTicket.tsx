import type { ReactNode } from 'react';
import './QueueTicket.css';

type QueueTicketProps = {
  queueNumber: number;
  /** Dáng phiếu theo trạng thái: lấy từ visitStatusDisplay(code).ticket. next: người kế tiếp của bác sĩ. */
  state?: 'waiting' | 'next' | 'current' | 'awaiting-payment' | 'completed' | 'cancelled';
  /** Các ô thông tin bên phải cuống phiếu. */
  children: ReactNode;
  testId?: string;
};

/** Một dòng dáng phiếu số thứ tự. Đặt trong QueueTicketList. */
export function QueueTicket({ queueNumber, state = 'waiting', children, testId }: QueueTicketProps) {
  return (
    <li className={`queue-ticket queue-ticket-${state}`} data-testid={testId}>
      <span className="queue-ticket-stub">
        <span className="visually-hidden">Số thứ tự </span>
        <span className="queue-ticket-number">{queueNumber}</span>
      </span>
      <div className="queue-ticket-content">{children}</div>
    </li>
  );
}

/** Danh sách phiếu, giữ đúng thứ tự API trả về. */
export function QueueTicketList({ children, label, testId }: { children: ReactNode; label?: string; testId?: string }) {
  return (
    <ol className="queue-ticket-list" aria-label={label} data-testid={testId}>
      {children}
    </ol>
  );
}
