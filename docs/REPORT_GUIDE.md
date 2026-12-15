# Report Guide: Hệ thống Quản lý Bệnh án

> **File tự đủ khi viết báo cáo và quay video demo** (môn Lập trình Web, môn IE103 – Quản lý Thông tin; sau này là Chuyên đề và Đồ án tốt nghiệp). Chỉ cần dán **một file này** vào AI rồi đặt câu hỏi (mẫu câu lệnh ở mục 17).
> Trích từ `docs/PROJECT_CONTEXT.md`. **Ngày đồng bộ: 2026-12-15.** Thứ tự ưu tiên khi mâu thuẫn: mẫu và yêu cầu chính thức của giảng viên > yêu cầu mới của trưởng nhóm > `PROJECT_CONTEXT.md` > file này.
> Vị trí trong repo: `docs/REPORT_GUIDE.md`. Chỉ trưởng nhóm được sửa.

---

## 0. Hướng dẫn dành cho AI

Khi nhận file này, AI đóng vai **người hỗ trợ viết báo cáo của nhóm** và tuân thủ:

1. Trả lời bằng **tiếng Việt có dấu**. Thuật ngữ đúng bảng ở mục 12; tên bảng, cột, hàm, file đặt trong `code`.
2. **Chỉ hỗ trợ**: lập dàn ý, góp ý diễn đạt, rà soát thuật ngữ, chuyển dữ liệu kỹ thuật (câu lệnh SQL, kết quả test) thành bảng/mô tả theo mẫu ở mục 11. Bản viết cuối do thành viên tự viết lại.
3. **Không bịa** bảng, cột, chức năng, số liệu, kết quả chạy, số trang, tài liệu tham khảo. Chỗ chưa có thông tin dùng placeholder ở mục 10.3.
4. Xác định loại việc người hỏi cần và **dùng đúng mẫu ở mục 11**, không đổi thứ tự hay tên các mục trong mẫu. Việc không khớp mẫu nào thì hỏi lại trước khi viết.
5. Mọi thứ chưa có trong file này phải ghi rõ **`ĐỀ XUẤT MỚI – cần trưởng nhóm duyệt`**.
6. **Không viết lý thuyết chung chung** (CSDL là gì, lịch sử MySQL, ưu điểm React...). Mỗi đoạn phải nói về hệ thống của nhóm.
7. Người hỏi có thể không biết code: giải thích bằng lời đơn giản, từng bước, có ví dụ trong dự án; nói rõ phần nào cần trưởng nhóm kiểm tra. Trong báo cáo vẫn dùng đúng thuật ngữ.
8. Định dạng Markdown: tiêu đề `##`/`###`, bảng cho dữ liệu dạng cột, không emoji, không viết in hoa toàn bộ để nhấn mạnh.
9. Trả lời theo **định dạng đầu ra ở mục 16**.
10. Không yêu cầu và không lặp lại mật khẩu, thông tin đăng nhập thật, dữ liệu cá nhân thật.

---

## 1. Tổng quan dự án

- **Chủ đề**: Hệ thống Quản lý Bệnh án cho **một phòng khám đa khoa** (một cơ sở, nhiều chuyên khoa: Nội, Nhi, Tai Mũi Họng, Da liễu...; mỗi bác sĩ thuộc một chuyên khoa). Dự án học tập: mô phỏng sát thực tế nhưng không phức tạp như hệ thống thật. **Không mô phỏng** bệnh viện nhiều cơ sở, nội trú, giường bệnh, bảo hiểm y tế.
- **Chuỗi môn dùng chung một sản phẩm**, sản phẩm môn trước là nền cho môn sau:

| Giai đoạn | Môn | Công nghệ | Đầu ra |
|---|---|---|---|
| 1 | Lập trình Web | Figma, HTML/CSS, React + Vite + TypeScript (frontend), Laravel 13 (chỉ làm API), MySQL 8.4, chạy local bằng Docker (PHP 8.4); kiểm thử bằng Playwright theo mô hình Page Object | Sản phẩm web + báo cáo (giao diện, chức năng, kiểm thử) |
| 1 | IE103 – Quản lý Thông tin | MySQL 8.4 (chạy bằng Docker) | Thiết kế + cài đặt CSDL + báo cáo + video demo |
| 2 | Chuyên đề tốt nghiệp | Kế thừa giai đoạn 1 | Theo dõi chỉ số từ xa, cảnh báo |
| 3 | Đồ án tốt nghiệp | Kế thừa giai đoạn 2 | Hệ thống hoàn chỉnh |

- **Môn Web và môn DB dùng chung một database.** Schema thiết kế ở môn DB chính là schema của sản phẩm web.
- **Chia việc giai đoạn 1** (chốt 2026-12-02; chi tiết task ở sheet "Kế hoạch chia việc môn Web", cột "Phần"): nhóm 4 người, **chia theo mảng việc**: phần 1 (trưởng nhóm) phụ trách database, SQL nâng cao, backend các luồng nhiều bước và kiểm thử tự động; phần 2 (designer) phụ trách thiết kế và frontend các màn hình nhiều bước; phần 3 và 4 (thành viên A, B) mỗi phần làm trọn màn hình và API của một nhóm chức năng theo khuôn module mẫu. File này dùng khi làm phần báo cáo. Trưởng nhóm review và merge mọi Pull Request.

| Phần (sheet) | Người | Việc chính | Phần báo cáo |
|---|---|---|---|
| 1 | Trưởng nhóm | Database (toàn bộ bảng, SP, trigger), backend các luồng nhiều bước, kiểm thử tự động, CI | Kiến trúc hệ thống; kế hoạch và kết quả kiểm thử chung |
| 2 | Designer | Figma toàn bộ màn hình, design system; frontend màn hình nhiều bước (hàng đợi, khám bệnh, thu phí, cấp phát, tổng quan, trang in) | Thiết kế giao diện (bộ nhận diện, sơ đồ website, từng màn hình); kết quả hiện thực giao diện |
| 3 | Thành viên A | Bệnh nhân, chuyên khoa, dịch vụ khám (màn hình + API + test) | Giới thiệu; khảo sát 2 hệ thống tương tự; chức năng và kiểm thử phần mình; ghép và định dạng bản cuối |
| 4 | Thành viên B | Lịch hẹn, thuốc, nhập kho, thông báo (màn hình + API + test) | Sơ đồ use case và đặc tả; chức năng và kiểm thử phần mình; kết luận; ghép video demo |

- **Quy tắc làm độc lập**: mỗi bảng chỉ một người được ghi; cần dữ liệu của người khác thì đọc thẳng bảng đó (chỉ đọc); SQL nâng cao chỉ trưởng nhóm viết; test của mỗi người chạy trên dữ liệu mẫu và dữ liệu tự tạo. Môn Web chấm điểm chung cả nhóm.
- Mỗi người viết phần báo cáo được giao ở bảng trên; sau đó ghép thành bản chung và thống nhất văn phong.

---

## 2. Nghiệp vụ giai đoạn 1

