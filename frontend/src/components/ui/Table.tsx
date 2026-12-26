import type { ReactNode } from 'react';
import { Skeleton } from './Skeleton';
import './Table.css';

export type TableColumn<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: 'left' | 'right';
};

type TableProps<T> = {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  /** Ví dụ: (row) => `patient-row-${row.patient_code}`. */
  rowTestId?: (row: T) => string;
  loading?: boolean;
  /** Hiện khi không có dòng nào, thường là EmptyState. */
  empty?: ReactNode;
  testId?: string;
};

export function Table<T>({ columns, rows, rowKey, rowTestId, loading, empty, testId }: TableProps<T>) {
  const placeholder = loading ? <Skeleton /> : rows.length === 0 ? empty : null;
  return (
    <div className="table" data-testid={testId}>
      <table className="table-grid">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={column.align === 'right' ? 'is-right' : undefined}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {placeholder ? (
            <tr>
              <td className="table-placeholder" colSpan={columns.length}>
                {placeholder}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)} data-testid={rowTestId?.(row)}>
                {columns.map((column) => (
                  <td key={column.key} className={column.align === 'right' ? 'is-right' : undefined}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
