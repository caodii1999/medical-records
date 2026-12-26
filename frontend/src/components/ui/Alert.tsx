import type { ReactNode } from 'react';
import './Alert.css';
import { Icon } from './Icon';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

type AlertProps = {
  children: ReactNode;
  variant?: AlertVariant;
  title?: string;
  /** Nút hoặc liên kết xử lý, ví dụ "Thử lại". */
  action?: ReactNode;
  testId?: string;
};

export function Alert({ children, variant = 'info', title, action, testId }: AlertProps) {
  const isUrgent = variant === 'danger' || variant === 'warning';
  return (
    <div className={`alert alert-${variant}`} role={isUrgent ? 'alert' : 'status'} data-testid={testId}>
      <Icon name={variant} />
      <div className="alert-content">
        {title && <p className="alert-title">{title}</p>}
        <div className="alert-text">{children}</div>
      </div>
      {action}
    </div>
  );
}
