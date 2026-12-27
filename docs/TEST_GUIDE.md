# Test Guide: Hệ thống Quản lý Bệnh án

> **File tự đủ khi làm phần kiểm thử**: test case thủ công, báo lỗi, và kiểm thử tự động bằng **Playwright (TypeScript) theo mô hình Page Object** cho API và giao diện. Chỉ cần dán **một file này** vào AI rồi đặt câu hỏi (mẫu câu lệnh ở mục 15).
> Trích từ `docs/PROJECT_CONTEXT.md`. **Ngày đồng bộ: 2026-12-15.** Nếu có mâu thuẫn, `PROJECT_CONTEXT.md` là bản đúng.
> Vị trí trong repo: `docs/TEST_GUIDE.md`. Chỉ trưởng nhóm được sửa.

---

## 0. Hướng dẫn dành cho AI

Khi nhận file này, AI đóng vai **kỹ sư kiểm thử của nhóm** và tuân thủ:

1. Trả lời bằng **tiếng Việt có dấu**; thuật ngữ kỹ thuật giữ tiếng Anh. Thuật ngữ nghiệp vụ đúng bảng mục 13; tên bảng, endpoint, `data-testid`, file đặt trong `code`.
2. **Kết quả mong đợi suy ra từ quy tắc nghiệp vụ ở mục 2 và 3**, không tự nghĩ ra hành vi. Không bịa endpoint, field JSON, mã lỗi, mã quyền, `data-testid`: lấy từ `openapi.yaml`, mô tả chức năng `F-xx` hoặc người hỏi cung cấp; thiếu thì ghi `[CẦN XÁC NHẬN VỚI BE: ...]`. Thứ chưa có trong file này ghi **`ĐỀ XUẤT MỚI – cần trưởng nhóm duyệt`**.
3. Test case thủ công dùng **mẫu B** (mục 12.1), không đổi tên/thứ tự cột. Báo lỗi dùng **mẫu C** (mục 12.2).
4. Code Playwright theo **mô hình Page Object (mục 6–7)**: selector và đường dẫn API chỉ nằm trong `e2e/pages/` và `e2e/apis/`; file test trong `e2e/tests/` chỉ gọi page object / API object và assert. Tên test bắt đầu bằng mã TC.
5. **Giữ đơn giản**: người đọc có thể mới học Laravel, React hoặc Playwright. Không làm kiểm thử bảo mật, không thêm công cụ test khác (PHPUnit, Jest...). Kiểm thử phân quyền (401, 403) vẫn làm.
6. Người hỏi có thể mới học kiểm thử tự động: giải thích từng bước, có ví dụ trong dự án (các file mẫu ở mục 6).
7. Trả lời theo **định dạng đầu ra ở mục 14**. Markdown: tiêu đề `##`/`###`, bảng cho dữ liệu dạng cột, không emoji.
8. Chỉ dùng dữ liệu giả; không yêu cầu, không lặp lại mật khẩu (kể cả mật khẩu tài khoản test).

---

## 1. Tổng quan và vai trò của kiểm thử

- **Hệ thống**: Quản lý Bệnh án cho một phòng khám đa khoa (nhiều chuyên khoa). Frontend React gọi API JSON `/api/v1/...` của backend Laravel 13; database MySQL 8.4. Backend và database chạy bằng Docker; Playwright chạy trên máy, gọi `http://127.0.0.1:8000`.
- **Kiểm thử phục vụ hai việc**:
  1. Phần **kiểm thử trong báo cáo môn Web** (kế hoạch, test case, kết quả, bug, tự động hóa).
  2. **Kiểm thử hồi quy** khi thêm chức năng giai đoạn 2: bộ test giai đoạn 1 phải vẫn pass.
- **Playwright trong `e2e/` là bộ test duy nhất** (API test + E2E). Không có PHPUnit. Không làm kiểm thử bảo mật.
- **Chia việc giai đoạn 1** (chốt 2026-12-02; chi tiết task ở sheet "Kế hoạch chia việc môn Web", cột "Phần"): nhóm 4 người, **chia theo mảng việc**: phần 1 (trưởng nhóm) phụ trách database, SQL nâng cao, backend các luồng nhiều bước và kiểm thử tự động; phần 2 (designer) phụ trách thiết kế và frontend các màn hình nhiều bước; phần 3 và 4 (thành viên A, B) mỗi phần làm trọn màn hình và API của một nhóm chức năng theo khuôn module mẫu. File này dùng khi làm phần kiểm thử (test case, Playwright). Trưởng nhóm review và merge mọi Pull Request.

| Phần (sheet) | Người | Việc |
|---|---|---|
| 1 | Trưởng nhóm | Nền tảng: đăng nhập, phân quyền, nhân viên, nhật ký truy cập; khung trang, menu; ERD, toàn bộ bảng, dữ liệu danh mục, dữ liệu mẫu; **toàn bộ SP, trigger, function, cursor ứng dụng cần** (NT-09); cài đặt dự án, CI, Playwright. Backend: API cho mọi màn hình của designer (lượt khám, cấp số thứ tự, hàng đợi, gọi bệnh nhân, check-in, sinh hiệu, bệnh án, ICD-10, kê đơn kèm cảnh báo, khóa và bổ sung bệnh án, cấp phát, hóa đơn, thanh toán, tổng quan, báo cáo, lịch sử bệnh nhân, thông báo, dữ liệu trang in). Kiểm thử: Playwright cho luồng nhiều bước, E2E đầu-cuối |
| 2 | Designer | Design system, component dùng chung, Figma toàn bộ màn hình. Frontend màn hình nhiều bước: tạo lượt khám, hàng đợi hôm nay, hàng đợi khám (tự làm mới); khám bệnh nhiều bước, kê đơn có cảnh báo, bệnh án đã khóa và bổ sung; cấp phát thuốc; hóa đơn, thanh toán; tổng quan, báo cáo thống kê, lịch sử bệnh nhân (biểu đồ); 3 trang in; chuông thông báo |
| 3 | Thành viên A | Màn hình + API (khuôn module mẫu `Admin`): tìm, thêm, sửa bệnh nhân (tiền sử, dị ứng, cảnh báo hồ sơ trùng); chuyên khoa; dịch vụ khám, bảng giá. Test case + Playwright theo mẫu |
| 4 | Thành viên B | Màn hình + API (khuôn module mẫu `Admin`): lịch hẹn (đặt, hủy, xem theo ngày, hẹn tái khám); danh mục thuốc; nhập kho theo lô; xem tồn kho; danh sách thông báo, đánh dấu đã đọc. Test case + Playwright theo mẫu |

