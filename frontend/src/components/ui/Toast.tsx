import { useEffect, useEffectEvent } from 'react';
import type { ReactNode } from 'react';
import type { AlertVariant } from './Alert';
import { Icon } from './Icon';
import './Toast.css';

type ToastProps = {
  children: ReactNode;
  variant?: AlertVariant;
  onClose: () => void;
  durationMs?: number;
  testId?: string;
};

/** Thông báo ngắn sau khi thao tác xong, tự ẩn. Không dùng cho cảnh báo cần người dùng quyết định. */
export function Toast({ children, variant = 'success', onClose, durationMs = 5000, testId }: ToastProps) {
  const close = useEffectEvent(onClose);

  useEffect(() => {
    const timer = window.setTimeout(() => close(), durationMs);
    return () => window.clearTimeout(timer);
  }, [durationMs]);

  return (
    <div className={`toast toast-${variant}`} role="status" data-testid={testId}>
      <Icon name={variant} />
      <span className="toast-text">{children}</span>
      <button type="button" className="toast-close" aria-label="Đóng thông báo" onClick={onClose}>
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