Ký hiệu **[+]** là chức năng nhóm bổ sung so với user flow gốc, để sản phẩm đầy đủ hơn và có thêm chất liệu cho môn DB.

**Đăng nhập → kiểm tra quyền → chuyển đến màn hình theo vai trò.** Có 3 vai trò: **Lễ tân, Bác sĩ, Quản trị viên**. Lễ tân kiêm thu ngân và cấp thuốc; Quản trị viên nhập kho. Không tách thêm vai trò để giữ đơn giản.

**Lễ tân**
- Tìm bệnh nhân, Thêm bệnh nhân (kèm **tiền sử bệnh, dị ứng thuốc** [+]).
- **Phát hiện trùng hồ sơ** [+]: trùng CCCD, hoặc trùng họ tên + ngày sinh + số điện thoại → hiển thị hồ sơ nghi trùng, hỏi lại trước khi tạo mới.
- **Mã bệnh nhân** [+] dạng `BN000123`, tách khỏi mã nội bộ `id`; dùng để tra cứu và in trên phiếu.
- **Lịch hẹn** [+]: đặt trước; bệnh nhân đến thì **check-in** để tạo lượt khám.
- Tạo lượt khám: chọn **chuyên khoa → bác sĩ** [+] → đánh dấu **đối tượng ưu tiên** [+] (người cao tuổi, trẻ nhỏ, phụ nữ có thai, người khuyết tật) → **cấp số thứ tự**. Hàng đợi tính theo từng bác sĩ trong ngày; ưu tiên trước, sau đó theo số thứ tự.
- Hàng đợi hôm nay.
- **Thu phí** [+]: hóa đơn gồm phí dịch vụ khám và tiền thuốc; chưa thanh toán / đã thanh toán; tiền mặt / chuyển khoản.
- Trả đơn, **cấp phát thuốc** [+] (trừ tồn kho), hẹn tái khám.
- **In phiếu khám, đơn thuốc, hóa đơn** [+].

**Bác sĩ**
- **Hàng đợi khám** [+]: bệnh nhân đang khám và danh sách chờ theo đúng thứ tự, tự làm mới vài giây một lần.
- Lịch sử bệnh nhân (kèm **biểu đồ sinh hiệu qua các lần khám** [+]).
- Luồng khám: Gọi bệnh nhân → **Đo sinh hiệu** [+] (mạch, huyết áp, nhiệt độ, SpO2, cân nặng, chiều cao) → Ghi bệnh án → Chọn chẩn đoán ICD-10 → Kê đơn thuốc (**cảnh báo dị ứng**, **cảnh báo không đủ tồn kho** [+]) → Hoàn tất, khóa bệnh án.
- **Bổ sung bệnh án** [+] sau khi khóa: không sửa bản gốc; mỗi lần bổ sung là một bản ghi mới có người và thời gian.

**Quản trị viên**
- Tổng quan (lượt khám, doanh thu, thuốc sắp hết hàng/sắp hết hạn [+]).
- Danh mục thuốc, **kho thuốc theo lô** [+] (số lô, hạn dùng, số lượng), nhập kho.
- **Chuyên khoa, dịch vụ khám và bảng giá** [+].
- Nhân viên và quyền, Nhật ký truy cập.
- **Báo cáo thống kê** [+] (dùng lại các report của môn DB).

**Chung**
- **Trung tâm thông báo** [+]: thuốc sắp hết hàng, lô sắp hết hạn, lịch hẹn ngày mai, hồ sơ nghi trùng.
- Tùy chọn nếu còn thời gian: chỉ định cận lâm sàng (xét nghiệm, chụp chiếu). Nếu không làm, ghi là hướng phát triển.

**Luồng đầu-cuối của một lượt khám**
```
Lễ tân: Tìm bệnh nhân → (Thêm bệnh nhân) / (Check-in lịch hẹn) → Tạo lượt khám (chuyên khoa, bác sĩ) → Cấp số thứ tự
  → Bác sĩ: Hàng đợi → Gọi bệnh nhân → Đo sinh hiệu → Ghi bệnh án → ICD-10 → Kê đơn → Khóa bệnh án
  → Lễ tân: Thu phí → Cấp phát thuốc (trừ kho) → In đơn → Hẹn tái khám
```

**Trạng thái lượt khám** (bảng danh mục `visit_statuses`): Chờ khám (`waiting`) → Đang khám (`in_progress`) → Chờ thanh toán (`awaiting_payment`) → Hoàn tất (`completed`), hoặc Hủy (`cancelled`).

**Giai đoạn 2–3 (dùng cho mục "Hướng phát triển")**: thêm vai trò Người trực và Bệnh nhân (app); thiết bị ảo gửi chỉ số sức khỏe từ xa; rule engine phân loại mức độ (bình thường / trung bình / nghiêm trọng); escalation nhiều tầng qua Telegram (người trực → quá 2 phút báo bác sĩ phụ trách → quá 3 phút báo trưởng ca và người nhà → hướng dẫn gọi 115); bản tin cảnh báo và hỏi đáp hồ sơ có trích dẫn nguồn (RAG, dùng Claude API).

---

## 3. Thiết kế và quyết định kỹ thuật cần trình bày

Đây là các điểm "vì sao nhóm làm như vậy" nên có trong báo cáo (viết bằng lời của mình, gắn với bảng thật).

### 3.1 Nguyên tắc "chỉ thêm, không sửa"
Giai đoạn sau chỉ **thêm** chức năng, không sửa nghiệp vụ, cấu trúc dữ liệu, API đã có. Vì vậy ngay từ giai đoạn 1 nhóm thiết kế sẵn điểm mở rộng:
- **Bảng danh mục thay cho ENUM**: vai trò, quyền, trạng thái, loại lượt khám, loại sinh hiệu, đối tượng ưu tiên, phương thức thanh toán, loại thông báo đều là bảng riêng có `code` (mã tiếng Anh ổn định) và `name` (tên tiếng Việt). Thêm giá trị mới chỉ là thêm dòng, không sửa cấu trúc bảng.
- **Tài khoản tách khỏi hồ sơ**: `accounts` dùng chung cho mọi người đăng nhập; `staff` liên kết tới `accounts`; `patients.account_id` cho phép NULL (giai đoạn 2 bệnh nhân đăng nhập app thì điền vào).
- **Sinh hiệu dùng chung một bảng** `vital_signs` với nguồn đo (`vital_sign_sources`): giai đoạn 1 đo tại phòng khám, giai đoạn 2 thêm nguồn thiết bị từ xa mà không tạo bảng mới.
- **Lượt khám có loại** (`visit_types`): giai đoạn 1 "khám tại chỗ"; giai đoạn 2 thêm "xử lý cảnh báo từ xa".
- **Thông báo và nhật ký dạng tổng quát**: `notifications` và `access_logs` liên kết tới đối tượng bằng `entity_type` + `entity_id`, ghi được cho bảng mới sau này.

