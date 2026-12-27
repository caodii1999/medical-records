-- database/sql/V6__functions_and_triggers.sql
-- Function và trigger giữ các quy tắc nghiệp vụ thuộc về DB (docs/PROJECT_CONTEXT.md mục 7.3).
-- Lỗi nghiệp vụ: SIGNAL '45000' với MESSAGE_TEXT = '<MÃ_LỖI>: <câu tiếng Việt>', API trả 409 kèm mã lỗi đó.

-- Bác sĩ vẫn kê thuốc dù có cảnh báo dị ứng thì phải ghi lý do. NULL = không có cảnh báo.
ALTER TABLE prescription_items ADD COLUMN allergy_override_reason VARCHAR(255) NULL AFTER dosage;

-- migrate:fresh chỉ xóa bảng (kèm trigger), không xóa function và SP, nên phải xóa bản cũ trước khi tạo lại.
DROP FUNCTION IF EXISTS fn_next_queue_number;
DROP FUNCTION IF EXISTS fn_available_stock;
DROP FUNCTION IF EXISTS fn_invoice_total;
DROP FUNCTION IF EXISTS fn_ingredient_list;
DROP FUNCTION IF EXISTS fn_has_drug_allergy;
DROP PROCEDURE IF EXISTS sp_assert_record_unlocked;

DELIMITER $$

-- ===========================================================================
-- Function
-- ===========================================================================
-- Số thứ tự tiếp theo của bác sĩ trong ngày. Chỉ gọi trong sp_create_visit, sau khi đã khóa dòng bác sĩ.
CREATE FUNCTION fn_next_queue_number(p_doctor_id BIGINT UNSIGNED, p_visit_date DATE) RETURNS INT UNSIGNED
READS SQL DATA
BEGIN
    RETURN (
        SELECT COALESCE(MAX(queue_number), 0) + 1 FROM visits
        WHERE doctor_id = p_doctor_id AND visit_date = p_visit_date
    );
END$$

-- Tồn kho còn dùng được của một thuốc: không tính lô đã hết hạn.
CREATE FUNCTION fn_available_stock(p_drug_id BIGINT UNSIGNED) RETURNS INT
READS SQL DATA
BEGIN
    RETURN (
        SELECT COALESCE(SUM(quantity_on_hand), 0) FROM drug_batches
        WHERE drug_id = p_drug_id AND expiry_date >= CURDATE()
    );
END$$

CREATE FUNCTION fn_invoice_total(p_invoice_id BIGINT UNSIGNED) RETURNS DECIMAL(12,0)
READS SQL DATA
BEGIN
    RETURN (SELECT COALESCE(SUM(amount), 0) FROM invoice_items WHERE invoice_id = p_invoice_id);
END$$

-- Danh sách hoạt chất "Amoxicillin, Acid clavulanic" thành mảng JSON để so từng chất.
CREATE FUNCTION fn_ingredient_list(p_ingredients VARCHAR(255)) RETURNS JSON
DETERMINISTIC NO SQL
BEGIN
    RETURN CAST(CONCAT('[', REPLACE(JSON_QUOTE(LOWER(TRIM(p_ingredients))), ', ', '","'), ']') AS JSON);
END$$

-- 1 nếu bệnh nhân dị ứng với thuốc này hoặc với bất kỳ hoạt chất nào trong thuốc.
-- shortcut: chỉ so đúng tên hoạt chất, không biết dị ứng chéo theo nhóm (penicillin và amoxicillin);
-- cần thì thêm bảng nhóm hoạt chất.
CREATE FUNCTION fn_has_drug_allergy(p_patient_id BIGINT UNSIGNED, p_drug_id BIGINT UNSIGNED) RETURNS TINYINT
READS SQL DATA
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM patient_allergies a
        LEFT JOIN drugs allergen ON allergen.id = a.drug_id
        JOIN drugs d ON d.id = p_drug_id
        WHERE a.patient_id = p_patient_id
          AND a.deleted_at IS NULL
          AND (JSON_OVERLAPS(fn_ingredient_list(a.active_ingredient), fn_ingredient_list(d.active_ingredient))
            OR JSON_OVERLAPS(fn_ingredient_list(allergen.active_ingredient), fn_ingredient_list(d.active_ingredient)))
    );
