-- database/sql/V7__procedures.sql
-- Stored procedure backend gọi: DB::selectOne('CALL sp_...(?, ?)', [...]).
-- Mỗi SP tự mở và đóng transaction, nên KHÔNG gọi bên trong DB::transaction của Laravel.

-- migrate:fresh chỉ xóa bảng (kèm trigger), không xóa function và SP, nên phải xóa bản cũ trước khi tạo lại.
DROP PROCEDURE IF EXISTS sp_create_visit;
DROP PROCEDURE IF EXISTS sp_call_next_patient;
DROP PROCEDURE IF EXISTS sp_lock_medical_record;
DROP PROCEDURE IF EXISTS sp_create_invoice;
DROP PROCEDURE IF EXISTS sp_dispense_prescription;
DROP PROCEDURE IF EXISTS sp_create_daily_notifications;

DELIMITER $$

-- Tạo lượt khám hôm nay và cấp số thứ tự; có p_appointment_id thì đồng thời check-in lịch hẹn.
-- Khóa dòng bệnh nhân rồi dòng bác sĩ để hai lễ tân thao tác cùng lúc không trùng số, không trùng lượt.
-- Lỗi: PATIENT_NOT_FOUND, DOCTOR_NOT_AVAILABLE, APPOINTMENT_NOT_AVAILABLE, VISIT_ALREADY_OPEN (trigger).
-- Trả về: visit_id, queue_number.
CREATE PROCEDURE sp_create_visit(
    IN p_patient_id BIGINT UNSIGNED,
    IN p_doctor_id BIGINT UNSIGNED,
    IN p_priority_type_id BIGINT UNSIGNED,
    IN p_appointment_id BIGINT UNSIGNED,
    IN p_reason VARCHAR(255),
    IN p_account_id BIGINT UNSIGNED
)
BEGIN
    DECLARE v_patient_id, v_specialty_id, v_appointment_id, v_visit_id BIGINT UNSIGNED;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT id INTO v_patient_id FROM patients WHERE id = p_patient_id AND deleted_at IS NULL FOR UPDATE;
    IF v_patient_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PATIENT_NOT_FOUND: Không tìm thấy bệnh nhân.';
    END IF;

    SELECT specialty_id INTO v_specialty_id FROM staff
    WHERE id = p_doctor_id AND is_active = 1 AND deleted_at IS NULL FOR UPDATE;
    IF v_specialty_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'DOCTOR_NOT_AVAILABLE: Bác sĩ không còn làm việc hoặc chưa có chuyên khoa.';
    END IF;

    IF p_appointment_id IS NOT NULL THEN
        SELECT a.id INTO v_appointment_id
        FROM appointments a JOIN appointment_statuses s ON s.id = a.appointment_status_id
        WHERE a.id = p_appointment_id AND a.patient_id = p_patient_id
          AND s.code = 'booked' AND DATE(a.scheduled_at) = CURDATE()
        FOR UPDATE OF a;
        IF v_appointment_id IS NULL THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'APPOINTMENT_NOT_AVAILABLE: Lịch hẹn không phải của bệnh nhân này trong hôm nay hoặc đã được xử lý.';
        END IF;

        UPDATE appointments SET appointment_status_id = (SELECT id FROM appointment_statuses WHERE code = 'checked_in')
        WHERE id = p_appointment_id;
    END IF;

    INSERT INTO visits (patient_id, doctor_id, specialty_id, visit_type_id, visit_status_id, priority_type_id,
                        appointment_id, visit_date, queue_number, reason, created_by)
    VALUES (
        p_patient_id, p_doctor_id, v_specialty_id,
        (SELECT id FROM visit_types WHERE code = 'on_site'),
        (SELECT id FROM visit_statuses WHERE code = 'waiting'),
        p_priority_type_id, p_appointment_id, CURDATE(),
        fn_next_queue_number(p_doctor_id, CURDATE()), p_reason, p_account_id
    );
    SET v_visit_id = LAST_INSERT_ID();

    COMMIT;
    SELECT id AS visit_id, queue_number FROM visits WHERE id = v_visit_id;
END$$

