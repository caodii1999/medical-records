import type { ReactNode } from 'react';
import { Icon } from './Icon';
import './Status.css';

export type StatusState = 'waiting' | 'completed' | 'cancelled' | 'active' | 'locked';

type StatusProps = {
  state: StatusState;
  children: ReactNode;
  testId?: string;
};

/** Trạng thái một dòng: dấu và chữ. Lượt khám luôn dùng VisitProgress (có %), tồn kho dùng StockLevel. */
export function Status({ state, children, testId }: StatusProps) {
  return (
    <span className={`status status-${state}`} data-testid={testId}>
      <Icon name={`status-${state}`} size={24} />
      {children}
    </span>
  );
}
