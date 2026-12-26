import './Skeleton.css';

type SkeletonProps = {
  /** row: dòng bảng. ticket: phiếu trong hàng đợi. */
  variant?: 'row' | 'ticket';
  count?: number;
  /** Đọc cho người dùng trình đọc màn hình, ví dụ "Đang tải hàng đợi...". */
  label?: string;
  testId?: string;
};

/** Khung chờ có hình dáng của nội dung sắp hiện, dùng khi tải danh sách lần đầu. */
export function Skeleton({ variant = 'row', count = 4, label = 'Đang tải...', testId }: SkeletonProps) {
  return (
    <div className={`skeleton skeleton-${variant}`} role="status" data-testid={testId}>
      <span className="visually-hidden">{label}</span>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="skeleton-item" aria-hidden="true">
          <span className="skeleton-lead" />
          <span className="skeleton-line skeleton-line-long" />
          <span className="skeleton-line" />
          <span className="skeleton-line skeleton-line-short" />
        </div>
      ))}
    </div>
  );
}
