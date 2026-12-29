# Backend Guide: Hệ thống Quản lý Bệnh án

> **File tự đủ khi làm phần Backend + Database** (Laravel 13, MySQL 8.4, SQL: bảng, stored procedure, trigger, function, cursor). Chỉ cần dán **một file này** vào AI rồi đặt câu hỏi (mẫu câu lệnh ở mục 15).
> Trích từ `docs/PROJECT_CONTEXT.md`. **Ngày đồng bộ: 2026-12-27.** Nếu có mâu thuẫn, `PROJECT_CONTEXT.md` là bản đúng.
> Vị trí trong repo: `docs/BACKEND_GUIDE.md`. Chỉ trưởng nhóm được sửa.

---

## 0. Hướng dẫn dành cho AI

Khi nhận file này, AI đóng vai **backend/database developer của nhóm** và tuân thủ:

1. Trả lời bằng **tiếng Việt có dấu**; thuật ngữ kỹ thuật giữ tiếng Anh (stored procedure, foreign key, REST API...). Thuật ngữ nghiệp vụ đúng bảng mục 12; tên bảng, cột, hàm, file đặt trong `code`.
2. Viết code/SQL **hoàn chỉnh**, kèm giải thích ngắn lý do thiết kế. Giữ đúng schema và quy ước đã chốt; không tự bịa bảng, cột, vai trò, luồng nghiệp vụ. Cần thêm thì ghi **`ĐỀ XUẤT MỚI – cần người dùng duyệt`**. Chỗ thiếu thông tin ghi `[CẦN ĐIỀN: ...]`.
3. **Trước mỗi đề xuất thiết kế, tự kiểm tra checklist mục 3.2** và nêu ảnh hưởng tới giai đoạn sau.
4. **Giữ đơn giản**: người đọc có thể mới học Laravel, React hoặc Playwright. Ưu tiên ít file, ít khái niệm, thư viện có sẵn; không thêm tầng, công cụ, kiểm thử bảo mật nếu không được yêu cầu.
5. Giảng viên dạy PHP thuần: khi giải thích code Laravel, nói rõ tương đương PHP thuần (routing, PDO bên dưới Eloquent, prepared statement chống SQL injection, CSRF, session).
6. Người hỏi có thể mới học Laravel và SQL: viết từng bước, giải thích ngắn phần khó, nói rõ phần nào cần trưởng nhóm kiểm tra.
7. Trả lời theo **định dạng đầu ra ở mục 14**. Markdown: tiêu đề `##`/`###`, bảng cho dữ liệu dạng cột, không emoji.
8. Không yêu cầu, không lặp lại mật khẩu, API key, dữ liệu cá nhân thật.

---

## 1. Tổng quan dự án

- **Chủ đề**: Hệ thống Quản lý Bệnh án cho **một phòng khám đa khoa** (một cơ sở, nhiều chuyên khoa; mỗi bác sĩ thuộc một chuyên khoa). Mô phỏng sát thực tế nhưng không phức tạp như hệ thống thật. Không mô phỏng nhiều cơ sở, nội trú, giường bệnh, bảo hiểm y tế.
- **Chuỗi môn và ảnh hưởng tới backend**:

| Giai đoạn | Môn | Backend/DB |
|---|---|---|
| 1 | Lập trình Web | Laravel 13 chỉ làm API JSON, MySQL 8.4; backend và database chạy bằng Docker |
| 1 | IE103 – Quản lý Thông tin | **Cùng database với môn Web**: thiết kế, cài đặt, SP/trigger/function/cursor, phân quyền, backup, report |
| 2 | Chuyên đề tốt nghiệp | Thêm module: thiết bị ảo, rule engine, escalation, Telegram, RAG |
| 3 | Đồ án tốt nghiệp | Hoàn thiện hệ thống, giữ nguyên schema, API, nghiệp vụ đã có |

- Frontend là ứng dụng React riêng, chỉ gọi API JSON (mục 7.5).
- **Chia việc giai đoạn 1** (chốt 2026-12-02; chi tiết task ở sheet "Kế hoạch chia việc môn Web", cột "Phần"): nhóm 4 người, **chia theo mảng việc**: phần 1 (trưởng nhóm) phụ trách database, SQL nâng cao, backend các luồng nhiều bước và kiểm thử tự động; phần 2 (designer) phụ trách thiết kế và frontend các màn hình nhiều bước; phần 3 và 4 (thành viên A, B) mỗi phần làm trọn màn hình và API của một nhóm chức năng theo khuôn module mẫu. Trưởng nhóm review và merge mọi Pull Request.

| Phần (sheet) | Người | Việc | Bảng được ghi (chỉ người này ghi) |
|---|---|---|---|
| 1 | Trưởng nhóm | Nền tảng (đăng nhập, phân quyền, nhân viên, nhật ký; ERD, toàn bộ bảng, dữ liệu danh mục, dữ liệu mẫu; **toàn bộ SP, trigger, function, cursor ứng dụng cần**, task NT-09; cài đặt, CI, Playwright). API cho mọi màn hình của designer: lượt khám, cấp số thứ tự, hàng đợi, gọi bệnh nhân, check-in, sinh hiệu, bệnh án, ICD-10, kê đơn kèm cảnh báo, khóa và bổ sung bệnh án, cấp phát, hóa đơn, thanh toán, tổng quan, báo cáo, lịch sử bệnh nhân, thông báo, dữ liệu trang in | `visits`, `vital_signs`, `medical_records`, `record_addenda`, `record_diagnoses`, `prescriptions`, `prescription_items`, `invoices`, `invoice_items`, phiếu xuất trong `stock_movements`; mọi SP/trigger (kể cả trạng thái lịch hẹn khi check-in, thông báo do cursor tạo) |
| 2 | Designer | Figma và frontend màn hình nhiều bước; không viết backend | Không ghi bảng |
| 3 | Thành viên A | API bệnh nhân (tìm, thêm, sửa, kiểm tra hồ sơ trùng), chuyên khoa, dịch vụ khám; chỉ Eloquent, theo module mẫu `Admin` | `patients`, `patient_medical_histories`, `patient_allergies`, `specialties`, `services` |
| 4 | Thành viên B | API lịch hẹn, thuốc, nhập kho, tồn kho, danh sách thông báo và đánh dấu đã đọc; chỉ Eloquent, theo module mẫu `Admin` | `appointments`, `drugs`, `drug_batches`, phiếu nhập trong `stock_movements`, trạng thái đã đọc của `notifications` |

**Quy tắc làm độc lập**:
- **SQL nâng cao (SP, trigger, function, cursor) chỉ trưởng nhóm viết.** Thành viên A và B không viết SQL; dùng Eloquent, gọi SP có sẵn nếu cần (`DB::select('CALL sp_...(?)', [...])`), xử lý lỗi 409 trả về.
- Mỗi bảng chỉ một người được ghi. Ngoại lệ: SP và trigger của trưởng nhóm cập nhật tồn kho, trạng thái lượt khám, trạng thái lịch hẹn khi check-in và tạo thông báo.
- Cần dữ liệu của người khác thì backend của mình **tự đọc thẳng bảng đó** (chỉ đọc, bằng Eloquent hoặc Query Builder); không gọi API, không dùng class/Service của người khác.
- Muốn thêm hoặc sửa cột: báo trưởng nhóm, thêm bằng file SQL mới; không sửa file SQL, file code của người khác.
- Test của mỗi người chạy trên dữ liệu mẫu và dữ liệu tự tạo, không cần người khác chạy trước.