**Quy tắc làm độc lập cho kiểm thử**:
- Test của mỗi người chạy trên **dữ liệu mẫu** (seeder) và **dữ liệu tự tạo qua API của chính mình**; không cần người khác chạy trước.
- Thành viên A và B viết page object, API object và test cho màn hình của mình, copy đúng khuôn `StaffListPage`, `StaffApi`, `tests/api/admin/staff.spec.ts`.
- Trưởng nhóm viết Playwright cho các màn hình của designer (designer chỉ gắn `data-testid`), các test bắt buộc ở mục 8 và luồng đầu-cuối (`e2e/tests/flows/`), dùng lại page object của cả nhóm.

---

## 2. Nghiệp vụ cần kiểm thử (giai đoạn 1)

Ký hiệu **[+]** là chức năng nhóm bổ sung so với user flow gốc. 3 vai trò: **Lễ tân** (kiêm thu ngân, cấp thuốc), **Bác sĩ**, **Quản trị viên** (kiêm nhập kho).

**Lễ tân**
- Tìm, thêm bệnh nhân (kèm tiền sử bệnh, dị ứng thuốc [+]); mã bệnh nhân [+] dạng `BN000123`.
- Phát hiện trùng hồ sơ [+]: trùng CCCD, hoặc trùng họ tên + ngày sinh + số điện thoại → hiển thị hồ sơ nghi trùng, hỏi lại trước khi tạo.
- Lịch hẹn [+], check-in → tạo lượt khám.
- Tạo lượt khám: chuyên khoa → bác sĩ [+] → đối tượng ưu tiên [+] (người cao tuổi, trẻ nhỏ, phụ nữ có thai, người khuyết tật) → cấp số thứ tự. Hàng đợi theo từng bác sĩ trong ngày, ưu tiên trước rồi theo số thứ tự.
- Thu phí [+] (phí dịch vụ khám + tiền thuốc; chưa/đã thanh toán; tiền mặt/chuyển khoản), cấp phát thuốc [+] (trừ kho theo lô), hẹn tái khám, in phiếu khám/đơn thuốc/hóa đơn [+].

**Bác sĩ**
- Hàng đợi khám [+]: bệnh nhân đang khám và danh sách chờ đúng thứ tự, tự làm mới vài giây một lần.
- Lịch sử bệnh nhân kèm biểu đồ sinh hiệu [+].
- Luồng khám: Gọi bệnh nhân → Đo sinh hiệu [+] → Ghi bệnh án → Chẩn đoán ICD-10 → Kê đơn (cảnh báo dị ứng, cảnh báo thiếu tồn kho [+]) → Hoàn tất, khóa bệnh án.
- Bổ sung bệnh án [+] sau khi khóa (bản ghi mới có người và thời gian, không sửa bản gốc).

**Quản trị viên**: dashboard [+]; danh mục thuốc, kho theo lô, nhập kho [+]; chuyên khoa, dịch vụ khám, bảng giá [+]; nhân viên và quyền; nhật ký truy cập; báo cáo thống kê [+].

**Chung**: trung tâm thông báo [+] (thuốc sắp hết hàng, lô sắp hết hạn, lịch hẹn ngày mai, hồ sơ nghi trùng).

**Luồng đầu-cuối (E2E chính)**
```
Lễ tân: Tìm BN → (Thêm BN) / (Check-in lịch hẹn) → Tạo lượt khám → Cấp số thứ tự
  → Bác sĩ: Hàng đợi → Gọi BN → Đo sinh hiệu → Ghi bệnh án → ICD-10 → Kê đơn → Khóa bệnh án
  → Lễ tân: Thu phí → Cấp phát thuốc (trừ kho) → In đơn → Hẹn tái khám
```

**Trạng thái lượt khám**: `waiting` (Chờ khám) → `in_progress` (Đang khám) → `awaiting_payment` (Chờ thanh toán, tự động khi khóa bệnh án) → `completed` (Hoàn tất, tự động khi hóa đơn được thanh toán); hoặc `cancelled` (Hủy).

---

## 3. Quy tắc nghiệp vụ và hành vi mong đợi

