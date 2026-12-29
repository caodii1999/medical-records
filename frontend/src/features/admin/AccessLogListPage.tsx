import { useState } from 'react';
import type { FormEvent } from 'react';
import { getAccessLogs } from '../../api/admin';
import { Alert, Button, Card, EmptyState, Input, Pagination, Select, Table } from '../../components/ui';
import type { TableColumn } from '../../components/ui';
import { useApiData } from '../../hooks/useApiData';
import type { AccessLog } from '../../types/admin';
import { formatDateTime } from '../../utils/format';
import './admin.css';

/** Nhãn của mã hành động backend ghi vào nhật ký. Mã chưa có ở đây hiện nguyên mã. */
const ACTION_LABELS: Record<string, string> = {
  'auth.login': 'Đăng nhập',
  'auth.login_failed': 'Đăng nhập thất bại',
  'auth.logout': 'Đăng xuất',
  'staff.create': 'Thêm nhân viên',
  'staff.update': 'Sửa nhân viên',
  'visit.cancel': 'Hủy lượt khám',
  'medical_record.update': 'Sửa bệnh án',
  'medical_record.lock': 'Khóa bệnh án',
  'prescription.update': 'Sửa đơn thuốc',
};

const ENTITY_LABELS: Record<string, string> = {
  accounts: 'Tài khoản',
  staff: 'Nhân viên',
  visits: 'Lượt khám',
  medical_records: 'Bệnh án',
  prescriptions: 'Đơn thuốc',
};

const COLUMNS: TableColumn<AccessLog>[] = [
  { key: 'created_at', header: 'Thời gian', render: (log) => formatDateTime(log.created_at) },
  { key: 'account', header: 'Tài khoản', render: (log) => log.account?.email ?? '—' },
  { key: 'action', header: 'Hành động', render: (log) => ACTION_LABELS[log.action] ?? log.action },
  {
    key: 'entity',
    header: 'Đối tượng',
    render: (log) =>
      log.entity_type && log.entity_id
        ? `${ENTITY_LABELS[log.entity_type] ?? log.entity_type} #${log.entity_id}`
        : '—',
  },
  { key: 'ip_address', header: 'Địa chỉ IP', render: (log) => log.ip_address ?? '—' },
];

const NO_FILTER = { action: '', from: '', to: '' };

export function AccessLogListPage() {
  const [form, setForm] = useState(NO_FILTER);
  const [filters, setFilters] = useState({ ...NO_FILTER, page: 1 });
  const { loading, data, error } = useApiData(
    `access-logs:${JSON.stringify(filters)}`,
    (signal) => getAccessLogs(filters, signal),
    'Không tải được nhật ký truy cập.',
  );

  function handleFilter(event: FormEvent) {
    event.preventDefault();
    setFilters({ ...form, page: 1 });
  }

  return (
    <>
      <h1>Nhật ký truy cập</h1>
      <Card>
        <form className="admin-page-filters" role="search" onSubmit={handleFilter}>
          <Select
            label="Hành động"
            value={form.action}
            onChange={(action) => setForm({ ...form, action })}
            placeholder="Tất cả hành động"
            options={Object.entries(ACTION_LABELS).map(([value, label]) => ({ value, label }))}
            testId="access-log-filter-action"
          />
          <Input
            label="Từ ngày"
            type="date"
            value={form.from}
            onChange={(from) => setForm({ ...form, from })}
            testId="access-log-filter-from"
          />
          <Input
            label="Đến ngày"
            type="date"
            value={form.to}
            onChange={(to) => setForm({ ...form, to })}
            testId="access-log-filter-to"
          />
          <Button type="submit" variant="secondary" icon="search" testId="access-log-filter-submit">
            Lọc
          </Button>
        </form>

        {error && (
          <Alert variant="danger" testId="access-log-error">
            {error}
          </Alert>
        )}
        {(loading || data) && (
          <Table
            columns={COLUMNS}
            rows={data?.data ?? []}
            rowKey={(log) => log.id}
            rowTestId={(log) => `access-log-row-${log.id}`}
            loading={loading}
            empty={<EmptyState kind="search" title="Không có nhật ký phù hợp" description="Thử khoảng ngày hoặc hành động khác." />}
            testId="access-log-table"
          />
        )}
        {data && (
          <Pagination
            currentPage={data.meta.current_page}
            lastPage={data.meta.last_page}
            onChange={(page) => setFilters({ ...filters, page })}
            summary={`Tổng ${data.meta.total} dòng`}
            testId="access-log-pagination"
          />
        )}
      </Card>
    </>
  );
}
