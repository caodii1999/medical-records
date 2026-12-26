import { VISIT_STEP_COUNT, visitStatusDisplay, visitStepPercent } from '../../utils/visitStatus';
import { Icon } from './Icon';
import './VisitProgress.css';

type VisitProgressProps = {
  /** Mã và tên trạng thái lượt khám từ API. */
  code: string;
  name: string;
  /** Dùng trên nền xanh đậm (phiếu đang khám). */
  inverse?: boolean;
  testId?: string;
};

/** Vòng phần trăm theo số bước của lượt khám, kèm tên trạng thái. */
export function VisitProgress({ code, name, inverse, testId = 'visit-status-badge' }: VisitProgressProps) {
  const { tone, step } = visitStatusDisplay(code);
  const percent = step && visitStepPercent(step);
  const isDone = step === VISIT_STEP_COUNT;

  return (
    <div className={`visit-progress visit-progress-${tone}${inverse ? ' is-inverse' : ''}`} data-testid={testId}>
      <span className={`visit-progress-ring${isDone ? ' is-done' : ''}`} aria-hidden="true">
        {!isDone && (
          <svg viewBox="0 0 44 44">
            <circle className="visit-progress-track" cx="22" cy="22" r="19.5" />
            {percent && (
              <circle className="visit-progress-value" cx="22" cy="22" r="19.5" pathLength="100" strokeDasharray={`${percent} 100`} />
            )}
          </svg>
        )}
        {isDone && <Icon name="mark-check" size={44} />}
        {!isDone && percent && <span className="visit-progress-percent">{percent}%</span>}
        {code === 'cancelled' && <Icon name="mark-cross" size={44} />}
      </span>
      <span className="visit-progress-text">
        <strong>{name}</strong>
        {code === 'cancelled' && <span>Đã dừng</span>}
        {step && <span>{isDone ? '100%' : `Bước ${step}/${VISIT_STEP_COUNT}`}</span>}
      </span>
    </div>
  );
}