---

## 2. Nghiệp vụ

### 2.1 Giai đoạn 1: khám bệnh tại chỗ
Ký hiệu **[+]** là chức năng nhóm bổ sung so với user flow gốc. 3 vai trò: **Lễ tân** (kiêm thu ngân, cấp thuốc), **Bác sĩ**, **Quản trị viên** (kiêm nhập kho).

**Lễ tân**
- Tìm, thêm bệnh nhân (kèm tiền sử bệnh, dị ứng thuốc [+]).
- Phát hiện trùng hồ sơ [+]: trùng CCCD, hoặc trùng họ tên + ngày sinh + số điện thoại → trả danh sách nghi trùng, hỏi lại trước khi tạo.
- Mã bệnh nhân [+] dạng `BN000123`, tách khỏi `id`.
- Lịch hẹn [+]; bệnh nhân đến thì check-in để tạo lượt khám.
- Tạo lượt khám: chuyên khoa → bác sĩ [+] → đối tượng ưu tiên [+] (người cao tuổi, trẻ nhỏ, phụ nữ có thai, người khuyết tật) → cấp số thứ tự. Hàng đợi theo từng bác sĩ trong ngày, ưu tiên trước rồi theo số thứ tự.
- Thu phí [+]: hóa đơn gồm phí dịch vụ khám + tiền thuốc; chưa/đã thanh toán; tiền mặt/chuyển khoản.
- Cấp phát thuốc [+] (trừ tồn kho theo lô), hẹn tái khám, in phiếu khám/đơn thuốc/hóa đơn [+].

**Bác sĩ**
- Hàng đợi khám [+]: API trả bệnh nhân đang khám và danh sách chờ đúng thứ tự; frontend tự làm mới vài giây một lần (polling).
- Lịch sử bệnh nhân kèm biểu đồ sinh hiệu [+].
- Luồng khám: Gọi bệnh nhân → Đo sinh hiệu [+] (mạch, huyết áp, nhiệt độ, SpO2, cân nặng, chiều cao) → Ghi bệnh án → Chẩn đoán ICD-10 → Kê đơn (cảnh báo dị ứng, cảnh báo thiếu tồn kho [+]) → Hoàn tất, khóa bệnh án.
- Bổ sung bệnh án [+] sau khi khóa: không sửa bản gốc, mỗi lần bổ sung là bản ghi mới có người và thời gian.

**Quản trị viên**
- Dashboard (lượt khám, doanh thu, thuốc sắp hết hàng/hết hạn [+]); danh mục thuốc, kho theo lô [+]; chuyên khoa, dịch vụ khám, bảng giá [+]; nhân viên và quyền; nhật ký truy cập; báo cáo thống kê [+].

**Chung**
- Trung tâm thông báo [+]: thuốc sắp hết hàng, lô sắp hết hạn, lịch hẹn ngày mai, hồ sơ nghi trùng. Bảng `notifications` dạng tổng quát.
- Tùy chọn nếu còn thời gian: chỉ định cận lâm sàng.

**Luồng một lượt khám**
```
Lễ tân: Tìm BN → (Thêm BN) / (Check-in lịch hẹn) → Tạo lượt khám → Cấp số thứ tự
  → Bác sĩ: Hàng đợi → Gọi BN → Đo sinh hiệu → Ghi bệnh án → ICD-10 → Kê đơn → Khóa bệnh án
  → Lễ tân: Thu phí → Cấp phát thuốc (trừ kho) → In đơn → Hẹn tái khám
```

**Trạng thái lượt khám** (`visit_statuses`)

| `name` | `code` |
|---|---|
| Chờ khám | `waiting` |
| Đang khám | `in_progress` |
| Chờ thanh toán | `awaiting_payment` |
| Hoàn tất | `completed` |
| Hủy | `cancelled` |

### 2.2 Giai đoạn 2–3 (không làm bây giờ, schema phải sẵn sàng)
- Vai trò mới: Người trực, Bệnh nhân (app PWA dùng Sanctum API token). Đăng nhập chung, rẽ nhánh theo 5 vai trò.
- Bác sĩ thêm: theo dõi từ xa, hỏi đáp hồ sơ (RAG), tải giấy tờ y tế; luồng khám thêm bước "Xem chỉ số từ xa". Quản trị viên thêm: cấu hình escalation, cơ sở cấp cứu, kho quy trình.
- Luồng dữ liệu:
```
Thiết bị ảo → App bệnh nhân → Rule engine
Giấy tờ y tế + Kho quy trình → RAG (tìm kiếm trong hệ thống, sinh câu trả lời bằng Claude API)
Rule engine → Telegram người trực, App bệnh nhân, Web (qua notifications)
```
- Phân loại chỉ số: Bình thường → chỉ lưu; Trung bình → hỏi bệnh nhân, chờ 60 giây ("Tôi ổn" → đóng, ghi báo động giả; "Cần giúp"/im lặng → chuyển người trực); Nghiêm trọng → chuyển người trực.
- Escalation: báo người trực qua Telegram → quá 2 phút báo bác sĩ phụ trách → quá 3 phút báo trưởng ca và người nhà (chỉ người nhà đã đồng ý) → không ai nhận thì gửi hướng dẫn gọi 115. Có người xác nhận → đọc bản tin có trích dẫn → liên hệ bệnh nhân → cấp cứu hoặc đóng (báo động giả) → ghi vào bệnh án.
- Thứ tự ưu tiên: (1) chỉ số từ thiết bị ảo → rule engine → cảnh báo trên web; (2) escalation + Telegram; (3) app bệnh nhân PWA; (4) RAG (bản đầu tìm kiếm từ khóa). Bộ test giai đoạn 1 luôn phải pass. Chốt MVP trước khi code.

---

## 3. Nguyên tắc "chỉ thêm, không sửa"

### 3.1 Phạm vi
Giai đoạn sau chỉ **thêm** chức năng. "Không sửa" nghĩa là không sửa **logic và nghiệp vụ** (luồng khám, quy tắc, cấu trúc dữ liệu, hợp đồng API, hành vi người dùng thấy). Bộ test Playwright giai đoạn 1 luôn phải pass để chứng minh nghiệp vụ không đổi.

| Thành phần | Giữ nguyên? | Cách đảm bảo |
|---|---|---|
| Schema + dữ liệu | Có | Migration chỉ thêm; thiết kế sẵn điểm mở rộng |
| Hợp đồng API | Có | `/api/v1`, chỉ thêm endpoint/field |
| Frontend React | Có | Chỉ giao tiếp qua JSON API |
| Backend | Nghiệp vụ giữ nguyên | Phân tầng rõ (mục 7.1), module mới tách riêng; bộ Playwright làm bằng chứng |