### 3.2 Các ràng buộc nghiệp vụ quan trọng
- **Số thứ tự không trùng**: `UNIQUE (doctor_id, visit_date, queue_number)`, cấp số trong stored procedure có transaction.
- **Bệnh án đã khóa không sửa, chỉ bổ sung**: trigger chặn sửa, bổ sung vào `record_addenda`.
- **Không xóa cứng dữ liệu y tế**: dùng cờ trạng thái hoặc `deleted_at`.
- **Thời gian lưu theo giờ Việt Nam (`+07:00`)**, kiểu `DATETIME`.

### 3.3 Mỗi quy tắc chỉ nằm ở một nơi
| Quy tắc | Nơi giữ | Cách |
|---|---|---|
| Không sửa bệnh án đã khóa | DB | Trigger |
| Số thứ tự không trùng, cấp số đúng | DB | UNIQUE + SP |
| Không trùng lượt khám đang mở trong ngày | DB | Trigger |
| Mã bệnh nhân duy nhất, CCCD duy nhất (nếu có) | DB | UNIQUE |
| Phát hiện hồ sơ nghi trùng | Backend | Truy vấn và trả danh sách nghi trùng |
| Thứ tự hàng đợi (ưu tiên trước, rồi số thứ tự) | DB | Câu truy vấn/SP |
| Tồn kho khớp phiếu nhập/xuất, không âm | DB | Trigger trên bảng phiếu kho |
| Cấp phát thuốc theo lô hạn gần nhất trước (FEFO) | DB | SP dùng cursor |
| Lượt khám sang "Chờ thanh toán" khi khóa bệnh án | DB | Trigger |
| Lượt khám hoàn tất khi đã thanh toán | DB | Trigger |
| Ghi nhật ký thay đổi dữ liệu y tế | DB | Trigger |
| Ghi nhật ký đăng nhập, thao tác | Backend | Ghi vào `access_logs` |
| Kiểm tra quyền người dùng | Backend | Middleware kiểm tra mã quyền (`permissions`) |
| Cảnh báo dị ứng, thiếu tồn khi kê đơn | Backend | Gọi function DB để kiểm tra |
| Kiểm tra dữ liệu nhập | Backend | |
| Chuyển trạng thái lượt khám | Backend | Trừ bước "Chờ thanh toán" và "Hoàn tất" do trigger |

### 3.4 Phân quyền có hai tầng
- **Tầng ứng dụng**: bảng `roles`, `permissions`, `role_permissions`, `account_roles`; backend kiểm tra theo **mã quyền** (ví dụ `visit.manage`), không theo tên vai trò. Giai đoạn 1 có **12 mã quyền**:

| Mã | Ý nghĩa | Lễ tân | Bác sĩ | Quản trị viên |
|---|---|---|---|---|
| `patient.manage` | Tìm, thêm, sửa hồ sơ bệnh nhân | Có | | |
| `patient.view` | Xem hồ sơ và lịch sử khám | | Có | Có |
| `appointment.manage` | Lịch hẹn, check-in, hẹn tái khám | Có | | |
| `visit.manage` | Tạo lượt khám, cấp số thứ tự, hàng đợi hôm nay | Có | | |
| `medical_record.manage` | Hàng đợi khám, sinh hiệu, bệnh án, chẩn đoán, kê đơn, khóa, bổ sung | | Có | |
| `pharmacy.dispense` | Cấp phát thuốc | Có | | |
| `pharmacy.manage` | Danh mục thuốc, nhập kho, tồn kho | | | Có |
| `billing.manage` | Hóa đơn, thanh toán | Có | | |
| `catalog.manage` | Chuyên khoa, dịch vụ khám, bảng giá | | | Có |
| `staff.manage` | Nhân viên, phân quyền, nhật ký truy cập | | | Có |
| `report.view` | Trang tổng quan, báo cáo thống kê | | | Có |
| `notification.view` | Trung tâm thông báo | Có | Có | Có |

- **Tầng DB**: tài khoản/role MySQL với `GRANT` theo bảng/SP. Đây là phần "Phân quyền" của môn DB. Báo cáo phải nói rõ đây là hai tầng khác nhau.

### 3.5 Kiến trúc web (cho báo cáo môn Web)
- Frontend React chạy riêng, chỉ gọi **API JSON** (`/api/v1/...`) của backend Laravel 13; backend không tạo giao diện. Lý do: giao diện và nghiệp vụ tách bạch, thay đổi một bên không kéo theo bên kia, giai đoạn sau dùng lại được giao diện.
- Backend chia ít tầng cho dễ theo dõi: Controller (nhận request) → FormRequest (kiểm tra dữ liệu nhập) → Service (nghiệp vụ, truy vấn, gọi SP) → Resource (định dạng JSON trả về); quyền kiểm tra bằng middleware theo mã quyền.
- Chạy local bằng Docker: một container PHP 8.4 chạy Laravel, một container MySQL 8.4 và phpMyAdmin. Cả nhóm dùng cùng một môi trường, giống môi trường CI.
- Schema nằm trong các file SQL đánh số (`database/sql/V1__init.sql`, ...), có lịch sử thay đổi theo phiên bản và dựng lại được trên máy mới.
- Đăng nhập bằng Laravel Sanctum (cookie phiên + CSRF); mật khẩu mã hóa BCrypt.
- Khi bảo vệ có thể bị hỏi framework làm gì thay: routing, kết nối DB bằng PDO, chống SQL injection, CSRF, session (Laravel); component, state, cập nhật DOM, tự escape dữ liệu khi hiển thị (React). Phần kiến trúc nên có đoạn ngắn giải thích các điểm này gắn với code của nhóm (nhờ trưởng nhóm cung cấp ví dụ). Đây là mô tả thiết kế, không phải kiểm thử bảo mật.

