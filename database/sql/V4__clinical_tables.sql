-- database/sql/V4__clinical_tables.sql
-- 19 bảng nghiệp vụ: bệnh nhân, thuốc và kho, lịch hẹn, lượt khám, bệnh án, đơn thuốc, hóa đơn, thông báo.
-- Quy ước: *_by trỏ tới accounts (người thao tác); doctor_id trỏ tới staff (hồ sơ bác sĩ).
-- Tiền lưu bằng đồng, không có phần lẻ: DECIMAL(12,0).
-- File đã chạy thì KHÔNG sửa nữa; thay đổi tiếp theo viết vào file V<số>__... mới.

-- ===========================================================================
-- Thuốc (tạo trước vì patient_allergies cần drug_id)
-- ===========================================================================
CREATE TABLE drugs (
    id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code              VARCHAR(50)   NOT NULL,
    name              VARCHAR(255)  NOT NULL,
    active_ingredient VARCHAR(255)  NOT NULL,
    unit              VARCHAR(20)   NOT NULL,
    unit_price        DECIMAL(12,0) NOT NULL,
    min_stock         INT UNSIGNED  NOT NULL DEFAULT 0,
    is_active         TINYINT(1)    NOT NULL DEFAULT 1,
    created_by        BIGINT UNSIGNED NULL,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_drugs_code (code),
    KEY idx_drugs_name (name),
    CONSTRAINT fk_drugs_created_by FOREIGN KEY (created_by) REFERENCES accounts (id),
    CONSTRAINT chk_drugs_unit_price CHECK (unit_price >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- quantity_on_hand chỉ do trigger trên stock_movements cập nhật, không ghi trực tiếp.
CREATE TABLE drug_batches (
    id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    drug_id          BIGINT UNSIGNED NOT NULL,
    batch_number     VARCHAR(50) NOT NULL,
    expiry_date      DATE NOT NULL,
    quantity_on_hand INT NOT NULL DEFAULT 0,
    created_by       BIGINT UNSIGNED NULL,
    created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_drug_batches_number (drug_id, batch_number),
    KEY idx_drug_batches_expiry (drug_id, expiry_date),
    CONSTRAINT fk_drug_batches_drug FOREIGN KEY (drug_id) REFERENCES drugs (id),
    CONSTRAINT fk_drug_batches_created_by FOREIGN KEY (created_by) REFERENCES accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================================================================
-- Bệnh nhân
-- ===========================================================================
-- patient_code (BN000123) sinh từ id nên chỉ điền được ngay sau INSERT, trong cùng transaction.
-- account_id để NULL ở giai đoạn 1; giai đoạn 2 bệnh nhân đăng nhập app thì điền.
CREATE TABLE patients (
    id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_code  VARCHAR(20)  NULL,
    account_id    BIGINT UNSIGNED NULL,
    full_name     VARCHAR(150) NOT NULL,
    date_of_birth DATE         NOT NULL,
    gender        VARCHAR(10)  NOT NULL,
    citizen_id    VARCHAR(12)  NULL,
    phone         VARCHAR(20)  NULL,
    address       VARCHAR(255) NULL,
    created_by    BIGINT UNSIGNED NULL,
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at    DATETIME NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_patients_code (patient_code),
    UNIQUE KEY uq_patients_citizen_id (citizen_id),
    UNIQUE KEY uq_patients_account (account_id),
    KEY idx_patients_duplicate (full_name, date_of_birth, phone),
    KEY idx_patients_phone (phone),
    CONSTRAINT fk_patients_account FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_patients_created_by FOREIGN KEY (created_by) REFERENCES accounts (id),
    CONSTRAINT chk_patients_gender CHECK (gender IN ('male', 'female', 'other'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE patient_medical_histories (
    id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id     BIGINT UNSIGNED NOT NULL,
    condition_name VARCHAR(255) NOT NULL,
    note           VARCHAR(500) NULL,
    created_by     BIGINT UNSIGNED NULL,
    created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at     DATETIME NULL,
    PRIMARY KEY (id),
    KEY idx_patient_medical_histories_patient (patient_id),
    CONSTRAINT fk_patient_medical_histories_patient FOREIGN KEY (patient_id) REFERENCES patients (id),
    CONSTRAINT fk_patient_medical_histories_created_by FOREIGN KEY (created_by) REFERENCES accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dị ứng với một thuốc cụ thể hoặc với một hoạt chất, phải có ít nhất một trong hai.
CREATE TABLE patient_allergies (
    id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id        BIGINT UNSIGNED NOT NULL,
    drug_id           BIGINT UNSIGNED NULL,
    active_ingredient VARCHAR(255) NULL,
    reaction          VARCHAR(255) NULL,
    created_by        BIGINT UNSIGNED NULL,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at        DATETIME NULL,
    PRIMARY KEY (id),
    KEY idx_patient_allergies_patient (patient_id),
    KEY idx_patient_allergies_drug (drug_id),
    CONSTRAINT fk_patient_allergies_patient FOREIGN KEY (patient_id) REFERENCES patients (id),
    CONSTRAINT fk_patient_allergies_drug FOREIGN KEY (drug_id) REFERENCES drugs (id),
    CONSTRAINT fk_patient_allergies_created_by FOREIGN KEY (created_by) REFERENCES accounts (id),
    CONSTRAINT chk_patient_allergies_target CHECK (drug_id IS NOT NULL OR active_ingredient IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================================================================
-- Lịch hẹn và lượt khám
-- ===========================================================================
CREATE TABLE appointments (
    id                    BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id            BIGINT UNSIGNED NOT NULL,
    doctor_id             BIGINT UNSIGNED NOT NULL,
    appointment_status_id BIGINT UNSIGNED NOT NULL,
    scheduled_at          DATETIME NOT NULL,
    is_follow_up          TINYINT(1) NOT NULL DEFAULT 0,
    reason                VARCHAR(255) NULL,
    created_by            BIGINT UNSIGNED NULL,
    created_at            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_appointments_scheduled (scheduled_at),
    KEY idx_appointments_doctor (doctor_id, scheduled_at),
    KEY idx_appointments_patient (patient_id),
    KEY idx_appointments_status (appointment_status_id),
    CONSTRAINT fk_appointments_patient FOREIGN KEY (patient_id) REFERENCES patients (id),
    CONSTRAINT fk_appointments_doctor FOREIGN KEY (doctor_id) REFERENCES staff (id),
    CONSTRAINT fk_appointments_status FOREIGN KEY (appointment_status_id) REFERENCES appointment_statuses (id),
    CONSTRAINT fk_appointments_created_by FOREIGN KEY (created_by) REFERENCES accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- specialty_id lưu chuyên khoa tại thời điểm khám (bác sĩ có thể đổi chuyên khoa sau này).
-- Thời gian chờ = called_at - created_at.
CREATE TABLE visits (
    id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id       BIGINT UNSIGNED NOT NULL,
    doctor_id        BIGINT UNSIGNED NOT NULL,
    specialty_id     BIGINT UNSIGNED NOT NULL,
    visit_type_id    BIGINT UNSIGNED NOT NULL,
    visit_status_id  BIGINT UNSIGNED NOT NULL,
    priority_type_id BIGINT UNSIGNED NULL,
    appointment_id   BIGINT UNSIGNED NULL,
    visit_date       DATE NOT NULL,
    queue_number     INT UNSIGNED NOT NULL,
    reason           VARCHAR(255) NULL,
    called_at        DATETIME NULL,
    created_by       BIGINT UNSIGNED NULL,
    created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_visits_queue_number (doctor_id, visit_date, queue_number),
    UNIQUE KEY uq_visits_appointment (appointment_id),
    KEY idx_visits_date_status (visit_date, visit_status_id),
    KEY idx_visits_patient_date (patient_id, visit_date),
    CONSTRAINT fk_visits_patient FOREIGN KEY (patient_id) REFERENCES patients (id),
    CONSTRAINT fk_visits_doctor FOREIGN KEY (doctor_id) REFERENCES staff (id),
    CONSTRAINT fk_visits_specialty FOREIGN KEY (specialty_id) REFERENCES specialties (id),
    CONSTRAINT fk_visits_type FOREIGN KEY (visit_type_id) REFERENCES visit_types (id),
    CONSTRAINT fk_visits_status FOREIGN KEY (visit_status_id) REFERENCES visit_statuses (id),
    CONSTRAINT fk_visits_priority FOREIGN KEY (priority_type_id) REFERENCES priority_types (id),
    CONSTRAINT fk_visits_appointment FOREIGN KEY (appointment_id) REFERENCES appointments (id),
    CONSTRAINT fk_visits_created_by FOREIGN KEY (created_by) REFERENCES accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Mỗi dòng là một chỉ số. visit_id cho phép NULL để giai đoạn 2 lưu chỉ số đo từ xa vào cùng bảng.
CREATE TABLE vital_signs (
    id                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    patient_id           BIGINT UNSIGNED NOT NULL,
    visit_id             BIGINT UNSIGNED NULL,
    vital_sign_type_id   BIGINT UNSIGNED NOT NULL,
    vital_sign_source_id BIGINT UNSIGNED NOT NULL,
    value                DECIMAL(6,2) NOT NULL,
    measured_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by           BIGINT UNSIGNED NULL,
    created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_vital_signs_history (patient_id, vital_sign_type_id, measured_at),
    KEY idx_vital_signs_visit (visit_id),
    CONSTRAINT fk_vital_signs_patient FOREIGN KEY (patient_id) REFERENCES patients (id),
    CONSTRAINT fk_vital_signs_visit FOREIGN KEY (visit_id) REFERENCES visits (id),
    CONSTRAINT fk_vital_signs_type FOREIGN KEY (vital_sign_type_id) REFERENCES vital_sign_types (id),
    CONSTRAINT fk_vital_signs_source FOREIGN KEY (vital_sign_source_id) REFERENCES vital_sign_sources (id),
    CONSTRAINT fk_vital_signs_created_by FOREIGN KEY (created_by) REFERENCES accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================================================================
-- Bệnh án, chẩn đoán
-- ===========================================================================
CREATE TABLE medical_records (
    id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    visit_id       BIGINT UNSIGNED NOT NULL,
    symptoms       TEXT NULL,
    examination    TEXT NULL,
    treatment_plan TEXT NULL,
    is_locked      TINYINT(1) NOT NULL DEFAULT 0,
    locked_at      DATETIME NULL,
    locked_by      BIGINT UNSIGNED NULL,
    created_by     BIGINT UNSIGNED NULL,
    created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_medical_records_visit (visit_id),
    CONSTRAINT fk_medical_records_visit FOREIGN KEY (visit_id) REFERENCES visits (id),
    CONSTRAINT fk_medical_records_locked_by FOREIGN KEY (locked_by) REFERENCES accounts (id),
    CONSTRAINT fk_medical_records_created_by FOREIGN KEY (created_by) REFERENCES accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bổ sung sau khi khóa: chỉ thêm dòng mới, không sửa bệnh án gốc.
CREATE TABLE record_addenda (
    id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    medical_record_id BIGINT UNSIGNED NOT NULL,
    content           TEXT NOT NULL,
    created_by        BIGINT UNSIGNED NOT NULL,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_record_addenda_record (medical_record_id),
    CONSTRAINT fk_record_addenda_record FOREIGN KEY (medical_record_id) REFERENCES medical_records (id),
    CONSTRAINT fk_record_addenda_created_by FOREIGN KEY (created_by) REFERENCES accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Không có sort_order: danh mục ICD-10 luôn xếp theo code.
CREATE TABLE icd10_codes (
    id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code       VARCHAR(10)  NOT NULL,
    name       VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_icd10_codes_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE record_diagnoses (
    id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    medical_record_id BIGINT UNSIGNED NOT NULL,
    icd10_code_id     BIGINT UNSIGNED NOT NULL,
    is_primary        TINYINT(1) NOT NULL DEFAULT 0,
    note              VARCHAR(255) NULL,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_record_diagnoses (medical_record_id, icd10_code_id),
    KEY idx_record_diagnoses_icd10 (icd10_code_id),
    CONSTRAINT fk_record_diagnoses_record FOREIGN KEY (medical_record_id) REFERENCES medical_records (id),
    CONSTRAINT fk_record_diagnoses_icd10 FOREIGN KEY (icd10_code_id) REFERENCES icd10_codes (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================================================================
-- Đơn thuốc và phiếu kho
-- ===========================================================================
-- dispensed_at NULL = chưa cấp phát.
CREATE TABLE prescriptions (
    id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    medical_record_id BIGINT UNSIGNED NOT NULL,
    note              VARCHAR(500) NULL,
    dispensed_at      DATETIME NULL,
    dispensed_by      BIGINT UNSIGNED NULL,
    created_by        BIGINT UNSIGNED NULL,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_prescriptions_record (medical_record_id),
    CONSTRAINT fk_prescriptions_record FOREIGN KEY (medical_record_id) REFERENCES medical_records (id),
    CONSTRAINT fk_prescriptions_dispensed_by FOREIGN KEY (dispensed_by) REFERENCES accounts (id),
    CONSTRAINT fk_prescriptions_created_by FOREIGN KEY (created_by) REFERENCES accounts (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE prescription_items (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    prescription_id BIGINT UNSIGNED NOT NULL,
    drug_id         BIGINT UNSIGNED NOT NULL,
    quantity        INT UNSIGNED NOT NULL,
    dosage          VARCHAR(255) NOT NULL,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_prescription_items_drug (prescription_id, drug_id),
    KEY idx_prescription_items_drug (drug_id),
    CONSTRAINT fk_prescription_items_prescription FOREIGN KEY (prescription_id) REFERENCES prescriptions (id),
    CONSTRAINT fk_prescription_items_drug FOREIGN KEY (drug_id) REFERENCES drugs (id),
    CONSTRAINT chk_prescription_items_quantity CHECK (quantity > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- quantity dương = phiếu nhập, âm = phiếu xuất. Phiếu xuất khi cấp phát có prescription_item_id.
-- Chỉ ghi thêm, không sửa, không xóa: tồn kho của lô luôn bằng tổng quantity.
CREATE TABLE stock_movements (
    id                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    drug_batch_id        BIGINT UNSIGNED NOT NULL,
    prescription_item_id BIGINT UNSIGNED NULL,
    quantity             INT NOT NULL,
    note                 VARCHAR(255) NULL,
    created_by           BIGINT UNSIGNED NULL,
    created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_stock_movements_batch (drug_batch_id, created_at),
    KEY idx_stock_movements_prescription_item (prescription_item_id),
    CONSTRAINT fk_stock_movements_batch FOREIGN KEY (drug_batch_id) REFERENCES drug_batches (id),
    CONSTRAINT fk_stock_movements_prescription_item FOREIGN KEY (prescription_item_id) REFERENCES prescription_items (id),
    CONSTRAINT fk_stock_movements_created_by FOREIGN KEY (created_by) REFERENCES accounts (id),
    CONSTRAINT chk_stock_movements_quantity CHECK (quantity <> 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================================================================
-- Dịch vụ khám, hóa đơn
-- ===========================================================================
-- specialty_id NULL = dịch vụ dùng chung cho mọi chuyên khoa.
CREATE TABLE services (
    id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    specialty_id BIGINT UNSIGNED NULL,
    code         VARCHAR(50)   NOT NULL,
    name         VARCHAR(150)  NOT NULL,
    price        DECIMAL(12,0) NOT NULL,
    is_active    TINYINT(1)    NOT NULL DEFAULT 1,
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_services_code (code),
    KEY idx_services_specialty (specialty_id),
    CONSTRAINT fk_services_specialty FOREIGN KEY (specialty_id) REFERENCES specialties (id),
    CONSTRAINT chk_services_price CHECK (price >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- paid_at NULL = chưa thanh toán.
CREATE TABLE invoices (
    id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    visit_id          BIGINT UNSIGNED NOT NULL,
    total_amount      DECIMAL(12,0) NOT NULL DEFAULT 0,
    payment_method_id BIGINT UNSIGNED NULL,
    paid_at           DATETIME NULL,
    collected_by      BIGINT UNSIGNED NULL,
    created_by        BIGINT UNSIGNED NULL,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_invoices_visit (visit_id),
    KEY idx_invoices_paid_at (paid_at),
    CONSTRAINT fk_invoices_visit FOREIGN KEY (visit_id) REFERENCES visits (id),
    CONSTRAINT fk_invoices_payment_method FOREIGN KEY (payment_method_id) REFERENCES payment_methods (id),
    CONSTRAINT fk_invoices_collected_by FOREIGN KEY (collected_by) REFERENCES accounts (id),
    CONSTRAINT fk_invoices_created_by FOREIGN KEY (created_by) REFERENCES accounts (id),
    CONSTRAINT chk_invoices_paid CHECK (paid_at IS NULL OR payment_method_id IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Mỗi dòng là một dịch vụ khám hoặc một thuốc trong đơn.
-- description, unit_price chép lại lúc lập hóa đơn, nên đổi bảng giá không làm đổi hóa đơn cũ.
CREATE TABLE invoice_items (
    id                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    invoice_id           BIGINT UNSIGNED NOT NULL,
    service_id           BIGINT UNSIGNED NULL,
    prescription_item_id BIGINT UNSIGNED NULL,
    description          VARCHAR(255)  NOT NULL,
    quantity             INT UNSIGNED  NOT NULL DEFAULT 1,
    unit_price           DECIMAL(12,0) NOT NULL,
    amount               DECIMAL(12,0) GENERATED ALWAYS AS (quantity * unit_price) STORED,
    created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_invoice_items_prescription_item (prescription_item_id),
    KEY idx_invoice_items_invoice (invoice_id),
    KEY idx_invoice_items_service (service_id),
    CONSTRAINT fk_invoice_items_invoice FOREIGN KEY (invoice_id) REFERENCES invoices (id),
    CONSTRAINT fk_invoice_items_service FOREIGN KEY (service_id) REFERENCES services (id),
    CONSTRAINT fk_invoice_items_prescription_item FOREIGN KEY (prescription_item_id) REFERENCES prescription_items (id),
    CONSTRAINT chk_invoice_items_source CHECK ((service_id IS NULL) <> (prescription_item_id IS NULL)),
    CONSTRAINT chk_invoice_items_quantity CHECK (quantity > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================================================================
-- Thông báo
-- ===========================================================================
-- Mỗi người nhận một dòng. read_at NULL = chưa đọc.
-- entity_type + entity_id trỏ tới đối tượng bất kỳ, giai đoạn 2 dùng lại cho cảnh báo chỉ số.
CREATE TABLE notifications (
    id                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    account_id           BIGINT UNSIGNED NOT NULL,
    notification_type_id BIGINT UNSIGNED NOT NULL,
    title                VARCHAR(255) NOT NULL,
    content              VARCHAR(500) NULL,
    entity_type          VARCHAR(100) NULL,
    entity_id            BIGINT UNSIGNED NULL,
    read_at              DATETIME NULL,
    created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_notifications_account (account_id, read_at, created_at),
    KEY idx_notifications_entity (entity_type, entity_id),
    CONSTRAINT fk_notifications_account FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_notifications_type FOREIGN KEY (notification_type_id) REFERENCES notification_types (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