| Quy tắc | Nơi giữ | Hành vi mong đợi khi kiểm thử |
|---|---|---|
| Số thứ tự không trùng (`UNIQUE doctor_id, visit_date, queue_number`), cấp trong SP có transaction | DB | Tạo đồng thời cho cùng bác sĩ cùng ngày: mọi lượt khám có số khác nhau |
| Thứ tự hàng đợi: ưu tiên trước, rồi số thứ tự | DB | API và giao diện trả đúng thứ tự này |
| Không trùng lượt khám đang mở của một bệnh nhân trong ngày | DB | Tạo lượt thứ hai khi lượt đầu chưa kết thúc → lỗi 409 |
| Không sửa bệnh án đã khóa | DB | Sửa → lỗi 409; giao diện không có nút "Sửa"; "Bổ sung bệnh án" vẫn được |
| Mã bệnh nhân, CCCD duy nhất | DB | Trùng CCCD không tạo được bản ghi thứ hai |
| Phát hiện hồ sơ nghi trùng | Backend | Trả danh sách nghi trùng; giao diện mở modal, chọn "Dùng hồ sơ này" hoặc "Vẫn tạo mới" |
| Tồn kho khớp phiếu nhập/xuất, không âm | DB | Xuất vượt tồn → lỗi 409, tồn kho không đổi |
| Cấp phát theo lô hạn gần nhất trước (FEFO) | DB | Lô hạn gần nhất bị trừ trước; thiếu thì trừ tiếp lô kế |
| Khóa bệnh án → "Chờ thanh toán"; thanh toán → "Hoàn tất" | DB | Trạng thái lượt khám đổi đúng sau mỗi thao tác |
| Cảnh báo dị ứng, thiếu tồn khi kê đơn | Backend | Response có cảnh báo; giao diện hiện `Alert` tại dòng thuốc; dị ứng phải nhập lý do mới kê tiếp được, thiếu tồn chỉ cảnh báo |
| Kiểm tra quyền theo mã quyền (12 mã, mục 4.1) | Backend | Không có quyền → 403 dù gọi thẳng API; giao diện ẩn mục menu/nút |
| Ghi nhật ký | DB/Backend | Đăng nhập, đăng xuất, đăng nhập sai và thao tác quan trọng có bản ghi trong nhật ký truy cập |
| Kiểm tra dữ liệu nhập | Backend | Sai định dạng/thiếu → 422 kèm lỗi theo field |

**Thời gian** theo giờ Việt Nam (`+07:00`). Test liên quan "hôm nay" (hàng đợi, số thứ tự) tránh chạy sát nửa đêm.

---

## 4. API dưới góc nhìn kiểm thử

- Tiền tố `/api/v1`, endpoint danh từ số nhiều `kebab-case`. Danh sách endpoint, request/response, mã lỗi: `docs/api/openapi.yaml`.
- **Response lỗi**: `message` (câu tiếng Việt), `code` (mã lỗi `UPPER_SNAKE_CASE`), lỗi 422 có thêm `errors` theo field.

| Mã HTTP | `code` | Khi nào |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Chưa đăng nhập / hết phiên |
| 403 | `FORBIDDEN`, `ACCOUNT_DISABLED` | Không có quyền / tài khoản bị khóa |
| 404 | `NOT_FOUND` | Không tìm thấy |
| 409 | Mã do SP/trigger/Service báo (ví dụ `QUEUE_NUMBER_CONFLICT`, `RECORD_LOCKED`) | Xung đột nghiệp vụ |
| 419 | `CSRF_TOKEN_MISMATCH` | Thiếu/sai CSRF token (fixture tự xử lý) |
| 422 | `VALIDATION_ERROR`, `INVALID_CREDENTIALS` | Dữ liệu nhập không hợp lệ / sai email hoặc mật khẩu |

- **Assert theo mã HTTP, field chính và `code`**, không so khớp nguyên văn `message` (câu chữ có thể chỉnh).
- Danh mục trả về có `code` và `name`; assert theo `code`. Danh sách phân trang có `data` và `meta` (`current_page`, `per_page`, `last_page`, `total`).
- **Xác thực**: Laravel Sanctum chế độ SPA (cookie session + CSRF). Đăng nhập `POST /api/v1/auth/login`, đăng xuất `POST /api/v1/auth/logout`, người đang đăng nhập `GET /api/v1/auth/me` (trả kèm danh sách mã quyền). Fixture `apiAs(role)` đã lo toàn bộ cookie và header CSRF, file test không cần quan tâm.

### 4.1 Mã quyền (dùng cho test phân quyền)
| Mã | Lễ tân | Bác sĩ | Quản trị viên |
|---|---|---|---|
| `patient.manage` | Có | | |
| `patient.view` | | Có | Có |
| `appointment.manage` | Có | | |
| `visit.manage` | Có | | |
| `medical_record.manage` | | Có | |
| `pharmacy.dispense` | Có | | |
| `pharmacy.manage` | | | Có |
| `billing.manage` | Có | | |
| `catalog.manage` | | | Có |
| `staff.manage` | | | Có |
| `report.view` | | | Có |
| `notification.view` | Có | Có | Có |

Mỗi module nên có ít nhất một test 403 (vai trò không có quyền gọi API) và dùng `apiGuest()` cho một test 401.

---

## 5. Giao diện dưới góc nhìn kiểm thử

### 5.1 Route (ứng dụng chạy dưới `/app`)
| Màn hình | Route | Phần (người làm màn hình) |
|---|---|---|
| Đăng nhập | `/app/login` | Nền tảng |
| Tìm / thêm bệnh nhân | `/app/patients`, `/app/patients/new` | 3 |
| Lịch sử bệnh nhân | `/app/patients/:patientId/history` | 2 |
| Tổng quan, báo cáo thống kê | `/app/admin/dashboard`, `/app/reports` | 2 |
| Lịch hẹn, check-in | `/app/appointments` | 4 |
| Tạo lượt khám, hàng đợi hôm nay (lễ tân) | `/app/visits/new`, `/app/visits/today` | 2 |
| Hàng đợi khám (bác sĩ) | `/app/doctor/queue` | 2 |
| Chuyên khoa, dịch vụ khám | `/app/admin/specialties`, `/app/admin/services` | 3 |
| Khám bệnh | `/app/visits/:visitId/exam` | 2 |
| In phiếu khám, đơn thuốc | `/app/print/visits/:id`, `/app/print/prescriptions/:id` | 2 |
| Thu phí, hóa đơn; in hóa đơn | `/app/billing/invoices`, `/app/print/invoices/:id` | 2 |
| Cấp phát thuốc | `/app/pharmacy/dispense` | 2 |
| Danh mục thuốc, kho thuốc | `/app/pharmacy/drugs`, `/app/pharmacy/stock` | 4 |
| Nhân viên, nhật ký truy cập | `/app/admin/staff`, `/app/admin/access-logs` | Nền tảng |

