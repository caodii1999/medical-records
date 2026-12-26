-- database/sql/V3__seed_catalogs.sql
-- Dữ liệu danh mục cố định (không phải dữ liệu nghiệp vụ giả).
-- Seeder của Laravel KHÔNG sinh các dữ liệu này, để giai đoạn sau dùng lại nguyên file.
-- Code, SP, trigger dựa vào các mã (code) ở đây, nên không đổi mã đã có, chỉ thêm mã mới.

-- Vai trò giai đoạn 1
INSERT INTO roles (code, name, description, sort_order) VALUES
    ('receptionist', 'Lễ tân', 'Tiếp nhận, thu phí, cấp phát thuốc', 1),
    ('doctor', 'Bác sĩ', 'Khám bệnh, ghi bệnh án, kê đơn', 2),
    ('admin', 'Quản trị viên', 'Danh mục, kho thuốc, nhân viên, báo cáo', 3);

-- Quyền giai đoạn 1: mỗi nhóm chức năng một mã, dạng <đối tượng>.<hành động>
INSERT INTO permissions (code, name, description, sort_order) VALUES
    ('patient.manage', 'Quản lý bệnh nhân', 'Tìm, thêm, sửa hồ sơ bệnh nhân', 10),
    ('patient.view', 'Xem bệnh nhân', 'Xem hồ sơ và lịch sử khám', 11),
    ('appointment.manage', 'Lịch hẹn', 'Đặt lịch, check-in, hẹn tái khám', 20),
    ('visit.manage', 'Tiếp nhận', 'Tạo lượt khám, cấp số thứ tự, hàng đợi hôm nay, hủy lượt khám', 30),
    ('medical_record.manage', 'Khám bệnh', 'Hàng đợi khám, gọi bệnh nhân, sinh hiệu, bệnh án, chẩn đoán, kê đơn, khóa và bổ sung bệnh án', 40),
    ('pharmacy.dispense', 'Cấp phát thuốc', 'Cấp phát thuốc theo đơn', 50),
    ('pharmacy.manage', 'Kho thuốc', 'Danh mục thuốc, nhập kho theo lô, xem tồn kho', 51),
    ('billing.manage', 'Thu phí', 'Hóa đơn, thanh toán, in hóa đơn', 60),
    ('catalog.manage', 'Danh mục', 'Chuyên khoa, dịch vụ khám, bảng giá', 70),
    ('staff.manage', 'Nhân viên', 'Nhân viên, phân quyền, nhật ký truy cập', 80),
    ('report.view', 'Báo cáo', 'Trang tổng quan, báo cáo thống kê', 90),
    ('notification.view', 'Thông báo', 'Trung tâm thông báo', 99);

-- Gán quyền cho vai trò (theo code, không theo id)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p
WHERE r.code = 'receptionist' AND p.code IN (
    'patient.manage', 'appointment.manage', 'visit.manage',
    'pharmacy.dispense', 'billing.manage', 'notification.view'
);

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p
WHERE r.code = 'doctor' AND p.code IN (
    'patient.view', 'medical_record.manage', 'notification.view'
);

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p
WHERE r.code = 'admin' AND p.code IN (
    'patient.view', 'pharmacy.manage', 'catalog.manage',
    'staff.manage', 'report.view', 'notification.view'
);

-- Chuyên khoa mẫu của phòng khám đa khoa
INSERT INTO specialties (code, name, sort_order) VALUES
    ('internal_medicine', 'Nội', 1),
    ('pediatrics', 'Nhi', 2),
    ('ent', 'Tai Mũi Họng', 3),
    ('dermatology', 'Da liễu', 4);

INSERT INTO priority_types (code, name, sort_order) VALUES
    ('elderly', 'Người cao tuổi', 1),
    ('young_child', 'Trẻ nhỏ', 2),
    ('pregnant', 'Phụ nữ có thai', 3),
    ('disabled', 'Người khuyết tật', 4);

INSERT INTO notification_types (code, name, sort_order) VALUES
    ('low_stock', 'Thuốc sắp hết hàng', 1),
    ('batch_expiring', 'Lô thuốc sắp hết hạn', 2),
    ('appointment_tomorrow', 'Lịch hẹn ngày mai', 3),
    ('duplicate_patient', 'Hồ sơ nghi trùng', 4);

INSERT INTO appointment_statuses (code, name, sort_order) VALUES
    ('booked', 'Đã đặt', 1),
    ('checked_in', 'Đã check-in', 2),
    ('cancelled', 'Đã hủy', 3),
    ('no_show', 'Không đến', 4);

INSERT INTO visit_types (code, name, sort_order) VALUES
    ('on_site', 'Khám tại chỗ', 1);

INSERT INTO visit_statuses (code, name, sort_order) VALUES
    ('waiting', 'Chờ khám', 1),
    ('in_progress', 'Đang khám', 2),
    ('awaiting_payment', 'Chờ thanh toán', 3),
    ('completed', 'Hoàn tất', 4),
    ('cancelled', 'Hủy', 5);

INSERT INTO vital_sign_types (code, name, unit, sort_order) VALUES
    ('pulse', 'Mạch', 'lần/phút', 1),
    ('systolic_bp', 'Huyết áp tâm thu', 'mmHg', 2),
    ('diastolic_bp', 'Huyết áp tâm trương', 'mmHg', 3),
    ('temperature', 'Nhiệt độ', '°C', 4),
    ('spo2', 'SpO2', '%', 5),
    ('weight', 'Cân nặng', 'kg', 6),
    ('height', 'Chiều cao', 'cm', 7);

INSERT INTO vital_sign_sources (code, name, sort_order) VALUES
    ('clinic', 'Tại phòng khám', 1);

INSERT INTO payment_methods (code, name, sort_order) VALUES
    ('cash', 'Tiền mặt', 1),
    ('bank_transfer', 'Chuyển khoản', 2);
