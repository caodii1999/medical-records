import type { ReactNode } from 'react';
import './Card.css';

type CardProps = {
  children: ReactNode;
  title?: string;
  /** Phần bên phải tiêu đề: nút hoặc badge. */
  action?: ReactNode;
  testId?: string;
};

export function Card({ children, title, action, testId }: CardProps) {
  return (
    <section className="card" data-testid={testId}>
      {(title || action) && (
        <div className="card-header">
          {title && <h2>{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
