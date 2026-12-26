import type { ReactNode } from 'react';
import './Badge.css';

export type BadgeVariant = 'primary' | 'info' | 'success' | 'warning' | 'danger' | 'neutral';

type BadgeProps = {
  children: ReactNode;
  variant?: BadgeVariant;
  testId?: string;
};

export function Badge({ children, variant = 'neutral', testId }: BadgeProps) {
  return (
    <span className={`badge badge-${variant}`} data-testid={testId}>
      {children}
    </span>
  );
}