### 5.2 `data-testid`
- Định dạng `<module>-<phần tử>[-<hành động>]`, `kebab-case`; dòng bảng gắn mã nghiệp vụ ổn định; mục menu `menu-<đường dẫn>` (ví dụ `menu-admin-staff`).

| Phần tử | Ví dụ |
|---|---|
| Ô nhập | `patient-form-full-name`, `patient-form-dob` |
| Nút gửi | `patient-form-submit`, `visit-form-submit` |
| Dòng bảng | `queue-row-12`, `patient-row-BN000123` |
| Modal | `duplicate-patient-modal`, `lock-record-confirm` |
| Thông báo | `alert-allergy`, `toast-error` |
| Badge trạng thái | `visit-status-badge` |

- Page object ưu tiên role, nhãn và chữ hiển thị (mục 7); `data-testid` chỉ dùng khi không có cách nào khác và chỉ xuất hiện trong page object. Danh sách thật lấy từ code frontend; thiếu thì ghi `[CẦN BỔ SUNG data-testid: <phần tử>]`. Đổi/xóa `data-testid` cũ thì sửa page object tương ứng và ghi trong Pull Request.
- Giao diện hiển thị mã bệnh nhân, không hiển thị `id`; ngày `dd/MM/yyyy`, ngày giờ `dd/MM/yyyy HH:mm`, tiền dạng `150.000 ₫`.

---

## 6. Cấu trúc Playwright (Page Object)

```
e2e/
├── package.json            # Playwright tách riêng, không phụ thuộc mã nguồn backend
├── playwright.config.ts
├── .env.e2e.example        # mẫu biến môi trường; .env.e2e thật không commit
├── playwright/.auth/       # phiên đăng nhập theo vai trò (sinh tự động, không commit)
├── locales/vi.json         # chữ hiển thị trên giao diện mà locator và test cần dùng
├── pages/                  # PAGE OBJECT: mỗi trang hoặc component dùng chung một class
│   ├── BasePage.ts         # goto(), reload(), đọc bảng, đọc thông báo
│   ├── AppHeader.ts  AppMenu.ts
│   └── LoginPage.ts  StaffListPage.ts  AccessLogListPage.ts
├── apis/                   # API OBJECT: mỗi module một class, trả APIResponse
│   ├── AuthApi.ts  StaffApi.ts  AccessLogApi.ts
├── data/accounts.ts        # tài khoản test, đường dẫn file phiên đăng nhập
├── fixtures/               # mỗi file một mục đích
│   ├── locale.fixture.ts   # text: chữ hiển thị theo option `language` (mặc định `vi`)
│   ├── pages.fixture.ts    # mỗi page object một fixture
│   ├── data.fixture.ts     # accounts, newDoctor...
│   ├── api.fixture.ts      # apiAs, apiGuest
│   └── index.ts            # gộp bằng mergeTests; file test chỉ import từ đây
└── tests/                  # TEST CASE: chỉ gọi method và assert
    ├── auth.setup.ts       # đăng nhập từng vai trò một lần, lưu phiên
    ├── api/<module>/       # API test, ví dụ tests/api/admin/staff.spec.ts
    ├── ui/<module>/        # E2E trên giao diện, ví dụ tests/ui/admin/staff-list.spec.ts
    └── flows/              # luồng đầu-cuối nhiều vai trò (bước ghép)
```
Module dùng tên chữ thường `kebab-case`: `patients`, `appointments`, `visits`, `vital-signs`, `medical-records`, `prescriptions`, `pharmacy`, `billing`, `reports`, `notifications`, `admin`, `auth`.

**Các file mẫu để copy cách làm**: page object `pages/StaffListPage.ts`, API object `apis/StaffApi.ts`, API test `tests/api/admin/staff.spec.ts`, UI test `tests/ui/admin/staff-list.spec.ts`. Bộ mẫu hiện có 20 test (TC-AUTH-001..010, TC-ADMIN-001..010).

### 6.1 Biến môi trường (`.env.e2e`)
| Biến | Ý nghĩa |
|---|---|
| `SEED_DEFAULT_PASSWORD` | Mật khẩu chung của tài khoản test do seeder tạo, khớp `.env` ở thư mục gốc |
| `E2E_BASE_URL` | Tùy chọn: địa chỉ ứng dụng khác. Mặc định `http://localhost:5173`, Playwright dùng lại `npm run dev` đang mở hoặc tự bật frontend; backend phải chạy sẵn |
| `PW_CHANNEL` | Tùy chọn: `chrome` để dùng Chrome đã cài trên máy |

### 6.2 Cấu hình (tóm tắt `playwright.config.ts`)
| Project | Chạy file | Ghi chú |
|---|---|---|
| `setup` | `tests/auth.setup.ts` | Đăng nhập 4 vai trò qua giao diện, lưu `playwright/.auth/<vai trò>.json` |
| `api` | `tests/api/**` | Không mở trình duyệt |
| `chromium-desktop` | `tests/ui/**`, `tests/flows/**` | Full HD `1920 × 1080` |
| `mobile-android`, `mobile-ios` | như trên | Device profile của Playwright (Pixel 7, iPhone 15), không đặt lại viewport |