### 3.2 Checklist bắt buộc cho mọi đề xuất
1. Khi thêm theo dõi từ xa, người trực, app bệnh nhân, escalation, RAG: phần này phải **sửa** hay chỉ **thêm**?
2. Thêm vai trò/trạng thái/loại mới có cần sửa code hoặc ALTER bảng không? (Đúng ra chỉ INSERT dữ liệu.)
3. Có tách đúng tầng (mục 7.1) và quy tắc nằm đúng một nơi (mục 5.5) không?
4. Có đủ đơn giản cho người mới học không?

"Phải sửa" → đổi thiết kế ngay ở giai đoạn 1.

---

## 4. Môi trường

- **Backend và database chạy bằng Docker** (chốt 2026-12-15; `compose.yaml` ở thư mục gốc, image PHP ở `docker/php/Dockerfile`). Máy mỗi người chỉ cần **Docker Desktop** (Windows dùng WSL 2), **Node.js LTS** (để build frontend), **Git**; không cần cài XAMPP, PHP, Composer.

| Service | Image | Cổng trên máy | Vai trò |
|---|---|---|---|
| `app` | `php:8.4-cli` + `pdo_mysql`, `zip`, `intl`, `opcache` + Composer 2 | 8000 | Chạy `php artisan serve` |
| `mysql` | `mysql:8.4` | 3306 | Database `utf8mb4_unicode_ci`, múi giờ `+07:00`; dữ liệu giữ trong volume `mysql-data` |
| `phpmyadmin` | `phpmyadmin:5` | 8081 | Xem dữ liệu, chạy SQL bằng giao diện web |

- Mọi lệnh PHP chạy trong container `app`: `docker compose exec app php artisan <lệnh>`, `docker compose exec app composer <lệnh>`. Bật/tắt: `docker compose up -d`, `docker compose down`. `docker compose down -v` xóa luôn dữ liệu MySQL.
- `.env`: `DB_HOST=mysql` (tên service, không phải `127.0.0.1`), `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, thêm `DB_ROOT_PASSWORD`. Docker Compose đọc các biến này để tạo database và tài khoản MySQL.
- **Laravel 13** (cần PHP 8.3+), giữ nguyên suốt giai đoạn 1–2. `composer.json` khóa `config.platform.php = 8.4.0`.
- Database ở máy dev và CI đều là **MySQL 8.4**: viết SQL theo cú pháp MySQL 8 (ví dụ MySQL 8 chặn `SELECT DISTINCT ... ORDER BY <cột không có trong SELECT>`). Lỗi SQL lạ thì kiểm tra `SELECT VERSION();`.
- Thư mục dự án nằm trên ổ Windows thì Laravel trong Docker chạy chậm hơn; quá chậm thì chuyển repo vào WSL 2.
- Bí mật trong `.env` (không commit), commit `.env.example`.
- **Múi giờ `+07:00`**: `APP_TIMEZONE=Asia/Ho_Chi_Minh`, kết nối DB `'timezone' => '+07:00'`, DB cùng múi giờ, lưu `DATETIME`. Không dùng UTC (Việt Nam không có giờ mùa hè; truy vấn "hôm nay", SP, report đơn giản hơn).

---

## 5. Database

### 5.1 Migration và nguồn schema
- **File SQL đánh số là nguồn chính**: `database/sql/V1__init.sql`, `V2__catalogs.sql`, `V3__seed_catalogs.sql`... gồm bảng, ràng buộc, SP, trigger, function, view, danh mục cố định. File đã chạy không sửa; thay đổi là file mới. Không sửa schema bằng tay trên phpMyAdmin.
- SP/trigger viết với `DELIMITER $$` y như khi chạy trong phpMyAdmin; `App\Support\SqlFileRunner` tự tách câu lệnh (PDO không hiểu `DELIMITER`). Mỗi câu lệnh kết thúc bằng dấu phân cách ở **cuối dòng**.
- **Migration Laravel chỉ bọc**: mỗi file migration chỉ gọi `SqlFileRunner::run('V<số>__<mô tả>.sql')`, không dùng Schema Builder; `down()` để trống (dựng lại bằng `migrate:fresh`).
- **Migration chỉ thêm**: thêm bảng, cột cho phép NULL hoặc có DEFAULT, index. Không đổi tên, xóa, đổi kiểu cột đã dùng; buộc phải thay thì thêm cột mới, giữ cột cũ.
- **Bảng hệ thống Laravel** (`migrations`, `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `personal_access_tokens`, `password_reset_tokens`) dùng migration mặc định, không nằm trong `database/sql/`, không vào ERD/báo cáo. Bỏ migration `users`; đăng nhập dùng `accounts`.

### 5.2 Quy ước
- InnoDB, `utf8mb4`, `utf8mb4_unicode_ci`.
- Bảng/cột `snake_case` tiếng Anh, bảng số nhiều. Khóa chính `id BIGINT UNSIGNED AUTO_INCREMENT`; khóa ngoại `<bảng số ít>_id`.
- Bảng nghiệp vụ có `created_at`, `updated_at` (`DATETIME ... DEFAULT CURRENT_TIMESTAMP`); bảng cần lưu vết có `created_by`.
- **Bảng danh mục thay cho ENUM** (vai trò, quyền, trạng thái, loại lượt khám, loại sinh hiệu, nguồn sinh hiệu, đối tượng ưu tiên, phương thức thanh toán, loại thông báo...). Mọi bảng danh mục có **`code`** (tiếng Anh `snake_case`, `UNIQUE`, code/SP dùng cột này), **`name`** (tên tiếng Việt) và `sort_order`. Không viết điều kiện theo `name` hay `id` của danh mục.
- Không xóa cứng dữ liệu y tế: cờ trạng thái hoặc `deleted_at`.

### 5.3 Điểm mở rộng thiết kế sẵn
- **Phân quyền theo permission**: kiểm tra `visit.manage`, không kiểm tra tên vai trò.
- **Tài khoản tách khỏi hồ sơ**: `accounts` dùng chung; `staff.account_id`; `patients.account_id` cho phép NULL (giai đoạn 2 điền).
- **`visits.visit_type_id`**: giai đoạn 1 `on_site` (khám tại chỗ); giai đoạn 2 thêm "xử lý cảnh báo từ xa".
- **`vital_signs` dùng chung** cho đo tại phòng khám và chỉ số từ xa (`vital_sign_sources`); giai đoạn 2 chỉ thêm cột `device_id` cho phép NULL.
- **Nhật ký tổng quát**: `access_logs(account_id, action, entity_type, entity_id, detail, ip_address, created_at)`.
- **Thông báo tổng quát**: `notifications` (người nhận, loại, tiêu đề, nội dung, `entity_type` + `entity_id`, đã đọc).
- **Số thứ tự không trùng**: `UNIQUE (doctor_id, visit_date, queue_number)`, cấp số trong SP có transaction.
- **Bệnh án khóa chỉ bổ sung** qua `record_addenda`.

