import './Pagination.css';

type PaginationProps = {
  currentPage: number;
  lastPage: number;
  onChange: (page: number) => void;
  /** Ví dụ: "Tổng 48 bệnh nhân". */
  summary?: string;
  testId?: string;
};

/** Trang đầu, trang cuối và các trang cạnh trang hiện tại; 0 là chỗ rút gọn "...". */
function visiblePages(current: number, last: number): number[] {
  const pages = [1, current - 1, current, current + 1, last].filter((page) => page >= 1 && page <= last);
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  return sorted.flatMap((page, index) => (index > 0 && page - (sorted[index - 1] ?? page) > 1 ? [0, page] : [page]));
}

export function Pagination({ currentPage, lastPage, onChange, summary, testId }: PaginationProps) {
  return (
    <nav className="pagination" aria-label="Phân trang" data-testid={testId}>
      <button
        type="button"
        className="pagination-item"
        disabled={currentPage <= 1}
        onClick={() => onChange(currentPage - 1)}
        data-testid={testId && `${testId}-previous`}
      >
        Trước
      </button>
      {visiblePages(currentPage, lastPage).map((page, index) =>
        page === 0 ? (
          <span key={`gap-${index}`} aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={page}
            type="button"
            className={`pagination-item${page === currentPage ? ' is-active' : ''}`}
            aria-current={page === currentPage ? 'page' : undefined}
            aria-label={`Trang ${page}`}
            onClick={() => onChange(page)}
          >
            {page}
          </button>
        ),
      )}
      <button
        type="button"
        className="pagination-item"
        disabled={currentPage >= lastPage}
        onClick={() => onChange(currentPage + 1)}
        data-testid={testId && `${testId}-next`}
      >
        Sau
      </button>
      {summary && <span className="pagination-summary">{summary}</span>}
    </nav>
  );
}