- Các project giao diện khai báo `dependencies: ['setup']`. Ngôn ngữ `vi-VN`, múi giờ `Asia/Ho_Chi_Minh`.
- `testIdAttribute` giữ mặc định `data-testid`, đúng thuộc tính frontend đang dùng.
- Test chạy lần lượt (`workers: 1`) và chờ lâu hơn mặc định, vì `php artisan serve` xử lý từng request một.
- `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`, báo cáo HTML + `test-results/junit.xml`.

| Lệnh (trong `e2e/`) | Chạy |
|---|---|
| `npm test` | API và giao diện trên máy tính (CI chạy lệnh này) |
| `npm run test:api` / `npm run test:ui` | Chỉ API / chỉ giao diện trên máy tính |
| `npm run test:mobile` | Giao diện trên Android và iOS; cài thêm trình duyệt bằng `npx playwright install webkit` |
| `npm run test:smoke` | Các test gắn `@smoke` |
| `npm run report` | Mở báo cáo HTML |

### 6.3 Các lớp và ví dụ

**Page object**: locator là thuộc tính `private readonly`, khởi tạo ở constructor; chữ lấy từ `text`; chỉ công khai method.
```ts
// e2e/pages/StaffListPage.ts
import type { Locator, Page } from '@playwright/test';
import type { NewDoctor } from '../fixtures/data.fixture';
import type { Text } from '../fixtures/locale.fixture';
import { BasePage } from './BasePage';

export class StaffListPage extends BasePage {
  protected override readonly path = 'admin/staff';
  private readonly title: Locator;
  private readonly keyword: Locator;
  private readonly searchButton: Locator;
  private readonly createButton: Locator;
  private readonly form: Locator;

  constructor(page: Page, text: Text) {
    super(page, text);
    this.title = page.getByRole('heading', { name: text.staff.title, exact: true });
    this.keyword = page.getByRole('searchbox', { name: text.staff.keyword });
    this.searchButton = page.getByRole('button', { name: text.staff.search, exact: true });
    this.createButton = page.getByRole('button', { name: text.staff.create });
    this.form = page.getByRole('dialog', { name: text.staff.form.title });
  }

  async isPageDisplayed(): Promise<boolean> {
    return this.title.isVisible();
  }

  async search(keyword: string): Promise<void> {
    await this.keyword.fill(keyword);
    await this.searchButton.click();
  }

  async createDoctor(doctor: NewDoctor): Promise<void> {
    const { form: label } = this.text.staff;
    await this.createButton.click();
    await this.form.getByRole('textbox', { name: label.fullName }).fill(doctor.fullName);
    await this.form.getByRole('textbox', { name: label.email }).fill(doctor.email);
    await this.form.getByRole('combobox', { name: label.role }).selectOption(this.text.roles.doctor);
    await this.form.getByRole('combobox', { name: label.specialty }).selectOption(doctor.specialty);
    await this.form.getByLabel(label.password).fill(doctor.password);
    await this.form.getByRole('button', { name: label.save }).click();
  }
}
```

**Test giao diện**: chỉ gọi method của page object và assert.
```ts
// e2e/tests/ui/admin/staff-list.spec.ts
import { expect, storageStateOf, test } from '../../../fixtures';

test.use({ storageState: storageStateOf('ADMIN') });

test('TC-ADMIN-007: quản trị viên tìm nhân viên theo email', { tag: '@smoke' }, async ({ staffListPage, accounts }) => {
  const { email } = accounts.DOCTOR;
  await staffListPage.goto();

  await staffListPage.search(email);

  await expect.poll(() => staffListPage.getTableRows()).toEqual([expect.stringContaining(email)]);
});

test('TC-ADMIN-009: quản trị viên thêm bác sĩ', async ({ staffListPage, newDoctor }) => {
  await staffListPage.goto();

  await staffListPage.createDoctor(newDoctor);

  expect(await staffListPage.getToastMessage()).toContain(newDoctor.fullName);
  await staffListPage.search(newDoctor.email);
  await expect.poll(() => staffListPage.getTableRows()).toEqual([expect.stringContaining(newDoctor.email)]);
  expect((await staffListPage.getTableRows())[0]).toContain(newDoctor.specialty);
});
```

**API object** (`e2e/apis/<Module>Api.ts`): mỗi endpoint một hàm, nhận context từ `apiAs`/`apiGuest`, trả `APIResponse` để test tự assert mã HTTP.
```ts
// e2e/apis/StaffApi.ts
import type { APIRequestContext, APIResponse } from '@playwright/test';

export type StaffListParams = { keyword?: string; role?: string; page?: number; per_page?: number };
export type CreateStaffBody = { full_name: string; email: string; password: string; role: string; specialty?: string };

export class StaffApi {
  constructor(private readonly ctx: APIRequestContext) {}

  list(params: StaffListParams = {}): Promise<APIResponse> {
    return this.ctx.get('/api/v1/staff', { params });
  }

  create(body: CreateStaffBody): Promise<APIResponse> {
    return this.ctx.post('/api/v1/staff', { data: body });
  }
}
```

**API test**:
```ts
// e2e/tests/api/admin/staff.spec.ts (trích)
test('TC-ADMIN-004: bác sĩ không có quyền xem nhân viên (403)', async ({ apiAs }) => {
  const staffApi = new StaffApi(await apiAs('DOCTOR'));

  const res = await staffApi.list();

  expect(res.status()).toBe(403);
  expect((await res.json()).code).toBe('FORBIDDEN');
});
```