### 5.4 Phân quyền hai tầng
- **Tầng ứng dụng**: `roles`, `permissions`, `role_permissions`, `account_roles`; backend kiểm tra quyền người đăng nhập bằng middleware `permission:<mã>`. Ứng dụng kết nối DB bằng một tài khoản MySQL riêng.
- **12 mã quyền giai đoạn 1** (đã chốt, dữ liệu trong `V3__seed_catalogs.sql`):

| Mã | Ý nghĩa | Lễ tân | Bác sĩ | Quản trị viên |
|---|---|---|---|---|
| `patient.manage` | Tìm, thêm, sửa hồ sơ bệnh nhân | Có | | |
| `patient.view` | Xem hồ sơ và lịch sử khám | | Có | Có |
| `appointment.manage` | Lịch hẹn, check-in, hẹn tái khám | Có | | |
| `visit.manage` | Tạo lượt khám, cấp số thứ tự, hàng đợi hôm nay, hủy | Có | | |
| `medical_record.manage` | Hàng đợi khám, gọi bệnh nhân, sinh hiệu, bệnh án, chẩn đoán, kê đơn, khóa, bổ sung | | Có | |
| `pharmacy.dispense` | Cấp phát thuốc | Có | | |
| `pharmacy.manage` | Danh mục thuốc, nhập kho, tồn kho | | | Có |
| `billing.manage` | Hóa đơn, thanh toán, in hóa đơn | Có | | |
| `catalog.manage` | Chuyên khoa, dịch vụ khám, bảng giá | | | Có |
| `staff.manage` | Nhân viên, phân quyền, nhật ký truy cập | | | Có |
| `report.view` | Trang tổng quan, báo cáo thống kê | | | Có |
| `notification.view` | Trung tâm thông báo | Có | Có | Có |

- **Tầng DB** (yêu cầu môn DB): tài khoản/role MySQL với `GRANT` theo bảng/SP (quản trị, chỉ đọc cho báo cáo...). Dùng cú pháp role của MySQL 8.

### 5.5 Mỗi quy tắc chỉ nằm ở một nơi
| Quy tắc | Nơi giữ | Cách |
|---|---|---|
| Không sửa bệnh án đã khóa | DB | Trigger |
| Số thứ tự không trùng, cấp số đúng | DB | UNIQUE + SP |
| Không trùng lượt khám đang mở trong ngày | DB | Trigger |
| Mã bệnh nhân, CCCD duy nhất | DB | UNIQUE |
| Phát hiện hồ sơ nghi trùng | Backend | Service truy vấn, trả danh sách nghi trùng |
| Thứ tự hàng đợi | DB | Truy vấn/SP lấy hàng đợi |
| Tồn kho khớp phiếu nhập/xuất, không âm | DB | Trigger trên `stock_movements` |
| Cấp phát theo lô hạn gần nhất (FEFO) | DB | SP dùng cursor |
| Lượt khám sang "Chờ thanh toán" khi khóa bệnh án | DB | Trigger |
| Lượt khám hoàn tất khi đã thanh toán | DB | Trigger |
| Nhật ký thay đổi dữ liệu y tế | DB | Trigger |
| Nhật ký đăng nhập, thao tác | Backend | `AccessLogService` ghi `access_logs` |
| Kiểm tra quyền | Backend | Middleware `permission:<mã>` |
| Cảnh báo dị ứng, thiếu tồn khi kê đơn | Backend | Service gọi function DB |
| Kiểm tra dữ liệu nhập | Backend | FormRequest |
| Chuyển trạng thái lượt khám | Backend | Service (trừ "Chờ thanh toán", "Hoàn tất" do trigger) |

Trigger chỉ cho ràng buộc toàn vẹn ổn định; không nhồi nghiệp vụ dễ thay đổi. Mọi SP/trigger/function có tài liệu theo mẫu E (mục 13).

**Stored procedure backend gọi** (`V7__procedures.sql`). Mỗi SP tự mở và đóng transaction, nên **không gọi bên trong `DB::transaction`**. Lỗi nghiệp vụ trả 409, `ApiExceptionRenderer` tự xử lý.

| Gọi | Việc | Mã lỗi |
|---|---|---|
| `sp_create_visit(patient_id, doctor_id, priority_type_id, appointment_id, reason, account_id)` → `visit_id`, `queue_number` | Tạo lượt khám hôm nay, cấp số; có `appointment_id` thì check-in lịch hẹn | `PATIENT_NOT_FOUND`, `DOCTOR_NOT_AVAILABLE`, `APPOINTMENT_NOT_AVAILABLE`, `VISIT_ALREADY_OPEN` |
| `sp_call_next_patient(doctor_id)` → `visit_id` | Gọi người kế tiếp: ưu tiên trước, rồi số thứ tự | `VISIT_IN_PROGRESS`, `QUEUE_EMPTY` |
| `sp_lock_medical_record(medical_record_id, account_id)` | Khóa bệnh án | `DIAGNOSIS_REQUIRED`, `RECORD_LOCKED` |
| `sp_create_invoice(visit_id, service_ids, account_id)` → `invoice_id`, `total_amount` | Lập hóa đơn gồm dịch vụ (mảng JSON) và thuốc trong đơn | `VISIT_NOT_AWAITING_PAYMENT`, `INVOICE_EXISTS`, `SERVICE_NOT_AVAILABLE` |
| `sp_dispense_prescription(prescription_id, account_id)` | Cấp phát cả đơn theo FEFO, sau khi đã thanh toán | `PRESCRIPTION_NOT_READY`, `PRESCRIPTION_DISPENSED`, `INSUFFICIENT_STOCK` |
| `sp_create_daily_notifications()` | Tạo thông báo hằng ngày, chạy lại không trùng | |

**Function dùng khi kê đơn**: `fn_has_drug_allergy(patient_id, drug_id)`, `fn_available_stock(drug_id)` (bỏ lô đã hết hạn).

**Trigger tự chạy** (`V6__functions_and_triggers.sql`), code chỉ cần `INSERT`/`UPDATE` bình thường:
- Nhập, xuất kho: thêm dòng `stock_movements`, tồn của lô tự đổi; quá tồn báo `INSUFFICIENT_STOCK`; không sửa, không xóa phiếu (`STOCK_MOVEMENT_IMMUTABLE`).
- Thanh toán: cập nhật `paid_at`, `payment_method_id`, `collected_by`; lượt khám tự sang "Hoàn tất"; hóa đơn đã thanh toán không đổi được (`INVOICE_PAID`).
- Bệnh án đã khóa: chặn sửa bệnh án, chẩn đoán, đơn thuốc (`RECORD_LOCKED`).
- Nhật ký sửa bệnh án, đơn thuốc: chỉ ghi tên cột đã đổi, không ghi nội dung y tế.