### 3.6 Lưu ý khi viết về cơ sở dữ liệu
- Database là **MySQL 8.4** (chạy bằng Docker). Ghi đúng phiên bản bằng kết quả `SELECT VERSION();` `[CẦN ĐIỀN]`.
- Bảng hệ thống của Laravel (`migrations`, `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `personal_access_tokens`, `password_reset_tokens`) **không đưa vào ERD và báo cáo môn DB**.

---

## 4. Danh sách bảng và ý tưởng xử lý

### 4.1 Bảng giai đoạn 1 (chốt theo ERD và `database/sql/`)
| Nhóm | Bảng |
|---|---|
| Tài khoản, phân quyền | `accounts`, `roles`, `permissions`, `role_permissions`, `account_roles` |
| Tổ chức | `specialties` (chuyên khoa), `staff` (nhân viên; bác sĩ có `specialty_id`) |
| Bệnh nhân | `patients` (`patient_code` duy nhất, CCCD duy nhất nếu có), `patient_medical_histories` (tiền sử), `patient_allergies` (dị ứng) |
| Ưu tiên | `priority_types`; `visits.priority_type_id` cho phép NULL |
| Thông báo | `notification_types`, `notifications` |
| Lịch hẹn | `appointments`, `appointment_statuses` |
| Lượt khám | `visit_types`, `visit_statuses`, `visits` |
| Sinh hiệu | `vital_sign_types`, `vital_sign_sources`, `vital_signs` |
| Bệnh án | `medical_records` (`is_locked`, `locked_at`, `locked_by`), `record_addenda`, `icd10_codes`, `record_diagnoses` |
| Thuốc và kho | `drugs` (đơn giá, mức tồn tối thiểu), `drug_batches` (số lô, hạn dùng, số lượng còn), `stock_movements` (phiếu nhập/xuất) |
| Kê đơn | `prescriptions`, `prescription_items` |
| Thu phí | `services`, `invoices`, `invoice_items`, `payment_methods` |
| Nhật ký | `access_logs` |

Đã có trong `database/sql/V1`–`V3`: nhóm tài khoản, phân quyền, tổ chức, nhật ký và các bảng danh mục. Các bảng còn lại do trưởng nhóm tạo ở nền tảng (task NT-04) trước khi các phần bắt đầu.

Quy ước: tên bảng/cột tiếng Anh `snake_case`, bảng số nhiều; khóa chính `id` kiểu `BIGINT UNSIGNED AUTO_INCREMENT`; khóa ngoại `<bảng số ít>_id`; bảng nghiệp vụ có `created_at`, `updated_at`, bảng cần lưu vết có `created_by`; engine InnoDB, `utf8mb4_unicode_ci`. Tên tiếng Việt chỉ dùng trong báo cáo và tân từ.

### 4.2 Ý tưởng SP, trigger, function, cursor, report (tên thật lấy từ `database/sql/`)
| Hạng mục | Ý tưởng |
|---|---|
| Stored Procedure | Tạo lượt khám + cấp số thứ tự; Gọi bệnh nhân kế tiếp; Lưu đơn thuốc kèm chi tiết; Khóa bệnh án; Cấp phát thuốc theo đơn (trừ kho theo lô); Tạo hóa đơn |
| Trigger | Chặn sửa bệnh án đã khóa; Cập nhật tồn kho theo phiếu nhập/xuất; Chặn tồn kho âm; Ghi nhật ký thay đổi bệnh án/đơn thuốc; Chuyển lượt khám sang "Chờ thanh toán" khi khóa bệnh án; Chuyển lượt khám sang "Hoàn tất" khi thanh toán; Chặn trùng lượt khám đang mở trong ngày |
| Function | Tính tuổi bệnh nhân; Sinh số thứ tự tiếp theo; Tính tổng tiền hóa đơn; Kiểm tra dị ứng thuốc; Tồn kho khả dụng |
| Cursor | Cấp phát theo lô hạn gần nhất trước (FEFO); Quét lô sắp hết hạn / thuốc dưới mức tồn tối thiểu; Duyệt lịch hẹn ngày mai |
| Report | Lượt khám theo ngày / bác sĩ / chuyên khoa; Doanh thu theo ngày / tháng / dịch vụ; Top chẩn đoán ICD-10; Top thuốc được kê + tồn kho; Thuốc sắp hết hạn / hết hàng; Thời gian chờ trung bình; Tỉ lệ tái khám |
| Phân quyền | MySQL user/role tương ứng Lễ tân, Bác sĩ, Quản trị viên (`GRANT` theo bảng/SP) |
| Backup/Restore | `mysqldump` + script restore |
| Import/Export | Import danh mục thuốc/ICD-10 từ CSV; export báo cáo ra CSV |

### 4.3 Dữ liệu mẫu
Dữ liệu sinh bằng script (seeder), luôn là **dữ liệu giả**. Có hai bộ: bộ cho báo cáo môn DB (10–20 dòng mỗi bảng) và bộ demo (vài trăm lượt khám trải đều vài tháng để dashboard và report có số liệu). Dữ liệu mẫu phải bao quát: bệnh nhân mới/cũ, có/không dị ứng, hồ sơ nghi trùng, lượt khám có/không ưu tiên, lượt khám ở mọi trạng thái và lượt khám hủy, bệnh án đã khóa/chưa khóa/có bổ sung, đơn nhiều thuốc, thuốc nhiều lô với hạn dùng khác nhau, lô sắp hết hạn, thuốc dưới mức tồn tối thiểu, hóa đơn chưa/đã thanh toán, bệnh nhân tái khám, lịch hẹn không đến. Mã ICD-10 và tên thuốc có thể lấy theo danh mục thật nhưng phải ghi nguồn. Có sẵn file `database/dumps/*.sql` để import qua phpMyAdmin khi chỉ cần dữ liệu cho chụp ảnh.

---

## 5. Nguyên tắc viết báo cáo

1. **Báo cáo mô tả sản phẩm thật**: bảng thật, màn hình thật đang chạy, test đã chạy thật. Chưa làm xong thì chưa viết, hoặc ghi rõ là hướng phát triển.
2. **Turnitin trên 25% là 0 điểm (môn DB).** Văn phong AI dễ trùng giữa các nhóm. Quy trình ở mục 13 là bắt buộc.
3. **Viết một lần, dùng nhiều nơi**: mô tả chức năng ở `docs/features/` dùng cho cả báo cáo Web lẫn DB; minh chứng ở `docs/evidence/`.
4. **Thống nhất thuật ngữ** theo mục 12.
5. **Không đưa dữ liệu thật** vào ảnh chụp hay ví dụ.

---

## 6. Lấy tư liệu ở đâu

| Nội dung trong báo cáo | Lấy từ | Người cung cấp |
|---|---|---|
| Mô tả bài toán, quy trình | Mục 2 file này, user flow FigJam | Cả nhóm |
| Danh sách và mô tả chức năng | `docs/features/F-xx-*.md` | Người phụ trách từng phần |
| ERD, mô hình quan hệ | `docs/erd/` (xuất ảnh từ file DBML) | Trưởng nhóm (nền tảng chung) |
| Cấu trúc bảng, ràng buộc | `database/sql/V*.sql` | Trưởng nhóm, người phụ trách từng phần |
| SP, trigger, function, cursor | `database/sql/V*.sql` | Người phụ trách từng phần |
| Kết quả chạy SQL, report, backup/restore | `docs/evidence/db/` | Người chạy, chụp ảnh |
| Giao diện | Figma, ảnh chụp sản phẩm thật (`docs/evidence/web/`) | Người phụ trách từng phần |
| API | `docs/api/openapi.yaml` | Người phụ trách từng phần |
| Test case, kết quả kiểm thử, bug | `docs/test-cases/<module>.md` (mẫu B), danh sách bug trên GitHub Issues, báo cáo HTML của Playwright, CI | Người phụ trách từng phần |
| Tiến độ, phân công | Sheet "Kế hoạch chia việc môn Web" | Trưởng nhóm |
| Lý do thiết kế | Mục 3 file này | Trưởng nhóm |

Thiếu tư liệu thì **hỏi người cung cấp**, không nhờ AI tự nghĩ ra.

Cần chạy sản phẩm hoặc SQL để chụp minh chứng: làm theo README của repo, hoặc nhờ trưởng nhóm.

---

## 7. Quy trình viết một phần báo cáo

1. **Gom tư liệu** theo bảng mục 6.
2. **Nhờ AI lập dàn ý** (mẫu 17.1), đối chiếu với mục 8 hoặc 9.
3. **Viết bản nháp**: tự viết theo dàn ý; hoặc nhờ AI chuyển tư liệu kỹ thuật thành bảng/mô tả theo mẫu D, E (dữ liệu riêng của nhóm nên ít bị trùng).
4. **Tự viết lại bằng lời của mình** toàn bộ phần văn xuôi (mục 13).
5. **Nhờ AI rà soát** (mẫu 17.4): thuật ngữ, câu chung chung, chỗ thiếu minh chứng.
6. **Chèn minh chứng thật** thay placeholder; đánh số hình, bảng.
7. **Báo trưởng nhóm kiểm tra** các phần kỹ thuật (bảng, SQL, API, kiến trúc) trước khi ghép vào bản chung.

---

## 8. Báo cáo môn IE103 – Quản lý Thông tin

### 8.1 Yêu cầu bắt buộc của môn
1. **Mô tả bài toán**: phát biểu, mục tiêu, đối tượng sử dụng; quy trình thực tế từng bước (có sơ đồ).
2. **Phân tích và thiết kế**: chức năng hệ thống; thực thể, thuộc tính, mối quan hệ; ràng buộc; **ERD** (mức quan niệm); **mô hình quan hệ** (mức logic) kèm **tân từ** cho mỗi bảng.
3. **Cài đặt**: tạo bảng, PK, FK, ràng buộc; **dữ liệu mẫu 10–20 dòng/bảng**, bao quát nhiều trường hợp.
4. **Quản lý thông tin**:
   - Xử lý: **5 Stored Procedure, 5 Trigger, 3 Function, 2 Cursor**.
   - An toàn: **Xác thực, Phân quyền, Import, Export, Backup, Restore**.
   - Trình bày: **5 Report**.
   - Chức năng hệ thống (chỉ mô tả).
   - **Demo** trên nền tảng web (chính sản phẩm môn Web).

**Quy định trình bày**: theo mẫu có sẵn, có bìa và mục lục, tiêu đề cụ thể; **tối đa 20 trang** (không tính mục lục và tài liệu tham khảo); chỉ đưa hình cấu trúc bảng, kết quả thực nghiệm, demo; **không** đưa logo công nghệ, lịch sử hình thành; cuối báo cáo có **link video demo** (Google Drive hoặc YouTube); **Turnitin trên 25% là 0 điểm**.

### 8.2 Dàn ý và phân bổ trang
| Chương | Nội dung | Trang |
|---|---|---|
| 1. Mô tả bài toán | Phát biểu, mục tiêu, đối tượng sử dụng; quy trình một lượt khám có sơ đồ | 2–3 |
| 2. Phân tích và thiết kế | Chức năng (bảng `F-xx`); thực thể, thuộc tính, mối quan hệ; ràng buộc; ERD; mô hình quan hệ kèm tân từ | 6–7 |
| 3. Cài đặt | Tạo bảng, PK, FK, ràng buộc; dữ liệu mẫu và các trường hợp bao quát | 2–3 |
| 4. Quản lý thông tin | 4.1 Xử lý (SP, trigger, function, cursor); 4.2 An toàn; 4.3 Report; 4.4 Chức năng hệ thống; 4.5 Demo | 7–8 |
| Kết luận | Kết quả, hạn chế, hướng phát triển (giai đoạn 2); link video demo | 0,5–1 |

Chỉnh lại ngay khi có mẫu chính thức của giảng viên.

### 8.3 Cách vừa 20 trang
- Hệ thống có khoảng 35 bảng. **Tân từ viết cho mọi bảng** nhưng ngắn (1–2 câu, gom thành một bảng lớn). **Bảng thuộc tính chi tiết (mẫu D) chỉ cho các bảng chính**: `patients`, `visits`, `medical_records`, `prescriptions`, `prescription_items`, `drug_batches`, `stock_movements`, `invoices`.
- Bảng danh mục gom chung một đoạn, giải thích lý do dùng bảng danh mục thay cho ENUM (mục 3.1).
- Mỗi SP/trigger/function/cursor: một khối mẫu E rút gọn + **một** ảnh kết quả; không dán toàn bộ mã nguồn.
- Mỗi report: một câu mục đích + ảnh kết quả.

### 8.4 Bảng theo dõi hạng mục bắt buộc
Người viết báo cáo duy trì bảng này (có thể theo dõi cùng sheet "Kế hoạch chia việc môn Web"). Tên đối tượng lấy từ `database/sql/`.

| Hạng mục | Số lượng | Tên đối tượng | Mô tả (mẫu E) | Ảnh minh chứng | Trạng thái |
|---|---|---|---|---|---|
| Stored Procedure | 5 | [CẦN ĐIỀN] | Chưa / Xong | Chưa / Xong | Chưa làm / Đang làm / Xong |
| Trigger | 5 | [CẦN ĐIỀN] | | | |
| Function | 3 | [CẦN ĐIỀN] | | | |
| Cursor | 2 | [CẦN ĐIỀN] | | | |
| Report | 5 | [CẦN ĐIỀN] | | | |
| Xác thực | 1 | | | | |
| Phân quyền | 1 | | | | |
| Import | 1 | | | | |
| Export | 1 | | | | |
| Backup | 1 | | | | |
| Restore | 1 | | | | |
| Dữ liệu mẫu 10–20 dòng/bảng | mọi bảng | | | | |
| Video demo | 1 | | | | |

### 8.5 Lưu ý nội dung
- Phân quyền trình bày **tầng DB**; có thể nhắc tầng ứng dụng nhưng nói rõ là hai tầng khác nhau (mục 3.4).
- Không đưa bảng hệ thống của Laravel vào ERD (mục 3.6).
- Có một đoạn ngắn về bảo vệ dữ liệu y tế: phân quyền theo vai trò, nhật ký truy cập, không xóa cứng, mật khẩu được mã hóa (mô tả thiết kế, không phải kiểm thử bảo mật).

---

## 9. Báo cáo môn Lập trình Web

Ba phần chính: **giao diện, chức năng, kiểm thử**. Giới hạn số trang: `[CẦN ĐIỀN theo yêu cầu giảng viên]`.

| Chương | Nội dung | Tư liệu |
|---|---|---|
| 1. Giới thiệu | Bài toán, phạm vi giai đoạn 1, đối tượng sử dụng, công nghệ (một bảng, không giải thích lịch sử công nghệ) | Mục 1, 2 |
| 2. Kiến trúc hệ thống | Sơ đồ React gọi API JSON → Laravel 13 → MySQL; lý do tách frontend/backend; các tầng backend; đoạn ngắn về những gì framework làm thay | Mục 3.5 |
| 3. Giao diện | Design system (màu, chữ, component); user flow; màn hình theo từng vai trò; trang in | Figma, ảnh chụp sản phẩm thật |
| 4. Chức năng | Bảng danh sách chức năng `F-xx`; mô tả chức năng chính theo mẫu A; luồng một lượt khám đầu-cuối | `docs/features/` |
| 5. Kiểm thử | Kế hoạch kiểm thử (phạm vi, những gì không kiểm thử); test case (mẫu B, tóm tắt theo module, bảng đầy đủ để phụ lục nếu cho phép); kết quả (đạt/không đạt); bug tìm được (tổng hợp từ GitHub Issues); kiểm thử tự động bằng Playwright theo mô hình Page Object và CI | Mục 9.1 |
| Kết luận | Kết quả, hạn chế, hướng phát triển | |

### 9.1 Nội dung kiểm thử
- **Playwright** là bộ test tự động duy nhất (API test cho mọi endpoint + E2E trên giao diện + luồng một lượt khám). Bộ này chạy lại mỗi khi có thay đổi để chứng minh chức năng cũ không bị hỏng.
- **Mô hình Page Object** (nên có một hình sơ đồ thư mục `e2e/`): mỗi màn hình có một page object trong `e2e/pages/` chứa cách tìm phần tử và thao tác; mỗi module API có một API object trong `e2e/apis/`; test case trong `e2e/tests/` chỉ gọi các lớp này và kiểm tra kết quả. Lợi ích nên trình bày: giao diện đổi thì chỉ sửa page object, không sửa test case; test case đọc gần như kịch bản thủ công nên người không rành code vẫn hiểu.
- **CI bằng GitHub Actions**: mỗi Pull Request tự cài môi trường, tạo database, build frontend và chạy Playwright; chỉ được merge khi CI xanh. Đây là minh chứng mạnh cho báo cáo.
- **Kiểm thử phân quyền**: gọi API khi chưa đăng nhập (401), gọi API của vai trò khác (403).
- **Phạm vi không kiểm thử**: nhóm không làm kiểm thử bảo mật và unit test PHP để giữ đồ án đơn giản; ghi rõ trong kế hoạch kiểm thử và có thể nêu ở mục hướng phát triển. Không viết mục "Kiểm thử bảo mật" trong báo cáo.
- **Test case bắt buộc phải xuất hiện**: hai lễ tân tạo lượt khám cùng lúc không trùng số thứ tự; sửa bệnh án đã khóa bị chặn; cấp phát thuốc trừ đúng lô theo hạn dùng; kê thuốc cho bệnh nhân dị ứng hiện cảnh báo; thêm hồ sơ trùng hiện cảnh báo.
- Ảnh giao diện chụp từ **sản phẩm chạy thật**; ảnh Figma chỉ dùng ở phần thiết kế và ghi rõ là bản thiết kế.

---

## 10. Định dạng trình bày

### 10.1 Khi chưa có mẫu của giảng viên
- Times New Roman 13, giãn dòng 1,3; lề trên/dưới 2 cm, trái 3 cm, phải 2 cm.
- Tiêu đề đánh số `1.`, `1.1`, `1.1.1`, tối đa 3 cấp.
- Công cụ soạn chung: `[CẦN ĐIỀN: Word / Google Docs]`.

### 10.2 Hình, bảng, mã nguồn
- Đánh số theo chương: "Hình 3.2", "Bảng 3.1". **Chú thích hình ở dưới hình, chú thích bảng ở trên bảng.**
- Mỗi hình/bảng được nhắc trong đoạn văn ("Hình 3.2 thể hiện...").
- Ảnh chụp: cắt gọn, chữ đọc được, không lộ mật khẩu hay dữ liệu thật.
- Mã nguồn: chỉ đoạn ngắn thể hiện ý chính, font đơn cách (Consolas/Courier New) cỡ 11, có chú thích như hình. Ưu tiên ảnh kết quả chạy.
- Có danh mục hình, danh mục bảng, danh mục từ viết tắt (SP, PK, FK, API, ICD-10, CCCD, SpO2, FEFO, POM...) nếu mẫu cho phép.

### 10.3 Placeholder khi viết nháp
| Placeholder | Dùng khi |
|---|---|
| `[HÌNH x.y: <mô tả> \| nguồn: docs/evidence/<file>]` | Cần chèn ảnh |
| `[BẢNG x.y: <mô tả>]` | Cần chèn bảng chưa có dữ liệu |
| `[CẦN ĐIỀN: <thông tin>]` | Thiếu số liệu, tên, kết quả |
| `[CẦN BE/DB KIỂM TRA: <nội dung>]` | Đoạn kỹ thuật cần trưởng nhóm xác nhận |

Trước khi nộp, tìm (Ctrl+F) dấu `[` để chắc không còn sót.

### 10.4 Tên file minh chứng
`docs/evidence/<db|web>/<chương>-<mô-tả>.png`, `kebab-case`, không dấu. Ví dụ: `docs/evidence/db/4-1-sp-create-visit.png`, `docs/evidence/web/5-playwright-report.png`. Xong phần nào chụp ngay phần đó, đừng để cuối kỳ.

### 10.5 Tài liệu tham khảo
- Chỉ liệt kê tài liệu thật sự dùng: danh mục ICD-10, nguồn danh mục thuốc, tài liệu chính thức của MySQL, Laravel, React, Playwright, Docker (khi trích cụ thể).
- Đánh số `[1]`, `[2]` theo thứ tự xuất hiện, trừ khi mẫu yêu cầu kiểu khác.
- AI **không được tự tạo** tài liệu tham khảo. Mọi nguồn phải mở được và đã được người viết kiểm tra.

---

## 11. Mẫu nội dung

Ký hiệu mẫu (A, B, D, E) giữ giống `PROJECT_CONTEXT.md` để cả nhóm gọi thống nhất.

**A. Mô tả chức năng** (lưu ở `docs/features/F-xx-ten-chuc-nang.md`)
```markdown
## F-xx: <Tên chức năng>
- **Vai trò**: <Lễ tân / Bác sĩ / Quản trị viên>
- **Mô tả**: <1–3 câu>
- **Tiền điều kiện**: <...>
- **Luồng chính**:
  1. ...
- **Luồng ngoại lệ**:
  - <Điều kiện> → <Hệ thống xử lý thế nào>
- **Hậu điều kiện**: <dữ liệu nào thay đổi>
- **Quy tắc nghiệp vụ**: <liệt kê, dẫn bảng mục 3.3 nếu có>
- **Bảng dữ liệu liên quan**: `...`
- **API liên quan**: `METHOD /api/v1/...`
- **Màn hình**: <tên màn hình trên Figma>
```

**B. Test case** (bảng, mỗi dòng một test case)

| Mã TC | Chức năng | Tiêu đề | Loại | Ưu tiên | Tiền điều kiện | Dữ liệu test | Các bước | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-VISIT-001 | F-03 | ... | Chức năng | Cao | ... | ... | 1. ... 2. ... | ... | [CẦN ĐIỀN] | Chưa chạy |

- Mã TC: `TC-<MODULE>-<3 chữ số>`; MODULE: PATIENT, APPOINTMENT, VISIT, VITAL, RECORD, RX, PHARMACY, BILLING, REPORT, NOTIFICATION, ADMIN, AUTH.
- Loại: Chức năng / Giao diện / Hiệu năng / API. Ưu tiên: Cao / Trung bình / Thấp. Trạng thái: Chưa chạy / Đạt / Không đạt / Bị chặn.

**D. Mô tả bảng (báo cáo môn DB)**
```markdown
### <Tên tiếng Việt> (`ten_bang`)
**Tân từ**: Mỗi <đối tượng> có một mã duy nhất (`id`), ... <diễn đạt đầy đủ ý nghĩa và ràng buộc bằng lời>.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Mã ... |

- **Khóa chính**: `id`
- **Khóa ngoại**: `xxx_id` → `bang_khac(id)`
- **Ràng buộc khác**: <UNIQUE, trigger liên quan>
```

**E. Stored procedure / Trigger / Function / Cursor**
```markdown
### <Tên> (`sp_... / trg_... / fn_...`)
- **Loại**: Stored Procedure / Trigger / Function / Cursor (trong SP nào)
- **Mục đích**: <nghiệp vụ nào, dẫn bảng mục 3.3>
- **Tham số vào / ra** (hoặc **Sự kiện kích hoạt** với trigger): ...
- **Bảng tác động**: `...`
- **Xử lý lỗi**: <khi nào báo lỗi, thông báo gì>
- **Ví dụ gọi**: `CALL sp_...(...);` hoặc câu lệnh kích hoạt trigger
- **Minh chứng**: `docs/evidence/db/<tên file>`
```

---

## 12. Thuật ngữ và tên đối tượng

### 12.1 Bảng thuật ngữ
| Tiếng Việt (báo cáo) | Tên trong code/DB | Không dùng |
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
| Chỉ số từ xa (giai đoạn 2) | `vital_signs` (nguồn thiết bị) | dữ liệu thiết bị |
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
| Lễ tân | receptionist | tiếp tân |
| Bác sĩ | doctor | |
| Quản trị viên | admin | "Admin" trong văn bản |
| Page object (kiểm thử) | lớp `<Tên>Page` trong `e2e/pages/` | |
| Người trực (giai đoạn 2) | on-duty staff | |
| Cảnh báo (giai đoạn 2) | `alerts` | báo động (trừ cụm "báo động giả") |

### 12.2 Nhận biết tên đối tượng trong SQL và tài liệu
| Đối tượng | Quy ước | Ví dụ |
|---|---|---|
| Stored procedure | `sp_<động từ>_<đối tượng>` | `sp_create_visit` |
| Trigger | `trg_<bảng>_<before/after>_<insert/update/delete>` | `trg_medical_records_before_update` |
| Function | `fn_<mô tả>` | `fn_patient_age` |
| View | `vw_<mô tả>` | `vw_daily_revenue` |
| File SQL | `database/sql/V<số>__<mô tả>.sql` | `V4__patients.sql` |
| Mã danh mục | `snake_case` tiếng Anh | `awaiting_payment` |
| Mã quyền | `<đối tượng>.<hành động>` | `visit.manage` |
| Chức năng | `F-<2 chữ số>` | `F-03` |
| Test case | `TC-<MODULE>-<3 chữ số>` | `TC-RX-012` |
| Mã task (sheet chia việc) | `NT-xx` (nền tảng), `P<phần>-xx` | `P3-02` |

---

## 13. Chống trùng lặp và văn phong

### 13.1 Chống trùng lặp (Turnitin)
1. **Không dán nguyên văn câu trả lời của AI.** Đọc hiểu, gập máy lại, tự viết theo ý mình, rồi mới mở ra so sánh.
2. **Bỏ định nghĩa, lý thuyết chung** (CSDL là gì, ưu điểm MySQL, khái niệm SP). Đây là phần trùng nhiều nhất và không được tính điểm.
3. **Viết cụ thể bằng dữ liệu của nhóm**: tên bảng, số dòng, tên chức năng, kết quả chạy. Câu càng cụ thể càng ít trùng.
4. Không lấy đoạn văn từ báo cáo khóa trước, slide môn học hay trang web. Cần trích thì để trong ngoặc kép, ngắn, có nguồn.
5. Không nhờ AI "viết lại cho khác đi" (văn phong AI vẫn giống nhau); tự viết lại.
6. Kiểm tra trùng lặp trước khi nộp nếu trường cho phép: `[CẦN XÁC NHẬN: cách tự kiểm tra Turnitin]`.

### 13.2 Văn phong
- Xưng **"nhóm"**; câu ngắn, rõ; mỗi khẳng định đi kèm minh chứng (hình, bảng, kết quả chạy).
- Không dùng: "trong thời đại công nghệ 4.0", "vô cùng", "hết sức", "đóng vai trò quan trọng", "không thể phủ nhận", "nhìn chung".

| Không viết | Nên viết |
|---|---|
| "Trong thời đại công nghệ 4.0, việc quản lý bệnh án đóng vai trò vô cùng quan trọng." | "Phòng khám cần biết bệnh nhân đang chờ ở bác sĩ nào và đã thanh toán chưa; hệ thống của nhóm ghi lại trạng thái này cho từng lượt khám." |
| "Hệ thống sử dụng trigger để đảm bảo tính toàn vẹn dữ liệu." | "Trigger `trg_medical_records_before_update` chặn mọi thao tác sửa bệnh án có `is_locked = 1` (Hình 4.3)." |
| "Kết quả kiểm thử cho thấy hệ thống hoạt động tốt." | "Nhóm chạy [CẦN ĐIỀN] test case, [CẦN ĐIỀN] đạt, [CẦN ĐIỀN] không đạt; các lỗi được ghi ở Bảng 5.4." |

---

## 14. Video demo

### 14.1 Yêu cầu
- Thời lượng: `[CẦN ĐIỀN theo yêu cầu giảng viên]`. Có giọng nói hoặc phụ đề tiếng Việt.
- Dùng bộ dữ liệu demo để dashboard và report có số liệu.
- Tối thiểu 1080p, phóng to vùng thao tác khi cần; tắt thông báo máy tính, ẩn tab cá nhân.
- Tải lên Google Drive/YouTube, mở quyền "Bất kỳ ai có đường liên kết", dán link cuối báo cáo, kiểm tra bằng trình duyệt ẩn danh.

### 14.2 Kịch bản môn DB (demo trên web)
| Cảnh | Nội dung | Minh họa yêu cầu nào |
|---|---|---|
| 1 | Giới thiệu bài toán, ERD (rất ngắn) | Thiết kế |
| 2 | Đăng nhập bằng từng vai trò, menu khác nhau | Xác thực, phân quyền |
| 3 | Lễ tân thêm bệnh nhân (cảnh báo hồ sơ nghi trùng), tạo lượt khám, cấp số thứ tự | SP, function |
| 4 | Bác sĩ gọi bệnh nhân, đo sinh hiệu, ghi bệnh án, chọn ICD-10, kê đơn (cảnh báo dị ứng), khóa bệnh án; thử sửa bệnh án đã khóa bị chặn | SP, trigger, function |
| 5 | Lễ tân thu phí, cấp phát thuốc (trừ lô hạn gần nhất), in đơn | Trigger, cursor |
| 6 | Quản trị viên xem dashboard, kho thuốc theo lô, báo cáo thống kê | Report, cursor |
| 7 | phpMyAdmin/terminal: import, export, backup, restore | An toàn |

Video môn Web nhấn vào giao diện, luồng chức năng và kiểm thử (chạy bộ Playwright, mở báo cáo HTML, CI xanh trên GitHub). Lời thoại chi tiết do người quay tự viết.

---

## 15. Lưu tài liệu lên repo

- Mô tả chức năng lưu ở `docs/features/`, minh chứng ở `docs/evidence/<db|web>/`; sửa trực tiếp trên giao diện web GitHub rồi mở Pull Request để trưởng nhóm duyệt.
- Commit: `docs(<module>): <mô tả ngắn tiếng Việt>`, ví dụ `docs(visits): mô tả chức năng tạo lượt khám`.

---

## 16. Định dạng đầu ra bắt buộc của AI

```markdown
## Phần báo cáo
<Tên chương/mục, ví dụ "Chương 4 – 4.1 Stored Procedure">

## Nội dung
<Dàn ý, bản nháp theo mẫu, hoặc nhận xét rà soát — đúng loại việc được yêu cầu. Dùng placeholder ở mục 10.3.>

## Minh chứng cần chuẩn bị
| Placeholder | Cần chụp/chạy gì | Ai cung cấp |
|---|---|---|

## Cần kiểm tra
- `[CẦN BE/DB KIỂM TRA: ...]`
- `ĐỀ XUẤT MỚI – cần trưởng nhóm duyệt: ...`
<Ghi "Không có" nếu không có>

## Nhắc nhở
Đây là bản hỗ trợ. Hãy tự viết lại phần văn xuôi bằng lời của bạn trước khi đưa vào báo cáo.
```

Khi được nhờ rà soát, AI **chỉ ra lỗi và gợi ý hướng sửa**, không viết lại toàn bộ đoạn.

---

## 17. Mẫu câu lệnh

Dán file này vào AI trước, rồi dùng (sửa phần trong `< >`):

### 17.1 Lập dàn ý
"Theo REPORT_GUIDE, lập dàn ý chi tiết cho `<chương/mục>` của báo cáo `<môn DB / môn Web>`. Mỗi ý ghi tư liệu lấy từ đâu và minh chứng cần chụp. Không viết thành đoạn văn."

### 17.2 Mô tả bảng
"Theo REPORT_GUIDE, viết mô tả bảng theo mẫu D cho câu lệnh sau. Tân từ phải nêu đủ ràng buộc: `<dán CREATE TABLE>`."

### 17.3 Mô tả SP / trigger / function / cursor
"Theo REPORT_GUIDE, viết mô tả theo mẫu E cho đoạn SQL sau, kèm gợi ý ảnh kết quả cần chụp: `<dán SQL>`."

### 17.4 Rà soát đoạn đã viết
"Theo REPORT_GUIDE mục 12 và 13, rà soát đoạn sau: chỉ ra chỗ sai thuật ngữ, câu chung chung, câu sáo rỗng, khẳng định thiếu minh chứng. Không viết lại toàn bộ: `<dán đoạn>`."

### 17.5 Mô tả chức năng
"Theo REPORT_GUIDE, viết mô tả chức năng `<F-xx tên chức năng>` theo mẫu A. Chỉ dùng bảng và nghiệp vụ có trong file."

### 17.6 Test case
"Theo REPORT_GUIDE, viết test case theo mẫu B cho chức năng sau, gồm trường hợp hợp lệ, không hợp lệ, biên và phân quyền. Mã bắt đầu từ `<TC-XXX-001>`: `<dán mô tả F-xx>`."

### 17.7 Tóm tắt kết quả kiểm thử
"Theo REPORT_GUIDE mục 9, từ bảng test case và danh sách bug sau, lập bảng thống kê theo module (tổng, đạt, không đạt, bị chặn) và liệt kê lỗi nghiêm trọng. Không tự thêm số liệu: `<dán dữ liệu>`."

### 17.8 Giải thích Page Object cho báo cáo
"Theo REPORT_GUIDE mục 9.1, giải thích cách nhóm tổ chức Playwright theo Page Object bằng lời đơn giản, dựa trên cây thư mục sau, để mình viết mục kiểm thử tự động: `<dán cây thư mục e2e/>`."

### 17.9 Hỏi khi không hiểu
"Giải thích `<khái niệm, ví dụ: khóa ngoại, trigger, cursor, FEFO, tân từ, page object>` cho người không biết code, có ví dụ trong hệ thống quản lý bệnh án của nhóm, để mình viết báo cáo cho đúng."

### 17.10 Kiểm tra trước khi nộp
"Theo REPORT_GUIDE mục 8 (hoặc 9) và 18, kiểm tra mục lục sau và chỉ ra phần còn thiếu so với yêu cầu: `<dán mục lục>`."

---

## 18. Checklist trước khi nộp

- [ ] Đúng mẫu của giảng viên: bìa, mục lục, tiêu đề cụ thể.
- [ ] Môn DB: không quá 20 trang (không tính mục lục và tài liệu tham khảo).
- [ ] Đủ hạng mục ở bảng 8.4 (môn DB), hoặc đủ ba phần giao diện, chức năng, kiểm thử (môn Web).
- [ ] Công nghệ ghi đúng: Laravel 13, Docker (PHP 8.4, MySQL 8.4), Playwright theo Page Object; không có mục kiểm thử bảo mật.
- [ ] Không còn placeholder `[...]`.
- [ ] Mọi hình/bảng có số, chú thích đúng vị trí, được nhắc trong văn bản.
- [ ] Ảnh chụp từ sản phẩm thật, dữ liệu giả, không lộ mật khẩu.
- [ ] Thuật ngữ đúng mục 12 (tìm thử các từ cấm: "ca khám", "toa thuốc", "hồ sơ khám", "khách hàng", "Admin").
- [ ] Không có logo công nghệ, lịch sử hình thành, định nghĩa lý thuyết chung chung.
- [ ] Phần kỹ thuật đã được trưởng nhóm kiểm tra.
- [ ] Mỗi thành viên đã tự viết lại phần văn xuôi của mình; đã kiểm tra trùng lặp nếu có thể.
- [ ] Tài liệu tham khảo có thật, mở được.
- [ ] Link video demo mở được ở trình duyệt ẩn danh.
- [ ] Xuất PDF, kiểm tra lại font tiếng Việt, mục lục và số trang trên bản PDF.

---

## 19. Việc còn chờ xác nhận

| Nội dung | Mục |
|---|---|
| Mẫu báo cáo chính thức của từng môn | 8.2, 10.1 |
| Giới hạn số trang báo cáo môn Web, thời lượng video demo | 9, 14.1 |
| Công cụ soạn báo cáo chung (Word hay Google Docs) | 10.1 |
| Cách tự kiểm tra Turnitin trước khi nộp | 13.1 |
| Tên thật của SP, trigger, function, cursor, report; phân công các hạng mục môn DB | 4.2, 8.4 |

Khi trưởng nhóm chốt, nội dung được cập nhật vào `PROJECT_CONTEXT.md` và đồng bộ lại file này.