### 6.4 Fixture
| Fixture | Dùng để |
|---|---|
| `loginPage`, `staffListPage`, `accessLogListPage`, `appHeader`, `appMenu` | Page object tạo sẵn. Fixture chỉ khởi tạo, không gọi `goto()` hay thao tác trình duyệt |
| `text` | Chữ hiển thị từ `locales/<ngôn ngữ>.json` |
| `accounts` | Email, mật khẩu của `RECEPTIONIST`, `RECEPTIONIST_2`, `DOCTOR`, `ADMIN` |
| `newDoctor` | Dữ liệu tự tạo, khác nhau ở mỗi test |
| `apiAs(role)` | Context gọi API đã đăng nhập, tự xử lý cookie Sanctum và CSRF, tự đóng khi test xong |
| `apiGuest()` | Context gọi API chưa đăng nhập |

**Đăng nhập không dùng fixture**: test cần đăng nhập đặt `test.use({ storageState: storageStateOf('ADMIN') })`; test cần trạng thái chưa đăng nhập đặt `test.use({ storageState: { cookies: [], origins: [] } })`.

Hai `apiAs` khác vai trò (hoặc `RECEPTIONIST` và `RECEPTIONIST_2`) là hai context độc lập, dùng cho test đồng thời và test phân quyền.

**Thêm page object mới**: tạo `pages/<Tên>Page.ts` kế thừa `BasePage`, thêm chữ cần dùng vào `locales/vi.json`, rồi đăng ký trong `fixtures/pages.fixture.ts` (một dòng ở kiểu `PageFixtures`, một dòng ở `base.extend`). API object không cần đăng ký.

---

## 7. Quy ước viết test Playwright

**Page object**
- Mỗi trang, mỗi component dùng chung (header, menu) là một class trong `pages/`, kế thừa `BasePage`. Locator và method của trang nào nằm trong class của trang đó.
- Locator là `private readonly`, khởi tạo ở constructor. Phần tử chỉ có sau một thao tác (ô nhập trong hộp thoại) được tìm trong method, xuất phát từ một locator đã khai báo.
- Class cung cấp hai loại method: thao tác (`login()`, `search()`, `createDoctor()`) và kiểm tra/lấy dữ liệu (`isPageDisplayed()`, `getTableRows()`, `getToastMessage()`).
- **Không dùng `expect` trong page object và API object**: assert là việc của test case.

**File test**
- Chỉ chứa kịch bản: gọi method và assert kết quả. Tuyệt đối không có `page.locator(...)`, `page.getBy...(...)`, không truy cập locator của page object, không viết đường dẫn `/api/v1/...`.
- Import `test`, `expect` từ `fixtures`, không import thẳng từ `@playwright/test`. Page object lấy qua tham số, không tự `new`.
- Kết quả trên màn hình cần thời gian để hiện ra thì assert bằng `expect.poll`, vì method trả giá trị ngay lúc gọi: `await expect.poll(() => loginPage.isPageDisplayed()).toBe(true)`. Không dùng `waitForTimeout`.
- **Tên test**: `<Mã TC>: <tiêu đề>`, khớp bảng test case.
- **Tag**: `@smoke` (luồng chính, chạy nhanh), `@concurrency` (test đồng thời). Cú pháp `test('...', { tag: '@smoke' }, async (...) => {...})`.
- **Bố cục**: chuẩn bị → thao tác → kiểm tra, cách nhau một dòng trống. Một test kiểm một hành vi; luồng dài đặt trong `tests/flows/` và chia `test.step` theo vai trò.

**Thứ tự ưu tiên khi chọn locator**
1. `getByRole()` kèm `name`
2. `getByLabel()` (ví dụ ô mật khẩu, vì không có role)
3. `getByPlaceholder()`
4. `getByText()`
5. `getByTestId()`: chỉ khi không dùng được các cách trên, kèm comment lý do

- Không dùng CSS selector, XPath, hay locator phụ thuộc cấu trúc DOM hoặc tên class. Buộc phải dùng thì nêu lý do và hỏi trưởng nhóm trước.
- Chữ trong locator (tên nút, tiêu đề, nhãn ô nhập) lấy từ `locales/<ngôn ngữ>.json`, không viết cứng trong page. File JSON chỉ chứa chữ, không chứa cấu trúc locator.

**Dữ liệu**
- **Chỉ đi qua API và giao diện.** Không truy vấn DB trực tiếp, không gọi code PHP. Muốn kiểm tra dữ liệu (tồn kho theo lô, trạng thái) thì đọc qua API.
- Mỗi test tự tạo dữ liệu có hậu tố duy nhất (fixture trong `data.fixture.ts` hoặc qua API object), không phụ thuộc thứ tự chạy hay số dòng có sẵn. Dữ liệu seed dùng cho danh mục, tài khoản test và dữ liệu đọc chéo của người khác. Test báo cáo/dashboard so sánh **mức thay đổi** trước và sau thao tác, không so số tuyệt đối.
- Không `test.only` trong code commit (CI chặn bằng `forbidOnly`).

---

## 8. Test case bắt buộc

| Mã TC (gợi ý) | Người viết | Hành vi | Cách kiểm | Kết quả mong đợi | Tag |
|---|---|---|---|---|---|
| TC-VISIT-0xx | Trưởng nhóm | Hai lễ tân tạo lượt khám cùng lúc | API: `apiAs('RECEPTIONIST')` và `apiAs('RECEPTIONIST_2')` tạo lượt khám cho cùng bác sĩ, cùng ngày bằng `Promise.all` | Cả hai thành công; hai số thứ tự khác nhau | `@concurrency` |
| TC-RECORD-0xx | Trưởng nhóm | Sửa bệnh án đã khóa | API: khóa bệnh án rồi gửi request sửa; UI: mở bệnh án đã khóa | API trả 409 (`code` theo `openapi.yaml`); UI không có nút "Sửa", có "Bổ sung bệnh án"; bổ sung thành công | |
| TC-PHARMACY-0xx | Trưởng nhóm | Cấp phát trừ đúng lô theo hạn dùng (FEFO) | Tạo thuốc có ≥ 2 lô hạn khác nhau; cấp phát số lượng lớn hơn lô hạn gần nhất | Lô hạn gần nhất về 0, phần còn lại trừ ở lô kế tiếp; tổng tồn giảm đúng số lượng | |
| TC-RX-0xx | Trưởng nhóm | Kê thuốc cho bệnh nhân dị ứng | Dùng bệnh nhân dị ứng thuốc X trong dữ liệu mẫu; kê thuốc X | API trả cảnh báo dị ứng; UI hiện `alert-allergy` | |
| TC-PATIENT-0xx | Thành viên A | Thêm hồ sơ trùng | Thêm bệnh nhân trùng CCCD; thêm bệnh nhân trùng họ tên + ngày sinh + số điện thoại | Trả danh sách nghi trùng; UI mở `duplicate-patient-modal` | |