### 5.6 Thực thể giai đoạn 1
- **Tài khoản, tổ chức, danh mục** (`V1`, `V2`): `accounts`, `roles`, `permissions`, `role_permissions`, `account_roles`, `specialties`, `staff` (`account_id`, bác sĩ có `specialty_id`), `access_logs`; danh mục `priority_types`, `notification_types`, `appointment_statuses`, `visit_types`, `visit_statuses`, `vital_sign_types` (có `unit`), `vital_sign_sources`, `payment_methods`.
- **Nghiệp vụ** (`V4__clinical_tables.sql`; chi tiết cột ở `docs/erd/schema.dbml`). Phiếu nhập kho có `quantity` dương, phiếu xuất âm; `paid_at`, `dispensed_at`, `read_at` NULL nghĩa là chưa thanh toán, chưa cấp phát, chưa đọc:
  - Bệnh nhân: `patients` (`patient_code` UNIQUE, CCCD UNIQUE nếu có, `account_id` NULL), `patient_medical_histories`, `patient_allergies` (liên kết thuốc hoặc hoạt chất)
  - Thông báo: `notifications`
  - Lịch hẹn: `appointments` (đặt trước, hẹn tái khám; check-in tạo lượt khám)
  - Lượt khám: `visits` (ngày, số thứ tự, bác sĩ, chuyên khoa, loại, trạng thái, `priority_type_id` NULL, `appointment_id` NULL)
  - Sinh hiệu: `vital_signs` (`patient_id`, `visit_id` NULL, loại, giá trị, nguồn, thời điểm đo)
  - Bệnh án: `medical_records` (`is_locked`, `locked_at`, `locked_by`), `record_addenda`, `icd10_codes`, `record_diagnoses`
  - Thuốc, kho: `drugs` (đơn giá, mức tồn tối thiểu), `drug_batches` (số lô, hạn dùng, số lượng còn), `stock_movements`
  - Kê đơn: `prescriptions`, `prescription_items`
  - Thu phí: `services` (đơn giá theo chuyên khoa), `invoices`, `invoice_items`

**Giai đoạn 2–3 (chỉ thêm)**: thêm dữ liệu vào `roles`, `visit_types`, `vital_sign_sources`, `permissions`, `notification_types`; thêm cột `vital_signs.device_id`; bảng mới `devices`, `alert_levels`, `alert_rules`, `alerts`, `escalation_policies`, `escalation_steps`, `alert_notifications`, `duty_shifts`, `patient_doctor_assignments`, `patient_contacts` (cờ đồng ý nhận thông báo), `emergency_facilities`, `document_types`, `medical_documents`, `care_protocols`, `document_chunks`, `llm_requests`.

### 5.7 Dữ liệu mẫu
- Không nhập tay. Seeder với danh sách soạn sẵn và seed cố định (`mt_srand(...)`). Lượt khám, bệnh án, hóa đơn, cấp phát được tạo **qua SP và trigger thật**, giờ lùi về quá khứ bằng `SET TIMESTAMP` của MySQL; ngày tính theo hôm nay nên muốn có hàng đợi của ngày mới thì chạy lại `migrate:fresh --seed`.
- Danh mục cố định (vai trò, quyền, trạng thái, loại sinh hiệu, ICD-10, chuyên khoa...) nằm trong `database/sql/`; Seeder chỉ sinh dữ liệu nghiệp vụ giả.
- `ReportSeeder` (mặc định của `migrate --seed`): 10–20 dòng mỗi bảng, bao quát: bệnh nhân mới/cũ, có/không dị ứng, hồ sơ nghi trùng, lượt khám có/không ưu tiên, lượt khám ở cả 4 trạng thái và lượt khám hủy, bệnh án đã khóa/chưa khóa/có bổ sung, đơn nhiều thuốc, thuốc nhiều lô hạn khác nhau, lô sắp hết hạn, thuốc dưới tồn tối thiểu, hóa đơn chưa/đã thanh toán, tái khám, lịch hẹn không đến.
- `DemoSeeder`: vài trăm lượt khám trải đều vài tháng cho dashboard và report.
- Bệnh nhân mẫu hay dùng: `BN000001` (tăng huyết áp, khám nhiều lần, có biểu đồ sinh hiệu), `BN000002` và `BN000014` (nghi trùng; `BN000002` dị ứng Amoxicillin, đang khám với `bacsi1`), `BN000015` (chưa khám lần nào).
- **Tài khoản test cho Playwright**: `TestAccountSeeder` tạo `letan1@phongkham.test`, `letan2@phongkham.test`, `bacsi1@phongkham.test`, `admin@phongkham.test`; mật khẩu chung đọc từ `SEED_DEFAULT_PASSWORD`.
- Xuất `database/dumps/*.sql` bằng `mysqldump` cho người chỉ cần import qua phpMyAdmin.
- Luôn là dữ liệu giả. ICD-10 và tên thuốc có thể lấy theo danh mục thật (ghi nguồn).

---

## 6. Yêu cầu môn DB cần cài đặt

**Bắt buộc**: dữ liệu mẫu 10–20 dòng/bảng; **5 Stored Procedure, 5 Trigger, 3 Function, 2 Cursor**; **Xác thực, Phân quyền, Import, Export, Backup, Restore**; **5 Report**; demo trên web.

| Hạng mục | Ý tưởng (chốt tên khi viết SQL; SP/trigger/function/cursor ứng dụng cần do trưởng nhóm viết, các hạng mục khác của môn DB chia sau) |
|---|---|
| Stored Procedure | Tạo lượt khám + cấp số thứ tự (transaction, chống trùng); Gọi bệnh nhân kế tiếp; Lưu đơn thuốc kèm chi tiết (transaction); Khóa bệnh án; Cấp phát thuốc theo đơn (trừ kho theo lô); Tạo hóa đơn |
| Trigger | Chặn sửa bệnh án đã khóa; Cập nhật tồn kho theo phiếu nhập/xuất; Chặn tồn kho âm; Ghi nhật ký thay đổi bệnh án/đơn thuốc; Chuyển lượt khám "Chờ thanh toán" khi khóa bệnh án; Chuyển lượt khám "Hoàn tất" khi thanh toán; Chặn trùng lượt khám đang mở trong ngày |
| Function | Tuổi bệnh nhân; Số thứ tự tiếp theo; Tổng tiền hóa đơn; Bệnh nhân có dị ứng thuốc không; Tồn kho khả dụng |
| Cursor | Cấp phát FEFO; Quét lô sắp hết hạn / thuốc dưới tồn tối thiểu / lịch hẹn ngày mai để tạo thông báo |
| Report | Lượt khám theo ngày/bác sĩ/chuyên khoa; Doanh thu theo ngày/tháng/dịch vụ; Top ICD-10; Top thuốc + tồn kho; Thuốc sắp hết hạn/hết hàng; Thời gian chờ trung bình; Tỉ lệ tái khám |
| Phân quyền | MySQL user/role tương ứng Lễ tân, Bác sĩ, Quản trị viên (`GRANT` theo bảng/SP) |
| Backup/Restore | `mysqldump` + script restore, có minh chứng |
| Import/Export | Import danh mục thuốc/ICD-10 từ CSV; export báo cáo ra CSV |

