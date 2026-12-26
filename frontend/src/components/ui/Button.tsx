import type { ReactNode } from 'react';
import './Button.css';
import { Icon } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

type ButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  type?: 'button' | 'submit';
  icon?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  onClick?: () => void;
  testId?: string;
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  icon,
  disabled,
  fullWidth,
  onClick,
  testId,
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`button button-${variant} button-${size}${fullWidth ? ' is-full-width' : ''}`}
      disabled={disabled}
      onClick={onClick}
      data-testid={testId}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 20} />}
      {children}
    </button>
  );
}