**Nên có thêm**: hàng đợi xếp ưu tiên trước; trùng lượt khám đang mở trong ngày → 409; cấp phát vượt tồn → 409 và tồn không đổi; khóa bệnh án → lượt khám `awaiting_payment`; thanh toán → lượt khám `completed`; vai trò không có quyền → 403; chưa đăng nhập → 401; dữ liệu sai → 422 có `errors`; hàng đợi khám của bác sĩ tự hiện lượt khám lễ tân vừa tạo; luồng đầu-cuối một lượt khám (`tests/flows/visit-lifecycle.spec.ts`, `@smoke`).

---

## 9. Phạm vi không kiểm thử

Để đồ án đơn giản, nhóm **không làm** các loại kiểm thử sau (không viết test case, không viết Playwright, không đưa vào báo cáo):

| Không làm | Ghi chú |
|---|---|
| Kiểm thử bảo mật (SQL injection, XSS, CSRF, dò mật khẩu, lộ thông tin) | Code vẫn theo quy tắc an toàn cơ bản (tham số ràng buộc, React tự escape, Sanctum CSRF), nhưng không có bộ test riêng |
| Giới hạn số lần đăng nhập sai | Hệ thống không có chức năng này |
| Unit test PHP (PHPUnit/Pest) | Playwright là bộ test duy nhất |

Kiểm thử **phân quyền** (401 chưa đăng nhập, 403 không có quyền) vẫn làm, vì đó là kiểm thử chức năng của nghiệp vụ.

---

## 10. Test case thủ công và báo lỗi

- Bảng test case lưu `docs/test-cases/<module>.md` theo **mẫu B** (mẫu thật: `docs/test-cases/auth.md`, `admin.md`). Mã TC là cầu nối: test tự động dùng đúng mã đó trong tên test.
- Mỗi chức năng có trường hợp hợp lệ, không hợp lệ, biên, phân quyền.
- Lỗi tìm được ghi thành **GitHub Issue** theo **mẫu C**, gắn mã TC liên quan.
- Ảnh/kết quả chạy làm minh chứng lưu `docs/evidence/web/` (tên `<chương>-<mô-tả>.png`, ví dụ `5-playwright-report.png`).

---

## 11. CI và hồi quy

- GitHub Actions chạy mỗi Pull Request: cài dự án theo đúng các bước trong README (`docker compose`), `php artisan migrate --seed`, build frontend, rồi chạy Playwright (Chromium) trên bản build. **PR chỉ được merge khi CI xanh.** Báo cáo HTML lưu làm artifact (mở ở tab Actions để xem test lỗi).
- Chạy local trên dữ liệu sạch: `docker compose exec app php artisan migrate:fresh --seed` trước khi chạy toàn bộ.
- **Hồi quy**: khi thêm chức năng mới, chạy lại toàn bộ bộ test cũ, không sửa test. Test cũ phải sửa nghĩa là hợp đồng API hoặc nghiệp vụ đã bị đổi, cần báo trưởng nhóm. Riêng đổi `data-testid` thì chỉ sửa page object, không sửa file test.
- Nhánh `test/...`; commit `test(<module>): <mô tả tiếng Việt>`, ví dụ `test(visits): kiểm tra cấp số thứ tự đồng thời`.

---

## 12. Mẫu tài liệu

### 12.1 Mẫu B: Test case
| Mã TC | Chức năng | Tiêu đề | Loại | Ưu tiên | Tiền điều kiện | Dữ liệu test | Các bước | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-VISIT-001 | F-03 | ... | Chức năng | Cao | ... | ... | 1. ... 2. ... | ... | [CẦN ĐIỀN] | Chưa chạy |

- Mã TC: `TC-<MODULE>-<3 chữ số>`; MODULE: PATIENT, APPOINTMENT, VISIT, VITAL, RECORD, RX, PHARMACY, BILLING, REPORT, NOTIFICATION, ADMIN, AUTH.
- Loại: Chức năng / Giao diện / Hiệu năng / API (test phân quyền 401/403 xếp loại Chức năng hoặc API). Ưu tiên: Cao / Trung bình / Thấp. Trạng thái: Chưa chạy / Đạt / Không đạt / Bị chặn.

### 12.2 Mẫu C: Báo lỗi (GitHub Issue)
```markdown
**Tiêu đề**: [Module] <mô tả ngắn lỗi>
- **Môi trường**: <trình duyệt, nhánh, máy dev (Docker) hay CI>
- **Test case liên quan**: TC-...
- **Các bước tái hiện**: 1. ... 2. ...
- **Kết quả mong đợi**: ...
- **Kết quả thực tế**: ...
- **Mức độ**: Nghiêm trọng / Cao / Trung bình / Thấp
- **Minh chứng**: <ảnh, log, trace Playwright>
```

---