-- Gọi bệnh nhân kế tiếp trong hôm nay: đối tượng ưu tiên trước, rồi theo số thứ tự.
-- Lỗi: VISIT_IN_PROGRESS, QUEUE_EMPTY. Trả về: visit_id.
CREATE PROCEDURE sp_call_next_patient(IN p_doctor_id BIGINT UNSIGNED)
BEGIN
    DECLARE v_doctor_id, v_visit_id BIGINT UNSIGNED;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- Khóa dòng bác sĩ: bấm hai lần liên tiếp không gọi hai người.
    SELECT id INTO v_doctor_id FROM staff WHERE id = p_doctor_id FOR UPDATE;

    IF EXISTS (
        SELECT 1 FROM visits v JOIN visit_statuses s ON s.id = v.visit_status_id
        WHERE v.doctor_id = p_doctor_id AND v.visit_date = CURDATE() AND s.code = 'in_progress'
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VISIT_IN_PROGRESS: Đang khám một bệnh nhân, hãy khóa bệnh án trước khi gọi người tiếp theo.';
    END IF;

    SELECT v.id INTO v_visit_id
    FROM visits v JOIN visit_statuses s ON s.id = v.visit_status_id
    WHERE v.doctor_id = p_doctor_id AND v.visit_date = CURDATE() AND s.code = 'waiting'
    ORDER BY v.priority_type_id IS NULL, v.queue_number
    LIMIT 1
    FOR UPDATE OF v;
    IF v_visit_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'QUEUE_EMPTY: Không còn bệnh nhân chờ khám.';
    END IF;

    UPDATE visits
    SET visit_status_id = (SELECT id FROM visit_statuses WHERE code = 'in_progress'), called_at = NOW()
    WHERE id = v_visit_id;

    COMMIT;
    SELECT v_visit_id AS visit_id;
END$$

-- Khóa bệnh án. Trigger chuyển lượt khám sang "Chờ thanh toán" và ghi nhật ký.
-- Lỗi: DIAGNOSIS_REQUIRED, RECORD_LOCKED (trigger).
CREATE PROCEDURE sp_lock_medical_record(IN p_medical_record_id BIGINT UNSIGNED, IN p_account_id BIGINT UNSIGNED)
BEGIN
    IF NOT EXISTS (SELECT 1 FROM record_diagnoses WHERE medical_record_id = p_medical_record_id) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'DIAGNOSIS_REQUIRED: Cần có ít nhất một chẩn đoán trước khi khóa bệnh án.';
    END IF;

    UPDATE medical_records SET is_locked = 1, locked_at = NOW(), locked_by = p_account_id
    WHERE id = p_medical_record_id;
END$$

-- Lập hóa đơn cho lượt khám đang chờ thanh toán: các dịch vụ được chọn và toàn bộ thuốc trong đơn.
-- p_service_ids là mảng JSON, ví dụ '[1, 5]'.
-- Lỗi: VISIT_NOT_AWAITING_PAYMENT, INVOICE_EXISTS, SERVICE_NOT_AVAILABLE. Trả về: invoice_id, total_amount.
CREATE PROCEDURE sp_create_invoice(
    IN p_visit_id BIGINT UNSIGNED,
    IN p_service_ids JSON,
    IN p_account_id BIGINT UNSIGNED
)
BEGIN
    DECLARE v_visit_id, v_invoice_id BIGINT UNSIGNED;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT v.id INTO v_visit_id
    FROM visits v JOIN visit_statuses s ON s.id = v.visit_status_id
    WHERE v.id = p_visit_id AND s.code = 'awaiting_payment'
    FOR UPDATE OF v;
    IF v_visit_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VISIT_NOT_AWAITING_PAYMENT: Lượt khám chưa đến bước thanh toán hoặc đã hoàn tất.';
    END IF;
    IF EXISTS (SELECT 1 FROM invoices WHERE visit_id = p_visit_id) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INVOICE_EXISTS: Lượt khám này đã có hóa đơn.';
    END IF;

    INSERT INTO invoices (visit_id, created_by) VALUES (p_visit_id, p_account_id);
    SET v_invoice_id = LAST_INSERT_ID();

    INSERT INTO invoice_items (invoice_id, service_id, description, quantity, unit_price)
    SELECT v_invoice_id, s.id, s.name, 1, s.price
    FROM services s
    WHERE s.is_active = 1 AND s.id MEMBER OF (p_service_ids);
    IF ROW_COUNT() = 0 OR ROW_COUNT() <> JSON_LENGTH(p_service_ids) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'SERVICE_NOT_AVAILABLE: Dịch vụ khám không tồn tại, đã ngừng hoặc bị chọn trùng.';
    END IF;

    INSERT INTO invoice_items (invoice_id, prescription_item_id, description, quantity, unit_price)
    SELECT v_invoice_id, pi.id, d.name, pi.quantity, d.unit_price
    FROM medical_records r
    JOIN prescriptions p ON p.medical_record_id = r.id
    JOIN prescription_items pi ON pi.prescription_id = p.id
    JOIN drugs d ON d.id = pi.drug_id
    WHERE r.visit_id = p_visit_id;

    UPDATE invoices SET total_amount = fn_invoice_total(v_invoice_id) WHERE id = v_invoice_id;

    COMMIT;
    SELECT id AS invoice_id, total_amount FROM invoices WHERE id = v_invoice_id;
END$$

-- Cấp phát cả đơn thuốc: cursor duyệt các lô còn hạn, lô hết hạn trước thì trừ trước (FEFO).
-- Thiếu một thuốc thì không cấp phát thuốc nào.
-- Lỗi: PRESCRIPTION_NOT_READY, PRESCRIPTION_DISPENSED, INSUFFICIENT_STOCK.
-- shortcut: hai đơn trùng nhiều thuốc cấp phát cùng lúc có thể deadlock, MySQL hủy một bên và người dùng bấm lại;
-- nếu gặp thường xuyên thì khóa trước các dòng drugs theo thứ tự id.
CREATE PROCEDURE sp_dispense_prescription(IN p_prescription_id BIGINT UNSIGNED, IN p_account_id BIGINT UNSIGNED)
BEGIN
    DECLARE v_done, v_is_paid TINYINT DEFAULT 0;
    DECLARE v_dispensed_at DATETIME;
    DECLARE v_item_id, v_current_item_id, v_batch_id BIGINT UNSIGNED;
    DECLARE v_item_quantity, v_batch_quantity, v_remaining, v_take INT;

    DECLARE cur_batches CURSOR FOR
        SELECT pi.id, pi.quantity, b.id, b.quantity_on_hand
        FROM prescription_items pi
        JOIN drug_batches b ON b.drug_id = pi.drug_id
        WHERE pi.prescription_id = p_prescription_id AND b.quantity_on_hand > 0 AND b.expiry_date >= CURDATE()
        ORDER BY pi.id, b.expiry_date, b.id
        FOR UPDATE OF b;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT p.dispensed_at, i.paid_at IS NOT NULL INTO v_dispensed_at, v_is_paid
    FROM prescriptions p
    JOIN medical_records r ON r.id = p.medical_record_id
    JOIN invoices i ON i.visit_id = r.visit_id
    WHERE p.id = p_prescription_id
    FOR UPDATE OF p;
    IF v_is_paid = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PRESCRIPTION_NOT_READY: Chưa thanh toán hóa đơn nên chưa cấp phát thuốc được.';
    END IF;
    IF v_dispensed_at IS NOT NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PRESCRIPTION_DISPENSED: Đơn thuốc này đã được cấp phát.';
    END IF;

    SET v_done = 0;
    OPEN cur_batches;
    batch_loop: LOOP
        FETCH cur_batches INTO v_item_id, v_item_quantity, v_batch_id, v_batch_quantity;
        IF v_done = 1 THEN
            LEAVE batch_loop;
        END IF;

        IF NOT (v_item_id <=> v_current_item_id) THEN
            SET v_current_item_id = v_item_id, v_remaining = v_item_quantity;
        END IF;

        IF v_remaining > 0 THEN
            SET v_take = LEAST(v_remaining, v_batch_quantity);
            INSERT INTO stock_movements (drug_batch_id, prescription_item_id, quantity, note, created_by)
            VALUES (v_batch_id, v_item_id, -v_take, 'Cấp phát theo đơn', p_account_id);
            SET v_remaining = v_remaining - v_take;
        END IF;
    END LOOP;
    CLOSE cur_batches;

    IF EXISTS (
        SELECT 1 FROM prescription_items pi
        WHERE pi.prescription_id = p_prescription_id
          AND pi.quantity > (SELECT COALESCE(-SUM(m.quantity), 0) FROM stock_movements m WHERE m.prescription_item_id = pi.id)
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INSUFFICIENT_STOCK: Tồn kho không đủ để cấp phát đơn thuốc này.';
    END IF;

    UPDATE prescriptions SET dispensed_at = NOW(), dispensed_by = p_account_id WHERE id = p_prescription_id;

    COMMIT;
END$$

-- Quét thuốc dưới mức tồn tối thiểu, lô còn hàng đã hết hạn hoặc hết hạn trong 30 ngày tới, lịch hẹn ngày mai và tạo thông báo
-- cho mọi tài khoản đang hoạt động có quyền liên quan. Chạy lại trong ngày không tạo trùng.
CREATE PROCEDURE sp_create_daily_notifications()
BEGIN
    DECLARE v_done TINYINT DEFAULT 0;
    DECLARE v_type_code, v_permission_code, v_entity_type VARCHAR(100);
    DECLARE v_title VARCHAR(255);
    DECLARE v_content VARCHAR(500);
    DECLARE v_entity_id BIGINT UNSIGNED;

    DECLARE cur_events CURSOR FOR
        SELECT 'low_stock', 'pharmacy.manage', CONCAT('Sắp hết hàng: ', d.name),
               CONCAT('Còn ', fn_available_stock(d.id), ' ', d.unit, ', mức tối thiểu ', d.min_stock, '.'), 'drugs', d.id
        FROM drugs d
        WHERE d.is_active = 1 AND fn_available_stock(d.id) < d.min_stock
        UNION ALL
        SELECT 'batch_expiring', 'pharmacy.manage', CONCAT(IF(b.expiry_date < CURDATE(), 'Lô đã hết hạn: ', 'Lô sắp hết hạn: '), d.name),
               CONCAT('Lô ', b.batch_number, ' hạn dùng ', DATE_FORMAT(b.expiry_date, '%d/%m/%Y'), ', còn ', b.quantity_on_hand, ' ', d.unit, '.'),
               'drug_batches', b.id
        FROM drug_batches b JOIN drugs d ON d.id = b.drug_id
        WHERE b.quantity_on_hand > 0 AND b.expiry_date <= CURDATE() + INTERVAL 30 DAY
        UNION ALL
        SELECT 'appointment_tomorrow', 'appointment.manage', CONCAT('Lịch hẹn ngày mai: ', p.full_name),
               CONCAT(DATE_FORMAT(a.scheduled_at, '%H:%i'), ', bác sĩ ', st.full_name, '.'), 'appointments', a.id
        FROM appointments a
        JOIN appointment_statuses s ON s.id = a.appointment_status_id
        JOIN patients p ON p.id = a.patient_id
        JOIN staff st ON st.id = a.doctor_id
        WHERE s.code = 'booked' AND DATE(a.scheduled_at) = CURDATE() + INTERVAL 1 DAY;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;

    OPEN cur_events;
    event_loop: LOOP
        FETCH cur_events INTO v_type_code, v_permission_code, v_title, v_content, v_entity_type, v_entity_id;
        IF v_done = 1 THEN
            LEAVE event_loop;
        END IF;

        INSERT INTO notifications (account_id, notification_type_id, title, content, entity_type, entity_id)
        SELECT DISTINCT ac.id, t.id, v_title, v_content, v_entity_type, v_entity_id
        FROM accounts ac
        JOIN account_roles ar ON ar.account_id = ac.id
        JOIN role_permissions rp ON rp.role_id = ar.role_id
        JOIN permissions pe ON pe.id = rp.permission_id AND pe.code = v_permission_code
        JOIN notification_types t ON t.code = v_type_code
        WHERE ac.is_active = 1 AND ac.deleted_at IS NULL
          AND NOT EXISTS (
              SELECT 1 FROM notifications n
              WHERE n.account_id = ac.id AND n.notification_type_id = t.id
                AND n.entity_type = v_entity_type AND n.entity_id = v_entity_id AND n.created_at >= CURDATE()
          );
    END LOOP;
    CLOSE cur_events;
END$$

DELIMITER ;
