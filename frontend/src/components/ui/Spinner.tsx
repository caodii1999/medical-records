import './Spinner.css';

type SpinnerProps = {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  testId?: string;
};

export function Spinner({ label = 'Đang tải...', size = 'md', testId }: SpinnerProps) {
  return (
    <div className={`spinner spinner-${size}`} role="status" data-testid={testId}>
      <span className="spinner-ring" aria-hidden="true" />
      {label}
    </div>
  );
}