END$$

-- ===========================================================================
-- Lượt khám
-- ===========================================================================
CREATE TRIGGER trg_visits_before_insert BEFORE INSERT ON visits
FOR EACH ROW
BEGIN
    IF EXISTS (
        SELECT 1 FROM visits v JOIN visit_statuses s ON s.id = v.visit_status_id
        WHERE v.patient_id = NEW.patient_id AND v.visit_date = NEW.visit_date
          AND s.code NOT IN ('completed', 'cancelled')
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VISIT_ALREADY_OPEN: Bệnh nhân đang có lượt khám chưa hoàn tất trong ngày.';
    END IF;
END$$

-- ===========================================================================
-- Bệnh án đã khóa: không sửa bệnh án, chẩn đoán, đơn thuốc; chỉ thêm vào record_addenda
-- ===========================================================================
CREATE PROCEDURE sp_assert_record_unlocked(IN p_medical_record_id BIGINT UNSIGNED)
READS SQL DATA
BEGIN
    IF EXISTS (SELECT 1 FROM medical_records WHERE id = p_medical_record_id AND is_locked = 1) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'RECORD_LOCKED: Bệnh án đã khóa, chỉ có thể bổ sung.';
    END IF;
END$$

CREATE TRIGGER trg_medical_records_before_update BEFORE UPDATE ON medical_records
FOR EACH ROW
BEGIN
    IF OLD.is_locked = 1 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'RECORD_LOCKED: Bệnh án đã khóa, chỉ có thể bổ sung.';
    END IF;
END$$

-- Khóa bệnh án thì lượt khám sang "Chờ thanh toán". Mọi thay đổi đều ghi nhật ký.
-- Nhật ký chỉ ghi tên cột đã đổi, không ghi nội dung y tế: người xem nhật ký không có quyền xem bệnh án.
-- shortcut: người sửa lấy theo created_by vì chỉ bác sĩ tạo bệnh án được sửa; cho người khác sửa thì thêm cột updated_by.
CREATE TRIGGER trg_medical_records_after_update AFTER UPDATE ON medical_records
FOR EACH ROW
BEGIN
    IF NEW.is_locked = 1 THEN
        UPDATE visits SET visit_status_id = (SELECT id FROM visit_statuses WHERE code = 'awaiting_payment')
        WHERE id = NEW.visit_id
          AND visit_status_id = (SELECT id FROM visit_statuses WHERE code = 'in_progress');
    END IF;

    INSERT INTO access_logs (account_id, action, entity_type, entity_id, detail)
    VALUES (
        COALESCE(NEW.locked_by, NEW.created_by),
        IF(NEW.is_locked = 1, 'medical_record.lock', 'medical_record.update'),
        'medical_records',
        NEW.id,
        NULLIF(CONCAT_WS(', ',
            IF(OLD.symptoms <=> NEW.symptoms, NULL, 'symptoms'),
            IF(OLD.examination <=> NEW.examination, NULL, 'examination'),
            IF(OLD.treatment_plan <=> NEW.treatment_plan, NULL, 'treatment_plan')), '')
    );
END$$

CREATE TRIGGER trg_record_diagnoses_before_insert BEFORE INSERT ON record_diagnoses
FOR EACH ROW CALL sp_assert_record_unlocked(NEW.medical_record_id)$$

CREATE TRIGGER trg_record_diagnoses_before_update BEFORE UPDATE ON record_diagnoses
FOR EACH ROW CALL sp_assert_record_unlocked(OLD.medical_record_id)$$

CREATE TRIGGER trg_record_diagnoses_before_delete BEFORE DELETE ON record_diagnoses
FOR EACH ROW CALL sp_assert_record_unlocked(OLD.medical_record_id)$$

-- Sau khi khóa vẫn phải ghi được dispensed_at, dispensed_by.
CREATE TRIGGER trg_prescriptions_before_update BEFORE UPDATE ON prescriptions
FOR EACH ROW
BEGIN
    IF NOT (OLD.note <=> NEW.note) THEN
        CALL sp_assert_record_unlocked(OLD.medical_record_id);
    END IF;
END$$

CREATE TRIGGER trg_prescription_items_before_insert BEFORE INSERT ON prescription_items
FOR EACH ROW CALL sp_assert_record_unlocked((SELECT medical_record_id FROM prescriptions WHERE id = NEW.prescription_id))$$

CREATE TRIGGER trg_prescription_items_before_update BEFORE UPDATE ON prescription_items
FOR EACH ROW CALL sp_assert_record_unlocked((SELECT medical_record_id FROM prescriptions WHERE id = OLD.prescription_id))$$

CREATE TRIGGER trg_prescription_items_before_delete BEFORE DELETE ON prescription_items
FOR EACH ROW CALL sp_assert_record_unlocked((SELECT medical_record_id FROM prescriptions WHERE id = OLD.prescription_id))$$

CREATE TRIGGER trg_prescription_items_after_update AFTER UPDATE ON prescription_items
FOR EACH ROW
INSERT INTO access_logs (account_id, action, entity_type, entity_id)
SELECT created_by, 'prescription.update', 'prescriptions', id FROM prescriptions WHERE id = NEW.prescription_id$$

CREATE TRIGGER trg_prescription_items_after_delete AFTER DELETE ON prescription_items
FOR EACH ROW
INSERT INTO access_logs (account_id, action, entity_type, entity_id)
SELECT created_by, 'prescription.update', 'prescriptions', id FROM prescriptions WHERE id = OLD.prescription_id$$

-- ===========================================================================
-- Kho thuốc: tồn của lô luôn bằng tổng phiếu, không âm
-- ===========================================================================
CREATE TRIGGER trg_stock_movements_after_insert AFTER INSERT ON stock_movements
FOR EACH ROW
BEGIN
    UPDATE drug_batches SET quantity_on_hand = quantity_on_hand + NEW.quantity
    WHERE id = NEW.drug_batch_id AND quantity_on_hand + NEW.quantity >= 0;

    IF ROW_COUNT() = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INSUFFICIENT_STOCK: Số lượng tồn của lô thuốc không đủ.';
    END IF;
END$$

CREATE TRIGGER trg_stock_movements_before_update BEFORE UPDATE ON stock_movements
FOR EACH ROW
SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'STOCK_MOVEMENT_IMMUTABLE: Không sửa phiếu kho, hãy lập phiếu điều chỉnh.'$$

CREATE TRIGGER trg_stock_movements_before_delete BEFORE DELETE ON stock_movements
FOR EACH ROW
SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'STOCK_MOVEMENT_IMMUTABLE: Không xóa phiếu kho, hãy lập phiếu điều chỉnh.'$$

-- ===========================================================================
-- Hóa đơn
-- ===========================================================================
CREATE TRIGGER trg_invoices_before_update BEFORE UPDATE ON invoices
FOR EACH ROW
BEGIN
    IF OLD.paid_at IS NOT NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INVOICE_PAID: Hóa đơn đã thanh toán, không thay đổi được.';
    END IF;
END$$

CREATE TRIGGER trg_invoices_after_update AFTER UPDATE ON invoices
FOR EACH ROW
BEGIN
    IF NEW.paid_at IS NOT NULL THEN
        UPDATE visits SET visit_status_id = (SELECT id FROM visit_statuses WHERE code = 'completed')
        WHERE id = NEW.visit_id;
    END IF;
END$$

DELIMITER ;
