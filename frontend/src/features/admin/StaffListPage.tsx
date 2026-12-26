import { useState } from 'react';
import type { FormEvent } from 'react';
import { getStaffList, getStaffOptions } from '../../api/admin';
import { Alert, Badge, Button, Card, EmptyState, Input, Pagination, Select, Table, Toast } from '../../components/ui';
import type { TableColumn } from '../../components/ui';
import { useApiData } from '../../hooks/useApiData';
import type { Staff } from '../../types/admin';
import { StaffFormModal } from './StaffFormModal';
import './admin.css';

const COLUMNS: TableColumn<Staff>[] = [
  { key: 'full_name', header: 'Họ tên', render: (staff) => staff.full_name },
  { key: 'email', header: 'Email', render: (staff) => staff.email },
  { key: 'phone', header: 'Số điện thoại', render: (staff) => staff.phone ?? '—' },
  { key: 'roles', header: 'Vai trò', render: (staff) => staff.roles.map((role) => role.name).join(', ') },
  { key: 'specialty', header: 'Chuyên khoa', render: (staff) => staff.specialty?.name ?? '—' },
  {
    key: 'status',
    header: 'Trạng thái',
    render: (staff) => (
      <Badge variant={staff.is_active ? 'success' : 'neutral'} testId="staff-status-badge">
        {staff.is_active ? 'Đang làm việc' : 'Đã khóa'}
      </Badge>
    ),
  },
];

export function StaffListPage() {
  const [keyword, setKeyword] = useState('');
  const [role, setRole] = useState('');
  const [filters, setFilters] = useState({ keyword: '', role: '', page: 1 });
  /** 'new': đang thêm; Staff: đang sửa người đó. */
  const [editing, setEditing] = useState<Staff | 'new'>();
  const [savedMessage, setSavedMessage] = useState<string>();

  const list = useApiData(
    `staff:${JSON.stringify(filters)}`,
    (signal) => getStaffList(filters, signal),
    'Không tải được danh sách nhân viên.',
  );
  const options = useApiData('staff:options', getStaffOptions, 'Không tải được danh sách vai trò, chuyên khoa.');
  const error = list.error ?? options.error;

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    setFilters({ keyword: keyword.trim(), role, page: 1 });
  }

  function handleSaved(message: string) {
    setEditing(undefined);
    setSavedMessage(message);
    list.reload();
  }

  const columns: TableColumn<Staff>[] = [
    ...COLUMNS,
    {
      key: 'actions',
      header: 'Thao tác',
      align: 'right',
      render: (staff) => (
        <Button
          variant="ghost"
          size="sm"
          disabled={!options.data}
          onClick={() => setEditing(staff)}
          testId={`staff-edit-${staff.email}`}
        >
          Sửa
        </Button>
      ),
    },
  ];

  return (
    <>
      <div className="admin-page-header">
        <h1>Nhân viên</h1>
        <Button icon="plus" disabled={!options.data} onClick={() => setEditing('new')} testId="staff-create">
          Thêm nhân viên
        </Button>
      </div>

      <Card>
        <form className="admin-page-filters" role="search" onSubmit={handleSearch}>
          <Input
            label="Họ tên, email hoặc số điện thoại"
            type="search"
            value={keyword}
            onChange={setKeyword}
            testId="staff-search-keyword"
          />
          <Select
            label="Vai trò"
            value={role}
            onChange={setRole}
            placeholder="Tất cả vai trò"
            options={(options.data?.roles ?? []).map((item) => ({ value: item.code, label: item.name }))}
            testId="staff-search-role"
          />
          <Button type="submit" variant="secondary" icon="search" testId="staff-search-submit">
            Tìm
          </Button>
        </form>

        {error && (
          <Alert variant="danger" testId="staff-list-error">
            {error}
          </Alert>
        )}
        {(list.loading || list.data) && (
          <Table
            columns={columns}
            rows={list.data?.data ?? []}
            rowKey={(staff) => staff.id}
            rowTestId={(staff) => `staff-row-${staff.email}`}
            loading={list.loading}
            empty={<EmptyState kind="search" title="Không có nhân viên phù hợp" description="Thử từ khóa hoặc vai trò khác." />}
            testId="staff-table"
          />
        )}
        {list.data && (
          <Pagination
            currentPage={list.data.meta.current_page}
            lastPage={list.data.meta.last_page}
            onChange={(page) => setFilters({ ...filters, page })}
            summary={`Tổng ${list.data.meta.total} nhân viên`}
            testId="staff-pagination"
          />
        )}
      </Card>

      {editing && options.data && (
        <StaffFormModal
          staff={editing === 'new' ? undefined : editing}
          options={options.data}
          onClose={() => setEditing(undefined)}
          onSaved={handleSaved}
        />
      )}
      {savedMessage && (
        <Toast onClose={() => setSavedMessage(undefined)} testId="toast-success">
          {savedMessage}
        </Toast>
      )}
    </>
  );
}
