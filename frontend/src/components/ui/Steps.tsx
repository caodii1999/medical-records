import { useSlidingIndicator } from '../../hooks/useSlidingIndicator';
import { Icon } from './Icon';
import './Steps.css';

export type StepItem = {
  key: string;
  label: string;
};

type StepsProps = {
  items: StepItem[];
  currentKey: string;
  /** Các bước đã lưu xong: hiện dấu tích và bấm quay lại được. */
  doneKeys: string[];
  onChange: (key: string) => void;
  label: string;
  testId?: string;
};

/** Thanh bước cho quy trình có thứ tự, ví dụ khám bệnh. Bước chưa tới thì không bấm được. */
export function Steps({ items, currentKey, doneKeys, onChange, label, testId }: StepsProps) {
  const listRef = useSlidingIndicator<HTMLOListElement>(currentKey);

  return (
    <nav aria-label={label} data-testid={testId}>
      <ol className="steps" ref={listRef}>
        {items.map((item, index) => {
          const isCurrent = item.key === currentKey;
          const isDone = doneKeys.includes(item.key);
          const state = isCurrent ? 'is-current' : isDone ? 'is-done' : '';
          return (
            <li key={item.key} className="steps-item" data-active={isCurrent}>
              <button
                type="button"
                className={`steps-button ${state}`}
                aria-current={isCurrent ? 'step' : undefined}
                disabled={!isCurrent && !isDone}
                data-testid={testId && `${testId}-${item.key}`}
                onClick={() => onChange(item.key)}
              >
                <span className="steps-marker">
                  {isDone && !isCurrent ? <Icon name="check" size={16} /> : index + 1}
                </span>
                {item.label}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
