import { VISIT_STEP_COUNT, visitStatusDisplay, visitStepPercent } from '../../utils/visitStatus';
import './VisitFlow.css';

export type VisitFlowItem = {
  code: string;
  name: string;
  count: number;
};

type VisitFlowProps = {
  items: VisitFlowItem[];
  /** Trạng thái đang lọc; không có thì hiện tất cả. */
  activeCode?: string;
  /** Bấm lại ô đang lọc thì bỏ lọc (undefined). */
  onChange: (code: string | undefined) => void;
  testId?: string;
};

/** Dải đếm số lượt ở từng trạng thái, bấm để lọc hàng đợi. */
export function VisitFlow({ items, activeCode, onChange, testId }: VisitFlowProps) {
  return (
    <div className="visit-flow" role="group" aria-label="Lọc theo trạng thái lượt khám" data-testid={testId}>
      {items.map((item) => {
        const { tone, step } = visitStatusDisplay(item.code);
        const percent = step ? visitStepPercent(step) : 0;
        const isActive = item.code === activeCode;
        return (
          <button
            key={item.code}
            type="button"
            className={`visit-flow-item visit-flow-${tone}${item.count === 0 ? ' is-empty' : ''}`}
            aria-pressed={isActive}
            data-testid={testId && `${testId}-${item.code}`}
            onClick={() => onChange(isActive ? undefined : item.code)}
          >
            <span className="visit-flow-summary">
              <strong className="visit-flow-count">{item.count}</strong>
              <span className="visit-flow-text">
                <strong>{item.name}</strong>
                <span>{step ? (step === VISIT_STEP_COUNT ? '100%' : `Bước ${step}/${VISIT_STEP_COUNT} · ${percent}%`) : item.code === 'cancelled' && 'Đã dừng'}</span>
              </span>
            </span>
            <span className="visit-flow-bar">
              <span style={{ width: `${percent}%` }} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
