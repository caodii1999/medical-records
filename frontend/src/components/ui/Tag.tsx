import type { ReactNode } from 'react';
import { Icon } from './Icon';
import './Tag.css';

type TagProps = {
  /** priority: đối tượng ưu tiên. allergy: dị ứng thuốc, không dùng cho việc khác. */
  variant: 'priority' | 'allergy';
  children: ReactNode;
  testId?: string;
};

export function Tag({ variant, children, testId }: TagProps) {
  return (
    <span className={`tag tag-${variant}`} data-testid={testId}>
      <Icon name={variant === 'allergy' ? 'warning-solid' : 'priority'} size={16} />
      {children}
    </span>
  );
}