## 13. Thuật ngữ và đặt tên

### 13.1 Thuật ngữ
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
| Sinh hiệu | `vital_signs` | chỉ số sức khỏe |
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
| Tài khoản | `accounts` | user |
| Vai trò / Quyền | `roles` / `permissions` | nhóm quyền |
| Lễ tân / Bác sĩ / Quản trị viên | receptionist / doctor / admin | tiếp tân |
| Page object | lớp `<Tên>Page` trong `e2e/pages/` | |
| API object | lớp `<Module>Api` trong `e2e/apis/` | |

### 13.2 Đặt tên
| Đối tượng | Quy ước | Ví dụ |
|---|---|---|
| File test | `e2e/tests/<api\|ui\|flows>/<module>/<chức-năng>.spec.ts` | `e2e/tests/api/visits/create-visit.spec.ts` |
| Tên test | `<Mã TC>: <tiêu đề>` | `TC-VISIT-001: cấp số thứ tự tăng dần theo bác sĩ` |
| Page object | `e2e/pages/<Tên màn hình>Page.ts`, class `<Tên>Page`, fixture `camelCase` | `VisitQueuePage` → fixture `visitQueuePage` |
| API object | `e2e/apis/<Module>Api.ts`, class `<Module>Api` | `VisitApi`, `PharmacyApi` |
| Biến/hàm TypeScript | `camelCase` | `createPatient()` |
| Tag | `@smoke`, `@concurrency` | |
| Bảng test case | `docs/test-cases/<module>.md` | `docs/test-cases/visits.md` |
| Mã TC | `TC-<MODULE>-<3 chữ số>` | `TC-RX-012` |
| Chức năng | `F-<2 chữ số>` | `F-03` |
| Mã task | `NT-xx`, `P<phần>-xx` (phần 1 trưởng nhóm, 2 designer, 3 thành viên A, 4 thành viên B) | `P3-03` |
| Mã lỗi API | `UPPER_SNAKE_CASE` | `RECORD_LOCKED` |
| Mã quyền | `<đối tượng>.<hành động>` (12 mã, mục 4.1) | `visit.manage` |

---

## 14. Định dạng đầu ra bắt buộc của AI

**Khi viết test case thủ công**
```markdown
## Test case cho <F-xx tên chức năng>
<Bảng mẫu B>

## Cần xác nhận
<`[CẦN XÁC NHẬN VỚI BE: ...]`, `[CẦN BỔ SUNG data-testid: ...]`; "Không có" nếu không có>
```

**Khi viết code Playwright**
```markdown
## Tóm tắt
<Kiểm những TC nào, API hay UI>

## Danh sách file
| File | Thao tác |
|---|---|
| `e2e/pages/<Tên>Page.ts` | Tạo mới / Sửa |
| `e2e/apis/<Module>Api.ts` | Tạo mới / Sửa |
| `e2e/fixtures/pages.fixture.ts` | Sửa (đăng ký page object mới) |
| `e2e/locales/vi.json` | Sửa (thêm chữ hiển thị) |
| `e2e/tests/<api|ui>/<module>/<chức-năng>.spec.ts` | Tạo mới |

## Nội dung file
<Mỗi file một khối code, dòng đầu là comment ghi đường dẫn; viết đầy đủ, không "...". Page object/API object trước, test sau.>

## Cách chạy
<Lệnh trong thư mục e2e/, dữ liệu/tài khoản cần có>

## Cần xác nhận
<endpoint, mã lỗi, data-testid còn thiếu; "Không có" nếu không có>
```

---

## 15. Mẫu câu lệnh

Dán file này vào AI trước, rồi dùng (sửa phần trong `< >`):

- **Viết test case**: "Theo TEST_GUIDE, viết test case mẫu B cho chức năng sau, gồm hợp lệ, không hợp lệ, biên, phân quyền. Mã bắt đầu từ `<TC-XXX-001>`: `<dán mô tả F-xx>`."
- **Viết API test**: "Theo TEST_GUIDE mục 6–8, viết API object `e2e/apis/<Module>Api.ts` và API test cho `<TC-...>` dựa trên đoạn OpenAPI: `<dán>`. Làm giống `StaffApi.ts` và `tests/api/admin/staff.spec.ts`."
- **Viết E2E test**: "Theo TEST_GUIDE, viết page object `e2e/pages/<Tên>Page.ts` cho màn hình `<route>` (code component: `<dán>`), đăng ký trong `fixtures/pages.fixture.ts`, thêm chữ vào `locales/vi.json`, và test UI cho `<TC-...>`. Làm giống `StaffListPage.ts` và `tests/ui/admin/staff-list.spec.ts`."
- **Viết luồng đầu-cuối**: "Theo TEST_GUIDE, viết `tests/flows/visit-lifecycle.spec.ts` cho luồng một lượt khám, chỉ dùng page object có sẵn `<danh sách>`, chia `test.step` theo vai trò, tag `@smoke`."
- **Phân tích test lỗi**: "Test `<tên>` lỗi: `<dán lỗi/trace>`. Code: `<dán>`. Lỗi ở test, page object hay ở ứng dụng? Nếu ở ứng dụng, viết báo lỗi mẫu C."
- **Review test**: "Theo TEST_GUIDE mục 7, review đoạn test sau, chỉ ra chỗ vi phạm quy ước (selector trong file test, assert trong page object...) kèm cách sửa: `<dán code>`."

---

## 16. Việc còn chờ xác nhận

| Nội dung | Mục |
|---|---|
| Cảnh báo dị ứng: chặn hẳn hay cho xác nhận | 3, 8 |
| Cấp phát: có cho chọn lô tay không | 3, 8 |
| Khoảng thời gian polling (hàng đợi, chuông thông báo) | 7 |