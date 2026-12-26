import { useState } from 'react';
import type { FormEvent } from 'react';
import { createStaff, updateStaff } from '../../api/admin';
import { ApiError } from '../../api/client';
import { Alert, Button, Checkbox, Input, Modal, Select } from '../../components/ui';
import type { Staff, StaffOptions } from '../../types/admin';
import type { CatalogItem } from '../../types/common';

type StaffFormModalProps = {
  /** Không có: thêm mới. */
  staff?: Staff;
  options: StaffOptions;
  onClose: () => void;
  onSaved: (message: string) => void;
};

function toSelectOptions(items: CatalogItem[]) {
  return items.map((item) => ({ value: item.code, label: item.name }));
}

export function StaffFormModal({ staff, options, onClose, onSaved }: StaffFormModalProps) {
  const [form, setForm] = useState({
    full_name: staff?.full_name ?? '',
    email: staff?.email ?? '',
    phone: staff?.phone ?? '',
    role: staff?.roles[0]?.code ?? '',
    specialty: staff?.specialty?.code ?? '',
    password: '',
    is_active: staff?.is_active ?? true,
  });
  const [error, setError] = useState<ApiError>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  /** Thuộc tính chung của một ô nhập trong form. */
  function field(name: Exclude<keyof typeof form, 'is_active'>) {
    return {
      value: form[name],
      onChange: (value: string) => setForm((old) => ({ ...old, [name]: value })),
      error: error?.fieldErrors?.[name]?.[0],
      testId: `staff-form-${name.replace('_', '-')}`,
    };
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    setIsSubmitting(true);
    const { is_active, ...rest } = form;
    // Chỉ bác sĩ có chuyên khoa: đổi sang vai trò khác thì bỏ giá trị đã chọn trước đó.
    const body = { ...rest, specialty: form.role === 'doctor' ? form.specialty : '' };
    try {
      const saved = await (staff ? updateStaff(staff.id, { ...body, is_active }) : createStaff(body));
      onSaved(staff ? `Đã lưu thông tin ${saved.full_name}.` : `Đã thêm nhân viên ${saved.full_name}.`);
    } catch (caught) {
      if (!(caught instanceof ApiError)) throw caught;
      setError(caught);
      setIsSubmitting(false);
    }
  }

  return (
    <Modal title={staff ? 'Sửa nhân viên' : 'Thêm nhân viên'} onClose={onClose} testId="staff-form-modal">
      <form className="staff-form" onSubmit={handleSubmit} noValidate>
        {error && !error.fieldErrors && (
          <Alert variant="danger" testId="staff-form-error">
            {error.message}
          </Alert>
        )}
        <Input label="Họ tên" required {...field('full_name')} />
        <Input label="Email đăng nhập" type="email" required autoComplete="off" {...field('email')} />
        <Input label="Số điện thoại" type="tel" {...field('phone')} />
        <Select
          label="Vai trò"
          required
          placeholder="Chọn vai trò"
          options={toSelectOptions(options.roles)}
          {...field('role')}
        />
        {form.role === 'doctor' && (
          <Select
            label="Chuyên khoa"
            required
            placeholder="Chọn chuyên khoa"
            options={toSelectOptions(options.specialties)}
            {...field('specialty')}
          />
        )}
        <Input
          label={staff ? 'Mật khẩu mới (bỏ trống nếu giữ mật khẩu cũ)' : 'Mật khẩu'}
          type="password"
          required={!staff}
          autoComplete="new-password"
          placeholder="Ít nhất 8 ký tự"
          {...field('password')}
        />
        {staff && (
          <Checkbox
            label="Đang làm việc (bỏ chọn để khóa tài khoản)"
            checked={form.is_active}
            onChange={(is_active) => setForm((old) => ({ ...old, is_active }))}
            testId="staff-form-is-active"
          />
        )}
        <div className="staff-form-actions">
          <Button variant="secondary" onClick={onClose} testId="staff-form-cancel">
            Hủy
          </Button>
          <Button type="submit" disabled={isSubmitting} testId="staff-form-submit">
            {isSubmitting ? 'Đang lưu...' : 'Lưu'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