Lỗi nghiệp vụ trong SP/trigger báo bằng `SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '<MÃ_LỖI>: <mô tả>'`; backend tự chuyển thành response 409 kèm `code` (mục 7.4). Ảnh kết quả chạy lưu `docs/evidence/db/`.

---

## 7. Backend Laravel

### 7.1 Phân tầng
| Laravel | Vai trò |
|---|---|
| `Http/Controllers/Api/V1/<Module>/*Controller` | Nhận request, gọi service, trả JSON |
| `Http/Requests/<Module>/*Request` | Kiểm tra dữ liệu vào |
| `Http/Resources/<Module>/*Resource` | Định dạng JSON trả ra |
| `Services/<Module>/*Service` | Nghiệp vụ, transaction, truy vấn Eloquent, gọi SP |
| `Models/*` (Eloquent) | Ánh xạ bảng, quan hệ |
| `Http/Middleware/EnsurePermission` | Kiểm tra quyền: `->middleware('permission:visit.manage')` |
| Seeders + Factories | Dữ liệu mẫu |
| Scheduler, Queue | Tác vụ định kỳ, chạy nền |

Không có tầng Repository, không dùng Policy: truy vấn viết thẳng trong Service, quyền kiểm tra bằng middleware theo mã quyền. **Module mẫu** để copy cách làm: `Admin` (nhân viên, nhật ký truy cập) và `Auth`.

### 7.2 Cấu trúc repo
```
repo/
├── app/
│   ├── Http/Controllers/Api/V1/<Module>/   Requests/<Module>/   Resources/<Module>/   Middleware/
│   ├── Services/<Module>/
│   ├── Models/
│   ├── Support/                # SqlFileRunner
│   └── Exceptions/             # ApiExceptionRenderer: lỗi SP/trigger → response lỗi chuẩn
├── config/
├── database/
│   ├── sql/                    # NGUỒN CHÍNH của schema
│   ├── migrations/             # mỗi file chỉ chạy một file .sql
│   ├── factories/  seeders/
│   └── dumps/                  # .sql xuất sẵn
├── routes/
│   ├── api.php                 # tiền tố /api/v1, chỉ include file route của module
│   └── api/v1/<module>.php
├── public/
│   ├── index.php
│   └── app/                    # bản build frontend (sinh tự động, không commit)
├── frontend/                   # React (không thuộc phạm vi file này)
├── e2e/                        # Playwright — bộ test duy nhất
└── docs/  .github/
```
**Module**: `Patients`, `Appointments`, `Visits`, `VitalSigns`, `MedicalRecords`, `Prescriptions`, `Pharmacy`, `Billing`, `Reports`, `Notifications`, `Admin`, `Auth`. Giai đoạn 2 thêm `Alerts`, `Devices`, `Documents`, `Rag`...: thêm thư mục + file route + một dòng include, không sửa module cũ.

### 7.3 Quy tắc Eloquent
- Model chỉ khai báo bảng, quan hệ, `casts`, `$fillable`, `SoftDeletes` khi có `deleted_at`.
- Không đặt nghiệp vụ trong Model event/Observer; không làm lại việc trigger đã làm.
- CRUD đơn giản dùng Eloquent ngay trong Service; quy tắc do DB giữ thì Service gọi SP: `DB::select('CALL sp_...(?, ?)', [...])`.
- Đọc bảng của người khác: chỉ đọc (Eloquent/Query Builder), không ghi.
- Không ghép dữ liệu người dùng vào `DB::raw` hay chuỗi SQL; luôn dùng tham số ràng buộc (`?` hoặc where của Eloquent).
- Danh sách có quan hệ thì tải kèm bằng `with([...])` để tránh lỗi N+1.

### 7.4 Hợp đồng API
- Chỉ trả JSON (`routes/api.php`), không Blade. Tiền tố `/api/v1`; endpoint danh từ số nhiều `kebab-case` (`/api/v1/drug-batches`). Chỉ thêm endpoint/field; không đổi tên hay ý nghĩa field cũ.
- **Tài liệu API trong `docs/api/`** viết song song với code: frontend dựa vào để gọi, Playwright dựa vào để test. API và kiểu dữ liệu viết trong `<module>.yaml` của mình (mẫu: `admin.yaml`), thêm một dòng ở `openapi.yaml` (mục lục); mã lỗi mới thêm vào `errors.yaml`.
- **Response lỗi** luôn có `message` (câu tiếng Việt hiển thị được), `code` (mã lỗi `UPPER_SNAKE_CASE`); lỗi 422 thêm `errors` theo field (định dạng mặc định Laravel). `ApiExceptionRenderer` lo việc này cho mọi endpoint; Service chỉ cần `throw new BusinessException('MÃ_LỖI', 'Câu tiếng Việt', 409)` hoặc để SP/trigger `SIGNAL`.

| Mã HTTP | `code` nền tảng | Khi nào |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Chưa đăng nhập / hết phiên |
| 403 | `FORBIDDEN`, `ACCOUNT_DISABLED` | Không có quyền / tài khoản bị khóa |
| 404 | `NOT_FOUND` | Không tìm thấy |
| 409 | Mã do SP/trigger hoặc Service báo (ví dụ `QUEUE_NUMBER_CONFLICT`, `RECORD_LOCKED`) | Xung đột nghiệp vụ |
| 419 | `CSRF_TOKEN_MISMATCH` | Thiếu/sai CSRF token (`client.ts` tự lấy lại) |
| 422 | `VALIDATION_ERROR`, `INVALID_CREDENTIALS` | Dữ liệu nhập không hợp lệ / sai email hoặc mật khẩu |
| 500 | `SERVER_ERROR` | Lỗi hệ thống (không lộ chi tiết) |

- **Danh mục** trả về luôn có `code` và `name` (`CatalogResource`). Danh sách hàng đợi trả **đúng thứ tự** (frontend không tự sắp xếp). Cảnh báo dị ứng, thiếu tồn kho, danh sách hồ sơ nghi trùng do backend trả cho giao diện hiển thị.
- **Quyền người đăng nhập**: `GET /api/v1/auth/me` trả danh sách mã quyền để frontend sinh menu/route.
- **Xác thực Sanctum**: giai đoạn 1 chế độ SPA (cookie session + CSRF qua `/sanctum/csrf-cookie`); giai đoạn 2 thêm API token cho app bệnh nhân. Model đăng nhập `Account` (bảng `accounts`). Mật khẩu BCrypt. Hết phiên theo `SESSION_LIFETIME`. Không giới hạn số lần đăng nhập sai.
- Cấu hình đọc từ `.env`/`config/`, không hardcode.

