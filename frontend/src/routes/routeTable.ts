/** Người làm màn hình (cột "Phần" trong sheet chia việc). */
export const PART_OWNER = {
  1: 'Trưởng nhóm',
  2: 'Designer',
  3: 'Thành viên A',
  4: 'Thành viên B',
} as const;

export type AppRoute = {
  /** Tương đối với /app, không có dấu / ở đầu. */
  path: string;
  label: string;
  /** Có một trong các quyền là vào được. */
  permission: string | string[];
  part: keyof typeof PART_OWNER;
  /** Có group thì hiện trên menu. */
  group?: string;
  icon?: string;
  layout?: 'print';
};

/** Sau khi đăng nhập, người dùng vào dòng đầu tiên có trên menu mà họ được phép. */
export const routeTable: AppRoute[] = [
  { path: 'doctor/queue', label: 'Hàng đợi khám', permission: 'medical_record.manage', part: 2, group: 'Khám bệnh', icon: 'queue' },
  { path: 'admin/dashboard', label: 'Tổng quan', permission: 'report.view', part: 2, group: 'Theo dõi', icon: 'dashboard' },
  { path: 'reports', label: 'Báo cáo thống kê', permission: 'report.view', part: 2, group: 'Theo dõi', icon: 'report' },
  { path: 'patients', label: 'Bệnh nhân', permission: ['patient.manage', 'patient.view'], part: 3, group: 'Hồ sơ', icon: 'patient' },
  { path: 'appointments', label: 'Lịch hẹn', permission: 'appointment.manage', part: 4, group: 'Tiếp nhận', icon: 'calendar' },
  { path: 'visits/new', label: 'Tạo lượt khám', permission: 'visit.manage', part: 2, group: 'Tiếp nhận', icon: 'visit-add' },
  { path: 'visits/today', label: 'Hàng đợi hôm nay', permission: 'visit.manage', part: 2, group: 'Tiếp nhận', icon: 'queue' },
  { path: 'billing/invoices', label: 'Thu phí', permission: 'billing.manage', part: 2, group: 'Thu phí và thuốc', icon: 'payment' },
  { path: 'pharmacy/dispense', label: 'Cấp phát thuốc', permission: 'pharmacy.dispense', part: 2, group: 'Thu phí và thuốc', icon: 'dispense' },
  { path: 'pharmacy/drugs', label: 'Danh mục thuốc', permission: 'pharmacy.manage', part: 4, group: 'Thuốc', icon: 'drug' },
  { path: 'pharmacy/stock', label: 'Kho thuốc', permission: 'pharmacy.manage', part: 4, group: 'Thuốc', icon: 'stock' },
  { path: 'admin/specialties', label: 'Chuyên khoa', permission: 'catalog.manage', part: 3, group: 'Danh mục khám', icon: 'specialty' },
  { path: 'admin/services', label: 'Dịch vụ khám', permission: 'catalog.manage', part: 3, group: 'Danh mục khám', icon: 'service' },
  { path: 'admin/staff', label: 'Nhân viên', permission: 'staff.manage', part: 1, group: 'Hệ thống', icon: 'staff' },
  { path: 'admin/access-logs', label: 'Nhật ký truy cập', permission: 'staff.manage', part: 1, group: 'Hệ thống', icon: 'log' },

  { path: 'patients/new', label: 'Thêm bệnh nhân', permission: 'patient.manage', part: 3 },
  { path: 'patients/:patientId/history', label: 'Lịch sử bệnh nhân', permission: ['patient.view', 'patient.manage'], part: 2 },
  { path: 'visits/:visitId/exam', label: 'Khám bệnh', permission: 'medical_record.manage', part: 2 },

  { path: 'print/visits/:id', label: 'In phiếu khám', permission: 'medical_record.manage', part: 2, layout: 'print' },
  { path: 'print/prescriptions/:id', label: 'In đơn thuốc', permission: ['medical_record.manage', 'pharmacy.dispense'], part: 2, layout: 'print' },
  { path: 'print/invoices/:id', label: 'In hóa đơn', permission: 'billing.manage', part: 2, layout: 'print' },
];
