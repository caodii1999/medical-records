import type { KeyboardEvent } from 'react';
import { useSlidingIndicator } from '../../hooks/useSlidingIndicator';
import './Tabs.css';

export type TabItem = {
  key: string;
  label: string;
  disabled?: boolean;
};

type TabsProps = {
  items: TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  /** Tên nhóm tab cho trình đọc màn hình. */
  label: string;
  testId?: string;
};

/** Chuyển giữa các phần ngang hàng của một màn hình. Quy trình nhiều bước thì dùng Steps. */
export function Tabs({ items, activeKey, onChange, label, testId }: TabsProps) {
  const listRef = useSlidingIndicator<HTMLDivElement>(activeKey);

  // Phím mũi tên trái, phải chuyển tab như chuẩn của trình duyệt.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const enabled = items.filter((item) => !item.disabled);
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const index = enabled.findIndex((item) => item.key === activeKey);
    const next = enabled[(index + step + enabled.length) % enabled.length];
    if (!next) return;
    onChange(next.key);
    listRef.current?.querySelector<HTMLElement>(`[data-key="${next.key}"]`)?.focus();
  }

  return (
    <div className="tabs" role="tablist" aria-label={label} ref={listRef} onKeyDown={handleKeyDown} data-testid={testId}>
      {items.map((item) => {
        const isActive = item.key === activeKey;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            className="tabs-item"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            disabled={item.disabled}
            data-active={isActive}
            data-key={item.key}
            data-testid={testId && `${testId}-${item.key}`}
            onClick={() => onChange(item.key)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