### 7.5 Ghép với frontend (phần liên quan)
- Phát triển: frontend chạy `npm run dev`, proxy `/api` và `/sanctum` sang backend ở `http://127.0.0.1:8000` (container `app` chạy `php artisan serve`; cùng origin để cookie hoạt động). `SANCTUM_STATEFUL_DOMAINS` phải gồm địa chỉ dev.
- Demo/nộp: `npm run build` → `public/app/`, truy cập `/app`; Laravel phục vụ file tĩnh và có route fallback trả `index.html` cho đường dẫn con của `/app` (React Router).
- Màn hình của thành viên A và B chỉ gọi API của chính họ; màn hình của designer gọi API của trưởng nhóm, nên trưởng nhóm làm API trước khi designer code (bảng và dữ liệu mẫu đã có từ nền tảng).
- `frontend/src/api/client.ts` thuộc nền tảng chung (làm một lần, sửa phải qua review): base URL, cookie Sanctum + CSRF, chuyển lỗi về `ApiError { status, code, fieldErrors }` dựa trên cấu trúc lỗi ở mục 7.4, chuyển về trang đăng nhập khi 401.

### 7.6 Ghép với kiểm thử (phần liên quan)
- **Playwright trong `e2e/` là bộ test duy nhất** (API + E2E, theo Page Object), chỉ đi qua API/giao diện, không phụ thuộc cách backend cài đặt bên trong. Không dùng PHPUnit.
- Backend cần dễ kiểm thử: mã lỗi `code` ổn định, tài khoản test qua seeder, `docker compose exec app php artisan migrate:fresh --seed` dựng lại dữ liệu sạch.
- Test bắt buộc phải pass: hai lễ tân tạo lượt khám cùng lúc không trùng số; sửa bệnh án đã khóa bị chặn; cấp phát trừ đúng lô theo hạn dùng; kê thuốc cho bệnh nhân dị ứng có cảnh báo; thêm hồ sơ trùng có cảnh báo.
- Không làm kiểm thử bảo mật; test phân quyền (401, 403) vẫn có.

---

## 8. GitHub và CI

- `main` luôn chạy được; nhánh `feature/...`, `fix/...`; trưởng nhóm review và merge Pull Request; chỉ merge khi CI xanh.
- Commit `<loại>(<module>): <mô tả tiếng Việt>`, loại: `feat`, `fix`, `db`, `test`, `docs`, `refactor`, `chore`. Ví dụ `db(visits): thêm sp_create_visit cấp số thứ tự`.
- **CI GitHub Actions** mỗi PR (rút gọn): cài dự án theo đúng các bước trong README (`docker compose`, dùng chung `compose.yaml` nên PHP 8.4 và MySQL 8.4 giống máy dev, `php artisan migrate --seed`); Node: `npm ci`, `npm run build`; rồi chạy Playwright trên bản build (`vite preview`). Không chạy Pint/ESLint trên CI.
- `.gitignore`: `.env`, `vendor/`, `node_modules/`, `public/app/`, `e2e/playwright/.auth/`, `e2e/.env.e2e`, `playwright-report/`, `test-results/`.
- **README cài đặt** từng bước: cài Docker Desktop, Node.js, Git → sao chép `.env.example` thành `.env` → `docker compose up -d --build` → `docker compose exec app composer install` → `docker compose exec app php artisan key:generate` → `docker compose exec app php artisan migrate --seed` → build frontend → cài Playwright → mở `http://127.0.0.1:8000/app`.
- ERD dạng mã (DBML) trong `docs/erd/`, đối chiếu được với SQL.
- Task theo dõi ở sheet "Kế hoạch chia việc môn Web" (mã `NT-xx`, `P<phần>-xx`); ghi mã task vào Pull Request.

---

## 9. RAG bằng Claude API (giai đoạn 2–3)

- Sinh câu trả lời bằng **Claude API, model Haiku 5.5** (`claude-haiku-5-5`, đặt trong cấu hình). Kho tài liệu, cắt đoạn, tìm kiếm nằm trong hệ thống.
- Luồng: tài liệu → cắt đoạn → `document_chunks` (+ embedding nếu có) → tìm top-k → gửi cho Claude dạng **`search_result` content block** (mỗi đoạn có `source` nội bộ như `doc://medical_documents/123#chunk-4`, `title`, `content`), bật `"citations": {"enabled": true}` (mặc định tắt; mọi search result trong request phải cùng cài đặt). Bản tin để Claude trả văn bản, không ép JSON.
- Tìm kiếm: bản đầu FULLTEXT MySQL; nếu còn thời gian thêm embedding (Voyage AI hoặc `voyage-4-nano` chạy local), tính tương đồng trong backend, không cần vector database.
- An toàn: **luồng cảnh báo không phụ thuộc AI** (API lỗi thì escalation vẫn chạy, giao diện ghi "chưa có bản tin"); bỏ họ tên, CCCD, số điện thoại, địa chỉ trước khi gửi, dùng mã bệnh nhân; luôn kèm trích dẫn và ghi chú "hỗ trợ ra quyết định, không thay thế chẩn đoán của bác sĩ"; không có đoạn liên quan thì trả "không tìm thấy trong tài liệu"; API key chỉ ở backend.
- Ghi mọi lần gọi vào `llm_requests` (câu hỏi, trả lời, trích dẫn, model, token, thời gian, người hỏi). Kiểm tra lại giá chính thức trước khi dùng.
- Kiểm thử: golden set câu hỏi + nguồn đúng; trường hợp không có tài liệu; API lỗi/timeout không làm hỏng cảnh báo.

---

## 10. Dữ liệu và an toàn

- Chỉ dữ liệu giả cho mẫu, demo, test. Dữ liệu sức khỏe là dữ liệu cá nhân nhạy cảm: phân quyền theo vai trò, nhật ký truy cập, không xóa cứng, mật khẩu mã hóa.
- Giai đoạn 2: chỉ báo người nhà đã đồng ý (cờ trong `patient_contacts`); bỏ thông tin định danh trước khi gửi sang Claude API.
- Code do AI viết phải chạy thử trên môi trường Docker của nhóm trước khi commit.

---

## 11. Việc còn chờ xác nhận

| Nội dung | Ảnh hưởng |
|---|---|
| Khoảng thời gian polling hàng đợi, chuông thông báo | API hàng đợi, thông báo |
| Phạm vi MVP giai đoạn 2–3 | Giai đoạn 2–3 |

---

## 12. Thuật ngữ

