import './StockLevel.css';

type StockLevelProps = {
  /** Backend quyết định thuốc có sắp hết hay không; ở đây chỉ hiển thị. */
  variant: 'ok' | 'low' | 'expiring';
  /** Tên tình trạng, ví dụ "Sắp hết hàng". */
  label: string;
  /** Có cả hai số thì hiện thanh mức còn lại so với tồn tối thiểu. */
  current?: number;
  minimum?: number;
  /** Ghi chú ngắn cạnh tên, ví dụ "38/40" hoặc "64 ngày". Bỏ trống nếu bảng đã có cột số. */
  detail?: string;
  testId?: string;
};

export function StockLevel({ variant, label, current, minimum, detail, testId }: StockLevelProps) {
  const percent = current !== undefined && minimum ? Math.min(100, (current / minimum) * 100) : undefined;
  return (
    <div className={`stock-level stock-level-${variant}`} data-testid={testId}>
      <span className="stock-level-text">
        <span className="stock-level-label">{label}</span>
        {detail && <span className="stock-level-detail">{detail}</span>}
      </span>
      {percent !== undefined && (
        <span className="stock-level-bar">
          <span style={{ width: `${percent}%` }} />
        </span>
      )}
    </div>
  );
}