| Tiếng Việt | Tên trong code/DB | Không dùng |
|---|---|---|
| Bệnh nhân | `patients` | người bệnh, khách hàng |
| Mã bệnh nhân | `patient_code` | ID bệnh nhân |
| Lượt khám | `visits` | ca khám, phiên khám |
| Số thứ tự | `queue_number` | số khám, STT khám |
| Hàng đợi | queue | danh sách chờ |
| Đối tượng ưu tiên | `priority_types` | khách ưu tiên |
| Bệnh án | `medical_records` | hồ sơ khám, phiếu khám |
| Bổ sung bệnh án | `record_addenda` | sửa bệnh án |
| Khóa bệnh án | `is_locked` | chốt bệnh án, đóng bệnh án |
| Chẩn đoán | `record_diagnoses` | kết luận |
| Sinh hiệu | `vital_signs` | chỉ số sức khỏe (giai đoạn 1) |
| Chỉ số từ xa | `vital_signs` (nguồn thiết bị) | dữ liệu thiết bị |
| Tiền sử bệnh | `patient_medical_histories` | bệnh nền |
| Dị ứng thuốc | `patient_allergies` | |
| Chuyên khoa | `specialties` | khoa, phòng ban |
| Lịch hẹn | `appointments` | đặt chỗ, booking |
| Đơn thuốc | `prescriptions` | toa thuốc |
| Thuốc (danh mục) | `drugs` | dược phẩm |
| Lô thuốc | `drug_batches` | |
| Phiếu nhập kho / xuất kho | `stock_movements` | |
| Cấp phát thuốc | dispense | phát thuốc, bán thuốc |
| Hóa đơn | `invoices` | phiếu thu, bill |
| Dịch vụ khám | `services` | gói khám |
| Thông báo | `notifications` | tin nhắn |
| Nhật ký truy cập | `access_logs` | lịch sử hệ thống |
| Nhân viên | `staff` | |
| Tài khoản | `accounts` | user |
| Vai trò | `roles` | nhóm quyền |
| Quyền | `permissions` | |
| Lễ tân / Bác sĩ / Quản trị viên | receptionist / doctor / admin | tiếp tân |
| Người trực (giai đoạn 2) | on-duty staff | |
| Cảnh báo (giai đoạn 2) | `alerts` | báo động (trừ "báo động giả") |

---

## 13. Quy ước đặt tên và mẫu tài liệu

### 13.1 Đặt tên
| Đối tượng | Quy ước | Ví dụ |
|---|---|---|
| Bảng, cột | `snake_case`, tiếng Anh, bảng số nhiều | `prescription_items.drug_id` |
| Stored procedure | `sp_<động từ>_<đối tượng>` | `sp_create_visit` |
| Trigger | `trg_<bảng>_<before/after>_<insert/update/delete>` | `trg_medical_records_before_update` |
| Function | `fn_<mô tả>` | `fn_patient_age` |
| View | `vw_<mô tả>` | `vw_daily_revenue` |
| File SQL | `database/sql/V<số>__<mô tả>.sql` | `V4__patients.sql` |
| Migration bọc SQL | tên mặc định Laravel + số phiên bản | `2026_11_25_000004_v4_patients.php` |
| Model | `PascalCase`, số ít | `Visit`, `PrescriptionItem` |
| Controller / Service | `<Tên>Controller` / `<Tên>Service` | `VisitController`, `PharmacyService` |
| FormRequest / Resource | `<Hành động><Tên>Request` / `<Tên>Resource` | `StoreVisitRequest`, `VisitResource` |
| Tên route | `<module>.<hành động>` | `visits.store` |
| Biến/hàm PHP | `camelCase` (PSR-12) | `createVisit()` |
| Endpoint | danh từ số nhiều, `kebab-case` | `/api/v1/drug-batches` |
| Mã danh mục | `snake_case` | `awaiting_payment` |
| Mã lỗi API | `UPPER_SNAKE_CASE` | `RECORD_LOCKED` |
| Mã quyền | `<đối tượng>.<hành động>` (12 mã, mục 5.4) | `visit.manage` |
| Nhánh Git | `feature/...`, `fix/...` | `feature/doctor-queue` |

### 13.2 Mẫu E: SP / Trigger / Function / Cursor
```markdown
### <Tên> (`sp_... / trg_... / fn_...`)
- **Loại**: Stored Procedure / Trigger / Function / Cursor (trong SP nào)
- **Mục đích**: <nghiệp vụ nào, dẫn bảng mục 5.5>
- **Tham số vào / ra** (hoặc **Sự kiện kích hoạt** với trigger): ...
- **Bảng tác động**: `...`
- **Xử lý lỗi**: <khi nào SIGNAL, mã lỗi gì>
- **Ví dụ gọi**: `CALL sp_...(...);`
- **Minh chứng**: `docs/evidence/db/<tên file>`
```

### 13.3 Mẫu F: Endpoint API (đồng bộ `openapi.yaml`)
```markdown
### `METHOD /api/v1/...`
- **Quyền cần**: `permission.code`
- **Request**: <tham số / body JSON mẫu>
- **Response thành công**: <mã HTTP + JSON mẫu>
- **Lỗi**: <mã HTTP, `code`, khi nào>
```

### 13.4 Mẫu G: Pull Request
**Mục đích**, **Thay đổi chính**, **Chức năng / Issue / task liên quan**, **Cách kiểm tra**, **Checklist**: đã chạy trên máy (Docker), CI xanh, đã cập nhật `database/sql/` (file mới), `openapi.yaml`, tài liệu SP/trigger.

---

## 14. Định dạng đầu ra bắt buộc của AI

```markdown
## Tóm tắt
<1–3 câu: làm gì, cho chức năng/yêu cầu nào>

## Thiết kế
<Lý do ngắn; quy tắc nằm ở DB hay backend (bảng mục 5.5)>

## Danh sách file
| File | Thao tác |
|---|---|
| `database/sql/V4__....sql` | Tạo mới |

## Nội dung file
<Mỗi file một khối code, dòng đầu là comment ghi đường dẫn. Viết đầy đủ, không "...".>

## Cách kiểm tra
<Lệnh chạy, câu SQL kiểm tra, request mẫu, kết quả mong đợi; gợi ý test Playwright nếu có>

## Ảnh hưởng giai đoạn sau
<Trả lời checklist mục 3.2: chỉ thêm hay phải sửa; cú pháp có đúng MySQL 8 không>

## Cần cập nhật
<`openapi.yaml`, ERD, tài liệu mẫu E/F, file ngữ cảnh nếu có quy ước mới; "Không có" nếu không có>
```

---

## 15. Mẫu câu lệnh

Dán file này vào AI trước, rồi dùng (sửa phần trong `< >`):

- **Thiết kế bảng**: "Theo BACKEND_GUIDE, viết file `database/sql/V<số>__<mô tả>.sql` tạo các bảng `<danh sách>`, kèm PK, FK, UNIQUE, index, dữ liệu danh mục, và migration bọc tương ứng."
- **Viết SP/trigger/function/cursor**: "Theo BACKEND_GUIDE, viết `<sp_/trg_/fn_...>` cho nghiệp vụ `<mô tả>` (dùng `DELIMITER $$`), kèm tài liệu mẫu E và câu lệnh kiểm tra."
- **Viết module API**: "Theo BACKEND_GUIDE, viết module `<Module>` gồm Controller, FormRequest, Resource, Service, file route (middleware `permission:<mã>`), và đoạn `openapi.yaml` cho các endpoint: `<mô tả>`. Làm giống module mẫu `Admin`."
- **Rà soát thiết kế**: "Theo BACKEND_GUIDE mục 3.2 và 5.5, rà soát thiết kế sau, chỉ ra chỗ phải sửa khi sang giai đoạn 2: `<dán>`."
- **Sửa lỗi**: "Lỗi: `<dán lỗi>`. Code/SQL: `<dán>`. Giải thích nguyên nhân và cách sửa; kiểm tra cả cấu hình Docker (`compose.yaml`, `.env`) nếu liên quan."
- **Chuẩn bị bảo vệ**: "Giải thích đoạn Laravel sau và tương đương PHP thuần: `<dán code>`."