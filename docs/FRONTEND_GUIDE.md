# Frontend Guide: Hệ thống Quản lý Bệnh án

> **File tự đủ khi làm phần giao diện** (Figma, HTML/CSS, TypeScript, React + Vite). Chỉ cần dán **một file này** vào AI rồi đặt câu hỏi (mẫu câu lệnh ở mục 16).
> Trích từ `docs/PROJECT_CONTEXT.md`. **Ngày đồng bộ: 2026-12-27.** Nếu có mâu thuẫn, `PROJECT_CONTEXT.md` là bản đúng; yêu cầu mới của trưởng nhóm được ưu tiên hơn cả hai.
> Vị trí trong repo: `docs/FRONTEND_GUIDE.md`. Chỉ trưởng nhóm được sửa.

---

## 0. Hướng dẫn dành cho AI

Khi nhận file này, AI đóng vai **frontend developer của nhóm** và tuân thủ:

1. Trả lời bằng **tiếng Việt có dấu**. Thuật ngữ đúng bảng ở mục 13; tên bảng, cột, hàm, file, component đặt trong `code`.
2. **File này là nguồn sự thật** cho phần frontend. Không tự bịa bảng, field JSON, endpoint, mã quyền, mã trạng thái, màn hình hay luồng nghiệp vụ ngoài những gì có ở đây hoặc người hỏi cung cấp (đoạn `openapi.yaml`, mô tả chức năng `F-xx`).
3. Chỗ chưa có thông tin: ghi `[CẦN ĐIỀN: ...]` hoặc `[CẦN XÁC NHẬN VỚI BE: ...]`. Không dùng dữ liệu giả (mock) trong code: API chưa có thì làm API trước (mục 7.4).
4. Mọi thứ chưa có trong file này (thư viện mới, thư mục mới, quy ước mới) phải ghi rõ **`ĐỀ XUẤT MỚI – cần trưởng nhóm duyệt`**.
5. Chỉ dùng công nghệ ở mục 4. **Không đặt nghiệp vụ ở frontend** (mục 3.3).
6. **Giữ đơn giản**: người đọc có thể mới học Laravel, React hoặc Playwright. Ưu tiên ít file, ít khái niệm, dùng lại component và hook có sẵn.
7. Trả lời theo **định dạng đầu ra ở mục 15**. Định dạng Markdown: tiêu đề `##`/`###`, bảng cho dữ liệu dạng cột, không emoji, không viết in hoa toàn bộ để nhấn mạnh.
8. Người hỏi có thể chưa vững React/TypeScript: viết từng bước, giải thích ngắn phần code khó, nói rõ tương đương với HTML/CSS/JS thuần (giảng viên dạy JS thuần, có thể hỏi khi bảo vệ: component, state, React cập nhật DOM thế nào, React tự escape dữ liệu khi hiển thị). Nói rõ phần nào cần trưởng nhóm kiểm tra.
9. Không yêu cầu và không lặp lại mật khẩu, thông tin đăng nhập thật, dữ liệu cá nhân thật.

---

## 1. Tổng quan dự án

- **Chủ đề**: Hệ thống Quản lý Bệnh án cho **một phòng khám đa khoa** (một cơ sở, nhiều chuyên khoa). Mô phỏng sát thực tế nhưng không phức tạp như hệ thống thật; khi có hai cách, chọn cách đơn giản hơn miễn hợp lý.
- **Frontend dùng cho**: sản phẩm môn Lập trình Web và phần demo của môn Quản lý Thông tin (DB).
- **Về sau**: giai đoạn 2 thêm màn hình theo dõi từ xa, cảnh báo và app bệnh nhân dạng PWA dùng lại component; các màn hình đã có giữ nguyên.
- **Chia việc giai đoạn 1** (chốt 2026-12-02; chi tiết task ở sheet "Kế hoạch chia việc môn Web", cột "Phần"): nhóm 4 người, **chia theo mảng việc**: phần 1 (trưởng nhóm) phụ trách database, SQL nâng cao, backend các luồng nhiều bước và kiểm thử tự động; phần 2 (designer) phụ trách thiết kế và frontend các màn hình nhiều bước; phần 3 và 4 (thành viên A, B) mỗi phần làm trọn màn hình và API của một nhóm chức năng theo khuôn module mẫu. File này dùng khi làm phần giao diện (Figma, frontend). Trưởng nhóm review và merge mọi Pull Request.

| Phần (sheet) | Người | Việc |
|---|---|---|
| 1 | Trưởng nhóm | Nền tảng: đăng nhập, phân quyền, nhân viên, nhật ký truy cập; khung trang, menu; ERD, toàn bộ bảng, dữ liệu danh mục, dữ liệu mẫu; **toàn bộ SP, trigger, function, cursor ứng dụng cần** (NT-09); cài đặt dự án, CI, Playwright. Backend: API cho mọi màn hình của designer (lượt khám, cấp số thứ tự, hàng đợi, gọi bệnh nhân, check-in, sinh hiệu, bệnh án, ICD-10, kê đơn kèm cảnh báo, khóa và bổ sung bệnh án, cấp phát, hóa đơn, thanh toán, tổng quan, báo cáo, lịch sử bệnh nhân, thông báo, dữ liệu trang in). Kiểm thử: Playwright cho luồng nhiều bước, E2E đầu-cuối |
| 2 | Designer | Design system, component dùng chung, Figma toàn bộ màn hình. Frontend màn hình nhiều bước: tạo lượt khám, hàng đợi hôm nay, hàng đợi khám (tự làm mới); khám bệnh nhiều bước, kê đơn có cảnh báo, bệnh án đã khóa và bổ sung; cấp phát thuốc; hóa đơn, thanh toán; tổng quan, báo cáo thống kê, lịch sử bệnh nhân (biểu đồ); 3 trang in; chuông thông báo |
| 3 | Thành viên A | Màn hình + API (khuôn module mẫu `Admin`): tìm, thêm, sửa bệnh nhân (tiền sử, dị ứng, cảnh báo hồ sơ trùng); chuyên khoa; dịch vụ khám, bảng giá. Test case + Playwright theo mẫu |
| 4 | Thành viên B | Màn hình + API (khuôn module mẫu `Admin`): lịch hẹn (đặt, hủy, xem theo ngày, hẹn tái khám); danh mục thuốc; nhập kho theo lô; xem tồn kho; danh sách thông báo, đánh dấu đã đọc. Test case + Playwright theo mẫu |

**Quy tắc làm độc lập** (phần liên quan tới frontend):
- Màn hình của thành viên A và B **chỉ gọi API của chính họ**. Màn hình của designer gọi API của trưởng nhóm; trưởng nhóm làm API (kèm đoạn `openapi.yaml`) trong lúc designer làm Figma, nên khi designer code thì API đã sẵn.
- Cần hiển thị dữ liệu của người khác (ví dụ tên bệnh nhân trên hàng đợi) thì API trả kèm, backend tự đọc bảng của người khác.
- Bảng và dữ liệu mẫu đã có từ nền tảng, nên không cần dữ liệu giả.
- Không sửa file của người khác; cần sửa component dùng chung trong `components/ui/` thì báo designer và trưởng nhóm.

---

## 2. Nghiệp vụ giai đoạn 1

Ký hiệu **[+]** là chức năng nhóm bổ sung thêm so với user flow gốc.

**Đăng nhập → kiểm tra quyền → chuyển đến màn hình đầu tiên được phép.** Giai đoạn 1 có 3 vai trò: **Lễ tân, Bác sĩ, Quản trị viên**. Lễ tân kiêm thu ngân, cấp thuốc; Quản trị viên nhập kho.

**Lễ tân**
- Tìm bệnh nhân, Thêm bệnh nhân (kèm **tiền sử bệnh, dị ứng thuốc** [+]).
- **Phát hiện trùng hồ sơ** [+]: trùng CCCD, hoặc trùng họ tên + ngày sinh + số điện thoại → hiển thị hồ sơ nghi trùng, hỏi lại trước khi tạo mới.
- **Mã bệnh nhân** [+] dạng `BN000123`, dùng để tra cứu và in trên phiếu (tách khỏi `id` trong DB).
- **Lịch hẹn** [+]: đặt trước; bệnh nhân đến thì **check-in** để tạo lượt khám.
- Tạo lượt khám: chọn **chuyên khoa → bác sĩ** [+] → đánh dấu **đối tượng ưu tiên** [+] nếu có (người cao tuổi, trẻ nhỏ, phụ nữ có thai, người khuyết tật) → **cấp số thứ tự**. Hàng đợi tính theo từng bác sĩ trong ngày; ưu tiên trước, sau đó theo số thứ tự.
- Hàng đợi hôm nay.
- **Thu phí** [+]: hóa đơn gồm phí dịch vụ khám và tiền thuốc; chưa thanh toán / đã thanh toán; tiền mặt / chuyển khoản.
- Trả đơn, **cấp phát thuốc** [+] (trừ tồn kho), hẹn tái khám.
- **In phiếu khám, đơn thuốc, hóa đơn** [+].

**Bác sĩ**
- **Hàng đợi khám** [+]: bệnh nhân đang khám và danh sách chờ theo đúng thứ tự, tự làm mới vài giây một lần.
- Lịch sử bệnh nhân (kèm **biểu đồ sinh hiệu qua các lần khám** [+]).
- Luồng khám: Hàng đợi → Gọi bệnh nhân → **Đo sinh hiệu** [+] (mạch, huyết áp, nhiệt độ, SpO2, cân nặng, chiều cao) → Ghi bệnh án → Chọn chẩn đoán ICD-10 → Kê đơn thuốc (**cảnh báo dị ứng**, **cảnh báo không đủ tồn kho** [+]) → Hoàn tất, khóa bệnh án.
- **Bổ sung bệnh án** [+] sau khi khóa: không sửa bản gốc; mỗi lần bổ sung là một bản ghi mới có người và thời gian.

**Quản trị viên**
- Tổng quan (dashboard: lượt khám, doanh thu, thuốc sắp hết hàng/sắp hết hạn [+]).
- Danh mục thuốc, **kho thuốc theo lô** [+] (số lô, hạn dùng, số lượng), nhập kho.
- **Chuyên khoa, dịch vụ khám và bảng giá** [+].
- Nhân viên và quyền, Nhật ký truy cập.
- **Báo cáo thống kê** [+].

**Chung**
- **Trung tâm thông báo** [+] (chuông): thuốc sắp hết hàng, lô sắp hết hạn, lịch hẹn ngày mai, hồ sơ nghi trùng. Giai đoạn 2 đẩy cảnh báo chỉ số vào cùng chỗ.

**Luồng đầu-cuối của một lượt khám**
```
Lễ tân: Tìm bệnh nhân → (Thêm bệnh nhân) / (Check-in lịch hẹn) → Tạo lượt khám (chuyên khoa, bác sĩ) → Cấp số thứ tự
  → Bác sĩ: Hàng đợi → Gọi bệnh nhân → Đo sinh hiệu → Ghi bệnh án → ICD-10 → Kê đơn → Khóa bệnh án
  → Lễ tân: Thu phí → Cấp phát thuốc (trừ kho) → In đơn → Hẹn tái khám
```

**Trạng thái lượt khám** (bảng danh mục `visit_statuses`)

| Tên hiển thị (`name`) | Mã (`code`) |
|---|---|
| Chờ khám | `waiting` |
| Đang khám | `in_progress` |
| Chờ thanh toán | `awaiting_payment` |
| Hoàn tất | `completed` |
| Hủy | `cancelled` |

**Giai đoạn 2 (không làm bây giờ, nhưng thiết kế phải sẵn sàng)**: thêm vai trò Người trực và Bệnh nhân (app dạng PWA viết bằng React, dùng chung `components/ui/` và `src/api/`); màn hình trực cảnh báo, theo dõi chỉ số từ xa, hỏi đáp hồ sơ; trong luồng khám thêm bước "Xem chỉ số từ xa" giữa "Gọi bệnh nhân" và "Ghi bệnh án".

---

## 3. Kiến trúc liên quan đến frontend

### 3.1 Nguyên tắc "chỉ thêm, không sửa"
Giai đoạn sau chỉ **thêm** chức năng, không sửa nghiệp vụ, hợp đồng API và frontend đã có. Hệ quả cho frontend:
- React là ứng dụng độc lập, chỉ giao tiếp qua **API JSON** tiền tố `/api/v1/...`. Không dùng Inertia, Next.js, Blade.
- Giai đoạn 2 thêm thư mục `features/alerts`, `features/devices`... và một dòng khai báo trong `routes/routeTable.ts`; không sửa module cũ.
- Vai trò, trạng thái, loại sinh hiệu... là **bảng danh mục**, sẽ tăng thêm giá trị: frontend không viết cứng danh sách (mục 9.1).

### 3.2 Cách chạy
- Phát triển: `npm run dev` (Vite) chạy trên máy, song song với backend chạy bằng Docker (`docker compose up -d`, cổng 8000). Proxy của Vite chuyển `/api` và `/sanctum` sang Laravel để cùng origin, cookie đăng nhập hoạt động.
- Demo/nộp bài: `npm run build`, kết quả vào `public/app/` của Laravel, truy cập qua `/app`. Vite đặt `base: '/app/'`, React Router đặt `basename="/app"`.
- Đăng nhập bằng **Laravel Sanctum** chế độ SPA (cookie session + CSRF), do `src/api/client.ts` lo.
- Tài liệu API nằm trong `docs/api/`: `openapi.yaml` là mục lục, nội dung ở `<module>.yaml`, mã lỗi ở `errors.yaml`; kiểu TypeScript khớp các file này. Các mục dưới đây gọi chung là `openapi.yaml`.

### 3.3 Frontend không giữ nghiệp vụ
Mỗi quy tắc nghiệp vụ chỉ nằm ở một nơi (DB hoặc backend). Frontend **chỉ hiển thị và gửi dữ liệu**:

| Quy tắc | Nơi giữ | Frontend làm gì |
|---|---|---|
| Thứ tự hàng đợi (ưu tiên trước, rồi số thứ tự) | DB | Hiển thị đúng thứ tự API trả về, không tự sắp xếp |
| Cấp số thứ tự không trùng | DB | Gặp lỗi 409 thì báo và tải lại, không tự cộng số |
| Phát hiện hồ sơ nghi trùng | Backend | Hiển thị danh sách nghi trùng backend trả về |
| Cảnh báo dị ứng, thiếu tồn kho khi kê đơn | Backend | Hiển thị cảnh báo backend trả về |
| Không sửa bệnh án đã khóa | DB | Không hiện nút sửa; gặp 409 thì báo và tải lại |
| Cấp phát thuốc theo lô hạn gần nhất (FEFO) | DB | Hiển thị lô đã trừ |
| Tổng tiền hóa đơn | DB | Chỉ hiển thị |
| Lượt khám "Hoàn tất" khi đã thanh toán | DB | Tải lại trạng thái sau khi thanh toán |
| Kiểm tra quyền | Backend | Ẩn nút/route cho tiện dùng; backend vẫn chặn |
| Kiểm tra dữ liệu nhập | Backend | Kiểm tra sớm (bắt buộc, định dạng) để báo nhanh; backend kiểm tra lại |

### 3.4 Quyền theo mã, không theo tên vai trò
Code kiểm tra **mã quyền** (ví dụ `visit.manage`), không kiểm tra "vai trò là Lễ tân". Thêm vai trò mới ở giai đoạn 2 chỉ là thêm dữ liệu. `GET /api/v1/auth/me` trả danh sách mã quyền của người đăng nhập. **12 mã quyền giai đoạn 1** (đã chốt):

| Mã | Dùng cho màn hình | Lễ tân | Bác sĩ | Quản trị viên |
|---|---|---|---|---|
| `patient.manage` | Tìm, thêm, sửa bệnh nhân | Có | | |
| `patient.view` | Xem hồ sơ, lịch sử khám | | Có | Có |
| `appointment.manage` | Lịch hẹn, check-in, hẹn tái khám | Có | | |
| `visit.manage` | Tạo lượt khám, hàng đợi hôm nay | Có | | |
| `medical_record.manage` | Hàng đợi khám, khám bệnh, in phiếu khám | | Có | |
| `pharmacy.dispense` | Cấp phát thuốc | Có | | |
| `pharmacy.manage` | Danh mục thuốc, kho thuốc | | | Có |
| `billing.manage` | Thu phí, in hóa đơn | Có | | |
| `catalog.manage` | Chuyên khoa, dịch vụ khám | | | Có |
| `staff.manage` | Nhân viên và quyền, nhật ký truy cập | | | Có |
| `report.view` | Tổng quan, báo cáo thống kê | | | Có |
| `notification.view` | Chuông thông báo | Có | Có | Có |

### 3.5 Thời gian
Backend lưu theo **giờ Việt Nam (`+07:00`)**. Frontend **không tự cộng/trừ múi giờ**; định dạng ở `utils/format.ts`.

---

## 4. Công nghệ

| Hạng mục | Dùng | Không dùng |
|---|---|---|
| Thiết kế | Figma (Design, Dev Mode, Variables), FigJam cho user flow | |
| Ngôn ngữ | TypeScript `strict: true` | JavaScript thuần trong `src/`, `any` |
| Framework | React 19 (function component + hook), Vite | Class component, Next.js, Inertia, Blade |
| Điều hướng | React Router 7 | |
| State | `useState`, `useReducer`, Context (đăng nhập, quyền) | Redux, Zustand, MobX |
| Gọi API | Hàm trong `src/api/` (qua `client.ts`), tải dữ liệu bằng `useApiData` | `fetch`/`axios` trực tiếp trong component, dữ liệu giả (mock) |
| CSS | CSS thuần + CSS variables, mỗi component một file `.css` | Tailwind, Bootstrap, MUI, Ant Design, styled-components |
| Biểu đồ | Recharts | Tự vẽ canvas, thư viện biểu đồ khác |
| Chất lượng | `npm run lint` (ESLint), `npm run build` (có kiểm tra kiểu) chạy trên máy trước khi mở PR | |

---

## 5. Quy ước Figma

### 5.1 Cấu trúc file
| Page | Nội dung |
|---|---|
| `00 Cover` | Tên dự án, phiên bản, ngày cập nhật, link FigJam user flow |
| `01 Design Tokens` | Màu, chữ, khoảng cách, bo góc, bóng (Figma Variables) |
| `02 Components` | Component dùng chung, đủ variant và trạng thái |
| `10 Lễ tân`, `11 Bác sĩ`, `12 Quản trị viên`, `13 Chung` | Màn hình theo vai trò (chung: đăng nhập, thông báo, trang in) |
| `20 Prototype` | Luồng bấm thử cho demo và báo cáo |
| `99 Archive` | Bản cũ, không xóa |

### 5.2 Đặt tên
- **Frame màn hình**: `<F-xx> <Tên màn hình> / <Trạng thái>`, ví dụ `F-03 Tạo lượt khám / Lỗi trùng số`. Mã `F-xx` khớp `docs/features/`.
- **Component**: tiếng Anh `PascalCase`, **trùng tên component React**: `Button`, `Input`, `Select`, `Table`, `Modal`, `Badge`, `Alert`, `Toast`, `Card`, `Tabs`, `Pagination`, `EmptyState`, `Spinner`.
- **Variant property**: tiếng Anh `camelCase`, **trùng tên prop**, giá trị viết thường: `variant=primary|secondary|danger|ghost`, `size=sm|md|lg`, `disabled=true|false`.
- **Variables**: `nhóm/tên` → CSS variable đổi `/` thành `-`: `color/primary` → `--color-primary`, `space/4` → `--space-4`.

### 5.3 Kích thước
| Loại | Frame | Ghi chú |
|---|---|---|
| Máy tính (chính) | 1440 × 900 | Phòng khám dùng máy tính |
| Máy tính bảng | 1024 × 768 | Vẫn phải dùng được |
| Trang in | A4 dọc | `[CẦN XÁC NHẬN: A4 hay A5 cho đơn thuốc]` |

- Khoảng cách bội số 4px; dùng **Auto Layout** để chuyển sang Flexbox/Grid.
- Font hỗ trợ tiếng Việt đầy đủ (ví dụ Inter, Be Vietnam Pro); thử với "Nguyễn Thị Hồng Nhung".

### 5.4 Đủ trạng thái
Mỗi màn hình vẽ: mặc định, đang tải, rỗng, lỗi, và các trạng thái nghiệp vụ (bệnh án đã khóa, cảnh báo dị ứng, hồ sơ nghi trùng, lỗi trùng số thứ tự...).

### 5.5 Bàn giao Figma → code
1. Designer đánh dấu frame "Ready for dev" trong Dev Mode.
2. Frontend lấy giá trị từ Variables, không lấy mã màu/cỡ chữ lẻ.
3. Giá trị chưa có token: hỏi designer thêm token, không tự đặt.
4. Icon xuất SVG vào `src/assets/icons/icon-<tên>.svg`.

---

## 6. HTML và CSS

### 6.1 HTML (JSX)
- Thẻ đúng ngữ nghĩa: `button` cho hành động, `Link`/`a` cho điều hướng, `table` cho dữ liệu dạng bảng, `form` + `label` cho biểu mẫu, `header`/`nav`/`main`.
- Mọi ô nhập có `label` gắn `htmlFor`; nút chỉ có icon có `aria-label`.
- Dùng được bằng bàn phím: Tab đúng thứ tự, Enter gửi form, Esc đóng modal.

### 6.2 Design tokens (`src/styles/tokens.css`)
File đã có giá trị tạm; designer (task NT-01) thay bằng giá trị từ Figma Variables.
```css
:root {
  /* Màu */
  --color-primary: ...;   --color-text: ...;      --color-text-muted: ...;
  --color-bg: ...;        --color-surface: ...;   --color-border: ...;
  --color-success: ...;   --color-warning: ...;   --color-danger: ...;   --color-info: ...;
  /* Chữ */
  --font-family: ...;
  --font-size-sm: ...; --font-size-md: ...; --font-size-lg: ...; --font-size-xl: ...;
  /* Khoảng cách: bội số 4px */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-6: 24px; --space-8: 32px;
  /* Bo góc, bóng */
  --radius-sm: ...; --radius-md: ...;
  --shadow-sm: ...;
}
```
Màn hình và component **chỉ dùng `var(--...)`**; không viết mã màu hay cỡ chữ trực tiếp.

### 6.3 Viết CSS
- Mỗi component một file CSS cùng tên, cạnh file `.tsx`: `Button.tsx` + `Button.css`.
- Class `kebab-case`, **bắt đầu bằng tên component**: `.queue-card`, `.queue-card-header`, `.button-primary`. Trạng thái dùng `is-`: `.is-active`, `.is-disabled`.
- Bố cục bằng Flexbox/Grid, đơn vị `rem`/`%`; tránh chiều rộng cố định và `position: absolute` cho bố cục chính (component sẽ dùng lại cho PWA).
- Không `!important`, không style theo `id`, không style inline trừ giá trị động.
- CSS in ấn trong `src/styles/print.css` (`@media print`): ẩn menu và nút, chữ đen nền trắng, ngắt trang hợp lý.

---

## 7. TypeScript và gọi API

### 7.1 Quy tắc TypeScript
- `strict: true`; không `any`, dữ liệu chưa rõ kiểu dùng `unknown` rồi kiểm tra.
- Kiểu API trong `src/types/<module>.ts`, tên **khớp schema trong `openapi.yaml`** (`Patient`, `Visit`, `CreateVisitRequest`). Field giữ nguyên `snake_case` như JSON, không đổi sang `camelCase`.
- Props khai báo `type <Tên>Props = { ... }`.
- Dùng named export, không `export default` (ESLint chặn).

### 7.2 Hợp đồng `src/api/client.ts`
Thuộc nền tảng chung (đã làm, cả nhóm dùng); muốn sửa phải qua review của trưởng nhóm. Đây là **nơi duy nhất gọi `fetch`** (ESLint chặn `fetch` ở file khác).
```ts
apiGet<T>(path: string, params?: Record<string, string | number | boolean | undefined>, signal?: AbortSignal): Promise<T>
apiPost<T>(path: string, body?: unknown): Promise<T>
apiPut<T>(path: string, body?: unknown): Promise<T>
apiPatch<T>(path: string, body?: unknown): Promise<T>
apiDelete<T>(path: string): Promise<T>

class ApiError extends Error {
  status: number;                          // mã HTTP
  code: string;                            // mã lỗi nghiệp vụ, ví dụ RECORD_LOCKED
  fieldErrors?: Record<string, string[]>;  // lỗi theo ô nhập (422)
}
```
`client.ts` tự lo base URL, cookie Sanctum + CSRF (gặp 419 tự lấy lại token một lần), chuyển lỗi về `ApiError`, chuyển về trang đăng nhập khi gặp 401.

Response lỗi của backend luôn có `message` (câu tiếng Việt hiển thị được), `code` (mã lỗi `UPPER_SNAKE_CASE`), và với 422 có `errors` theo từng field. Danh mục trả về luôn có `code` và `name`. Danh sách có phân trang trả dạng `Paginated<T>` (`data`, `meta.current_page`, `meta.last_page`, `meta.total`).

### 7.3 File API theo module
Mẫu thật trong repo: `src/api/admin.ts`.
```ts
// src/api/visits.ts
import { apiGet, apiPost } from './client';
import type { Visit, CreateVisitRequest } from '../types/visits';

export function getTodayQueue(doctorId: number, signal?: AbortSignal) {
  return apiGet<Visit[]>('/api/v1/visits/queue', { doctor_id: doctorId }, signal);
}

export function createVisit(body: CreateVisitRequest) {
  return apiPost<Visit>('/api/v1/visits', body);
}
```
Đường dẫn ở ví dụ chỉ minh họa định dạng; đường dẫn thật lấy từ `openapi.yaml`. Endpoint là danh từ số nhiều, `kebab-case` (`/api/v1/drug-batches`).

### 7.4 Thứ tự làm: API trước, màn hình sau
- Toàn bộ bảng và dữ liệu mẫu có sẵn từ nền tảng (sau `docker compose exec app php artisan migrate --seed`). Thành viên A và B **làm API của mình trước** (viết luôn đoạn `openapi.yaml`), rồi làm màn hình gọi API thật. Designer code màn hình khi trưởng nhóm đã xong API tương ứng.
- Không viết dữ liệu giả (mock) trong `src/`. Trong lúc API đang làm dở, có thể dựng khung màn hình với trạng thái rỗng (`EmptyState`) rồi nối API sau.

### 7.5 Mẫu tải dữ liệu: `useApiData`
Mọi màn hình tải dữ liệu xử lý đủ **đang tải, lỗi, rỗng, có dữ liệu**. Dùng hook có sẵn `hooks/useApiData.ts`: truyền một `key` (đổi key, ví dụ đổi trang hoặc từ khóa, thì tự tải lại và hủy request cũ) và hàm gọi API. Mẫu thật: `features/admin/AccessLogListPage.tsx`.
```tsx
import { useState } from 'react';
import { searchPatients } from '../../api/patients';
import { Alert, EmptyState, Spinner } from '../../components/ui';
import { useApiData } from '../../hooks/useApiData';

export function PatientListPage() {
  const [keyword, setKeyword] = useState('');
  const { loading, data, error, reload } = useApiData(
    `patients:${keyword}`,
    (signal) => searchPatients({ keyword }, signal),
    'Không tải được danh sách bệnh nhân.',
  );

  if (loading) return <Spinner />;
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!data || data.data.length === 0) return <EmptyState title="Chưa có bệnh nhân" />;
  return <PatientTable patients={data.data} onChanged={reload} />;
}
```
Tương đương JS thuần: gọi `fetch` khi trang mở, hiện chữ "Đang tải", nhận kết quả thì vẽ lại bảng; `AbortController` hủy request cũ khi người dùng gõ từ khóa mới. Với thao tác gửi (POST/PUT), gọi hàm API trong `onSubmit`, bắt `ApiError` để hiển thị lỗi, xong thì gọi `reload()`.

### 7.6 Xử lý lỗi
| Mã HTTP | Ý nghĩa | Hiển thị |
|---|---|---|
| 401 | Chưa đăng nhập / hết phiên | `client.ts` tự chuyển về trang đăng nhập |
| 403 | Không có quyền / tài khoản bị khóa | "Bạn không có quyền thực hiện thao tác này" hoặc `message` của backend |
| 404 | Không tìm thấy | "Không tìm thấy ..." |
| 409 | Xung đột nghiệp vụ (trùng số thứ tự, bệnh án đã khóa, thiếu tồn kho...) | `Alert` với `message` của backend; tải lại dữ liệu nếu cần |
| 422 | Dữ liệu nhập không hợp lệ (kể cả sai email/mật khẩu) | `fieldErrors` hiển thị ngay dưới từng ô nhập (`Input` có prop `error`) |
| 500 | Lỗi hệ thống | "Có lỗi xảy ra, vui lòng thử lại" (không hiện chi tiết kỹ thuật) |

---

## 8. React: cấu trúc và quy ước

### 8.1 Cấu trúc thư mục
```
frontend/
├── src/
│   ├── api/                # client.ts, <module>.ts (auth.ts, admin.ts là mẫu)
│   ├── assets/icons/       # icon-<tên>.svg
│   ├── components/ui/      # Button, Input, Table, Badge, Alert, Spinner, EmptyState, Pagination (+ .css), index.ts
│   ├── features/<module>/  # màn hình theo module (auth, admin là mẫu)
│   ├── hooks/              # useAuth, usePermission, useApiData (tải dữ liệu), usePolling (tự làm mới)
│   ├── layouts/            # AppLayout (menu theo quyền, chuông), PrintLayout
│   ├── routes/             # routeTable.ts (khai báo route + menu), AppRoutes.tsx, RequirePermission
│   ├── styles/             # tokens.css, base.css, print.css
│   ├── types/              # <module>.ts khớp openapi.yaml
│   └── utils/              # format.ts (ngày, giờ, tiền)
└── vite.config.ts
```
Module trong `features/` (chữ thường, `kebab-case`): `patients`, `appointments`, `visits`, `vital-signs`, `medical-records`, `prescriptions`, `pharmacy`, `billing`, `reports`, `notifications`, `admin`, `auth`.

### 8.2 Quy tắc component
- Component trong `components/ui/` **không gọi API, không biết nghiệp vụ**; chỉ nhận props, gọi callback (`onClick`, `onChange`, `onSubmit`), nhận prop `testId`. Cần component mới (`Select`, `Modal`, `Tabs`, `Toast`...) thì thêm vào `components/ui/` theo Figma và báo trưởng nhóm.
- Màn hình trong `features/` lấy dữ liệu qua `src/api/`, lắp ráp từ `components/ui/`.
- Component dài quá khoảng 200 dòng thì tách nhỏ.
- `map` render danh sách dùng `key` là mã ổn định (`id`), không dùng chỉ số mảng.
- Không lặp logic: định dạng dùng `utils/format.ts`, tải dữ liệu dùng `useApiData`, cập nhật định kỳ dùng `usePolling`, kiểm tra quyền dùng `usePermission`.

### 8.3 Route và phân quyền
Route và menu khai báo **một chỗ** ở `routes/routeTable.ts`, chặn theo **mã quyền** (có một trong các quyền là vào được). Thêm màn hình mới: thêm (hoặc sửa) một dòng ở đây và gắn component trong `AppRoutes.tsx`; màn hình chưa làm hiện trang "Đang phát triển".
```ts
{ path: 'visits/new', label: 'Tạo lượt khám', permission: 'visit.manage', part: 2, group: 'Tiếp nhận' },
{ path: 'print/prescriptions/:id', label: 'In đơn thuốc', permission: ['medical_record.manage', 'pharmacy.dispense'], part: 2, layout: 'print' },
```
Dòng không có `group` thì không hiện trên menu (trang chi tiết, trang in). `part` là phần phụ trách màn hình (cột "Phần" trong sheet chia việc). Ẩn nút theo quyền trong màn hình dùng `usePermission('<mã>')`.

### 8.4 Danh sách màn hình và route giai đoạn 1 (tương đối với `/app`)
| Vai trò | Màn hình | Phần (người làm) | Quyền | Route |
|---|---|---|---|---|
| Chung | Đăng nhập | Nền tảng | | `/login` |
| Chung | Trung tâm thông báo (chuông) | 2 | `notification.view` | trong `AppLayout` |
| Lễ tân | Tìm bệnh nhân, Thêm bệnh nhân | 3 | `patient.manage` (tìm: thêm `patient.view`) | `/patients`, `/patients/new` |
| Lễ tân | Lịch hẹn, check-in | 4 | `appointment.manage` | `/appointments` |
| Lễ tân | Tạo lượt khám, Hàng đợi hôm nay | 2 | `visit.manage` | `/visits/new`, `/visits/today` |
| Lễ tân | Thu phí, hóa đơn | 2 | `billing.manage` | `/billing/invoices` |
| Lễ tân | Cấp phát thuốc | 2 | `pharmacy.dispense` | `/pharmacy/dispense` |
| Bác sĩ | Hàng đợi khám | 2 | `medical_record.manage` | `/doctor/queue` |
| Bác sĩ | Khám bệnh (sinh hiệu → bệnh án → ICD-10 → kê đơn → khóa) | 2 | `medical_record.manage` | `/visits/:visitId/exam` |
| Bác sĩ | Lịch sử bệnh nhân | 2 | `patient.view`, `patient.manage` | `/patients/:patientId/history` |
| Quản trị viên | Tổng quan | 2 | `report.view` | `/admin/dashboard` |
| Quản trị viên | Danh mục thuốc, kho thuốc | 4 | `pharmacy.manage` | `/pharmacy/drugs`, `/pharmacy/stock` |
| Quản trị viên | Chuyên khoa, dịch vụ khám | 3 | `catalog.manage` | `/admin/specialties`, `/admin/services` |
| Quản trị viên | Nhân viên và quyền, nhật ký truy cập | Nền tảng | `staff.manage` | `/admin/staff`, `/admin/access-logs` |
| Quản trị viên | Báo cáo thống kê | 2 | `report.view` | `/reports` |
| In ấn | Phiếu khám, đơn thuốc | 2 | `medical_record.manage` (đơn thuốc: thêm `pharmacy.dispense`) | `/print/visits/:id`, `/print/prescriptions/:id` |
| In ấn | Hóa đơn | 2 | `billing.manage` | `/print/invoices/:id` |

### 8.5 Định dạng hiển thị
| Dữ liệu | Định dạng | Ví dụ |
|---|---|---|
| Ngày | `dd/MM/yyyy` | 20/11/2026 |
| Ngày giờ | `dd/MM/yyyy HH:mm` (24 giờ) | 20/11/2026 14:05 |
| Tiền | `Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })` | 150.000 ₫ |
| Bệnh nhân | `patient_code`, **không bao giờ hiển thị `id`** | BN000123 |

### 8.6 Câu chữ giao diện
- Tiếng Việt có dấu, đúng thuật ngữ mục 13. Vai trò hiển thị: Lễ tân, Bác sĩ, Quản trị viên.
- Nút bắt đầu bằng động từ, viết hoa chữ đầu: "Tạo lượt khám", "Gọi bệnh nhân", "Khóa bệnh án", "Bổ sung bệnh án".
- Thao tác không hoàn tác được có hộp xác nhận nói rõ hậu quả, ví dụ: "Sau khi khóa, bệnh án không sửa được, chỉ có thể bổ sung. Tiếp tục?"
- Thông báo lỗi nói người dùng cần làm gì, không hiện lỗi kỹ thuật.

---

## 9. Giao diện thể hiện nghiệp vụ

### 9.1 Danh mục động
Danh sách lựa chọn (dropdown, tab lọc) **lấy từ API**. Nhãn lấy từ `name`; màu/biểu tượng ánh xạ theo `code` trong **một bảng duy nhất**, luôn có giá trị mặc định:
```ts
const VISIT_STATUS_VARIANT: Record<string, BadgeVariant> = {
  waiting: 'info',
  in_progress: 'primary',
  awaiting_payment: 'warning',
  completed: 'success',
  cancelled: 'neutral',
};
export const visitStatusVariant = (code: string): BadgeVariant =>
  VISIT_STATUS_VARIANT[code] ?? 'neutral';
```
Không viết điều kiện theo `name` (tên tiếng Việt) hay `id` của danh mục.

### 9.2 Bệnh nhân
- Tra cứu và hiển thị bằng mã bệnh nhân.
- **Hồ sơ nghi trùng**: backend trả danh sách nghi trùng khi thêm bệnh nhân → mở modal liệt kê hồ sơ, hai lựa chọn "Dùng hồ sơ này" / "Vẫn tạo mới". Frontend không tự so trùng.
- Tiền sử bệnh và dị ứng thuốc hiển thị nổi bật ở đầu màn hình khám.

### 9.3 Hàng đợi
- Hiển thị đúng thứ tự API trả về; đối tượng ưu tiên có `Badge` riêng.
- Hàng đợi khám (bác sĩ), hàng đợi hôm nay (lễ tân), chuông thông báo cập nhật bằng `usePolling` (khoảng thời gian `[CẦN XÁC NHẬN VỚI BE]`, gợi ý 5 giây cho hàng đợi khám).
- Tạo lượt khám gặp 409 (hai lễ tân thao tác cùng lúc): báo và tải lại.

### 9.4 Hàng đợi khám của bác sĩ
- Phần trên hiển thị nổi bật bệnh nhân **đang khám** (số thứ tự, mã bệnh nhân, họ tên); bên dưới là danh sách chờ theo đúng thứ tự API trả về, đối tượng ưu tiên có `Badge`.
- Nút "Gọi bệnh nhân" gọi người kế tiếp; người được gọi do backend quyết định, frontend không tự chọn.
- Tự làm mới bằng `usePolling` để thấy ngay lượt khám lễ tân vừa tạo. Mất kết nối: giữ dữ liệu cũ, hiện dấu hiệu nhỏ "đang kết nối lại".
- Giai đoạn 2 màn hình trực cảnh báo dùng lại cách cập nhật này.

### 9.5 Khám bệnh và bệnh án
- Các bước theo luồng ở mục 2, thể hiện bằng `Tabs` hoặc thanh bước.
- **Sinh hiệu**: ô nhập sinh ra từ danh mục loại sinh hiệu API trả về, không viết cứng từng ô.
- **Biểu đồ sinh hiệu** (Recharts): chú thích theo **nguồn đo**. Giai đoạn 1 chỉ có "tại phòng khám"; giai đoạn 2 thêm "thiết bị từ xa", "bệnh nhân tự nhập" trên cùng biểu đồ.
- **ICD-10**: ô tìm theo mã hoặc tên bệnh, chọn được nhiều chẩn đoán.
- **Bệnh án đã khóa**: chỉ xem, **không có nút "Sửa"**; có nút "Bổ sung bệnh án" và danh sách các lần bổ sung (người, thời gian, nội dung).

### 9.6 Kê đơn thuốc
- Cảnh báo dị ứng và không đủ tồn kho do backend trả về, hiển thị `Alert` nổi bật ngay tại dòng thuốc.
- Có cảnh báo dị ứng thì bác sĩ phải nhập lý do mới kê tiếp được, lưu ở `prescription_items.allergy_override_reason`. Thiếu tồn kho chỉ cảnh báo, không chặn.

### 9.7 Kho thuốc, cấp phát
- Kho hiển thị theo lô (số lô, hạn dùng, số lượng còn); đánh dấu lô sắp hết hạn, thuốc dưới mức tồn tối thiểu.
- Cấp phát: backend chọn lô theo FEFO; frontend hiển thị lô đã trừ. Không chọn lô bằng tay.

### 9.8 Thu phí, hóa đơn
- Tổng tiền do backend tính. Trạng thái Chưa thanh toán / Đã thanh toán; phương thức lấy từ danh mục.
- Thanh toán xong, lượt khám tự chuyển "Hoàn tất": tải lại trạng thái, không tự đổi.

### 9.9 Trung tâm thông báo
- Hiển thị chung mọi loại: tiêu đề, nội dung, thời gian, đã đọc/chưa đọc, số chưa đọc trên chuông.
- Bấm thông báo mở đúng đối tượng theo `entity_type` + `entity_id` qua một bảng ánh xạ route; loại chưa biết vẫn hiển thị được.

### 9.10 Trang in
- Route `/print/...`, dùng `PrintLayout` và `print.css`; hiển thị mã bệnh nhân, không hiển thị `id`.

---

## 10. Kiểm thử và an toàn dữ liệu

### 10.1 `data-testid`
- Gắn cho mọi phần tử thao tác hoặc cần kiểm tra: nút, ô nhập, dòng bảng, modal, thông báo, badge trạng thái, mục menu (`menu-<đường dẫn>`, ví dụ `menu-admin-staff`).
- Định dạng `<module>-<phần tử>[-<hành động>]`, `kebab-case`; dòng bảng gắn mã nghiệp vụ ổn định.

| Phần tử | Ví dụ |
|---|---|
| Ô nhập | `patient-form-full-name`, `patient-form-dob` |
| Nút gửi | `patient-form-submit`, `visit-form-submit` |
| Dòng bảng | `queue-row-12`, `patient-row-BN000123` |
| Modal | `duplicate-patient-modal`, `lock-record-confirm` |
| Thông báo | `alert-allergy`, `toast-error` |
| Badge | `visit-status-badge` |

- Bộ test duy nhất là **Playwright** trong `e2e/`, viết theo mô hình **Page Object** (`e2e/pages/<Tên>Page.ts`), file test không chứa selector. Page object chọn phần tử theo role, nhãn và chữ hiển thị trước, `data-testid` là cách cuối cùng; vì vậy **đổi chữ trên nút, tiêu đề, nhãn ô nhập thì sửa luôn `e2e/locales/vi.json`**. Người làm màn hình viết luôn page object cho màn hình của mình. **Đổi hoặc xóa `data-testid` đã có là thay đổi phá vỡ**: phải sửa page object tương ứng và ghi trong Pull Request.

### 10.2 An toàn dữ liệu (quy tắc code cơ bản)
Nhóm không làm kiểm thử bảo mật, nhưng vẫn giữ các quy tắc viết code sau:
- Không dùng `dangerouslySetInnerHTML` (ESLint chặn); không đưa dữ liệu người dùng vào `href` dạng `javascript:`.
- Không lưu mật khẩu, token vào `localStorage`/`sessionStorage`; đăng nhập dùng cookie Sanctum.
- **Biến `VITE_...` lộ ra trình duyệt**: không đặt API key, mật khẩu vào `.env` của frontend; API key chỉ nằm ở backend.
- Không `console.log` dữ liệu bệnh nhân trong code commit.
- Chỉ dùng dữ liệu giả (dữ liệu mẫu từ seeder) cho ảnh chụp, demo.

---

## 11. Git và Pull Request

- Một repo chung. `main` luôn chạy được. Làm trên nhánh riêng: `feature/...`, `fix/...`, `docs/...` (ví dụ `feature/doctor-queue`).
- Commit: `<loại>(<module>): <mô tả ngắn tiếng Việt>`. Loại: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`. Ví dụ: `feat(patients): màn hình thêm bệnh nhân có cảnh báo trùng hồ sơ`.
- Pull Request gồm: **Mục đích**, **Thay đổi chính**, **Chức năng / mã task liên quan** (ví dụ `P1-03`), **Cách kiểm tra**, **Ảnh chụp**, **Checklist** (mục 12). Trưởng nhóm review và merge.
- CI (GitHub Actions) chạy `npm ci`, `npm run build` (có kiểm tra kiểu TypeScript) và bộ Playwright. **PR chỉ được merge khi CI xanh.** ESLint không chạy trên CI, mỗi người chạy `npm run lint` trên máy trước khi mở PR.
- Không commit `.env`, `frontend/node_modules/`, `public/app/` (bản build).
- Code do AI viết phải chạy thử trên máy trước khi commit; không dán nguyên khối code chưa hiểu.

---

## 12. Checklist trước khi mở Pull Request

- [ ] Đúng Figma: khoảng cách, màu qua token, đủ trạng thái (tải, lỗi, rỗng, nghiệp vụ).
- [ ] Không màu/cỡ chữ viết cứng; không thư viện mới chưa duyệt.
- [ ] Gọi API thật qua `src/api/`, tải dữ liệu bằng `useApiData`; kiểu khớp `openapi.yaml`; không có dữ liệu giả trong code.
- [ ] Màn hình chỉ gọi API của phần mình; không có nghiệp vụ ở frontend (mục 3.3); danh mục không viết cứng (mục 9.1).
- [ ] Route khai báo trong `routeTable.ts` đúng mã quyền (mục 3.4).
- [ ] Có `data-testid` theo quy ước và page object tương ứng trong `e2e/pages/`; không đổi `data-testid` cũ (hoặc đã sửa page object và ghi trong PR).
- [ ] Ô nhập có `label`; dùng được bằng bàn phím.
- [ ] `npm run lint`, `npm run build` không lỗi.
- [ ] Đã chạy thử với backend trên dữ liệu mẫu, ảnh chụp đưa vào PR.
- [ ] Commit và PR theo mục 11.

---

## 13. Thuật ngữ

Dùng đúng một cách gọi trên giao diện, trong code và khi trao đổi.

| Tiếng Việt (giao diện) | Tên trong code/DB | Không dùng |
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
| Quản trị viên | admin | |
| Người trực (giai đoạn 2) | on-duty staff | |
| Cảnh báo (giai đoạn 2) | `alerts` | báo động (trừ cụm "báo động giả") |

---

## 14. Quy ước đặt tên

| Đối tượng | Quy ước | Ví dụ |
|---|---|---|
| Component React (tên và file) | `PascalCase`, file `.tsx` | `QueueBoard.tsx`, `PatientForm.tsx` |
| Màn hình gắn với route | `<Tên>Page.tsx`; trang in `<Tên>PrintPage.tsx` | `VisitQueuePage.tsx`, `PrescriptionPrintPage.tsx` |
| File CSS của component | cùng tên, cạnh file `.tsx` | `PatientForm.css` |
| Class CSS | `kebab-case`, bắt đầu bằng tên component; trạng thái `is-` | `queue-card-header`, `is-active` |
| CSS variable | `--<nhóm>-<tên>` | `--color-primary`, `--space-4` |
| Hook | `use<Tên>` | `useApiData`, `usePolling`, `usePermission` |
| Biến/hàm TypeScript | `camelCase` | `loadQueue()` |
| Kiểu TypeScript | `PascalCase`, khớp OpenAPI | `Visit`, `CreateVisitRequest` |
| Thư mục module | `features/<module>`, chữ thường `kebab-case` | `features/medical-records` |
| File gọi API | `src/api/<module>.ts`, hàm `camelCase` theo hành động | `src/api/visits.ts` → `createVisit()` |
| Icon | `src/assets/icons/icon-<tên>.svg` | `icon-bell.svg` |
| `data-testid` | `<module>-<phần tử>[-<hành động>]` | `visit-form-submit`, `queue-row-12` |
| Page object (Playwright) | `e2e/pages/<Tên màn hình>Page.ts` | `e2e/pages/VisitQueuePage.ts` |
| Endpoint | danh từ số nhiều, `kebab-case`, tiền tố `/api/v1` | `/api/v1/drug-batches` |
| Mã danh mục (`code`) | `snake_case` tiếng Anh | `awaiting_payment` |
| Mã lỗi API (`code`) | `UPPER_SNAKE_CASE` | `RECORD_LOCKED` |
| Mã quyền | `<đối tượng>.<hành động>` (12 mã, mục 3.4) | `visit.manage` |
| Frame Figma | `<F-xx> <Tên màn hình> / <Trạng thái>` | `F-03 Tạo lượt khám / Mặc định` |
| Chức năng | `F-<2 chữ số>` | `F-03` |
| Mã task | `NT-xx` (nền tảng), `P<phần>-xx` | `P2-03` |
| Nhánh Git | `feature/...`, `fix/...`, `docs/...` | `feature/doctor-queue` |

---

## 15. Định dạng đầu ra bắt buộc của AI

Với mọi yêu cầu viết hoặc sửa code frontend:

```markdown
## Tóm tắt
<1–3 câu: làm gì, cho chức năng F-xx / task nào>

## Danh sách file
| File | Thao tác |
|---|---|
| `frontend/src/features/patients/PatientForm.tsx` | Tạo mới |

## Nội dung file
<Mỗi file một khối code, dòng đầu là comment ghi đường dẫn. Viết đầy đủ nội dung, không dùng "..." hay "giữ nguyên phần còn lại". File dài trên khoảng 150 dòng chỉ sửa một phần thì ghi rõ vị trí và đoạn thay thế.>

## Giải thích ngắn
<Điểm khó: hook, kiểu TypeScript, tương đương JS thuần nếu cần>

## Cách kiểm tra
1. <lệnh cần chạy>
2. <đăng nhập vai trò nào, mở trang nào, thao tác gì, thấy gì là đúng>

## Cần xác nhận
- `[CẦN XÁC NHẬN VỚI BE: ...]`
- `ĐỀ XUẤT MỚI – cần trưởng nhóm duyệt: ...`
<Ghi "Không có" nếu không có>
```

Yêu cầu về Figma (đặt tên, cấu trúc, tokens): trả lời bằng bảng hoặc danh sách theo mục 5, không viết code.

---

## 16. Mẫu câu lệnh

Dán file này vào AI trước, rồi dùng (sửa phần trong `< >`):

- **Chuyển design tokens**: "Theo FRONTEND_GUIDE mục 5.2 và 6.2, chuyển danh sách Figma Variables sau thành `src/styles/tokens.css`: `<dán danh sách>`."
- **Tạo component dùng chung**: "Theo FRONTEND_GUIDE, viết component `<Modal>` trong `components/ui/` theo thiết kế: `<mô tả variant, size, trạng thái hoặc dán thông tin Dev Mode>`. Có prop `testId`, export thêm trong `components/ui/index.ts`."
- **Tạo màn hình**: "Theo FRONTEND_GUIDE, viết màn hình `<F-xx tên màn hình>` trong `features/<module>/`, tải dữ liệu bằng `useApiData` (làm giống `AccessLogListPage.tsx`). Mô tả chức năng: `<dán docs/features/F-xx>`. API: `<dán đoạn openapi.yaml>`. Kèm dòng khai báo trong `routeTable.ts`."
- **Viết kiểu và hàm gọi API**: "Theo FRONTEND_GUIDE mục 7, viết `src/types/<module>.ts` và `src/api/<module>.ts` từ đoạn OpenAPI: `<dán>`."
- **Review code**: "Theo FRONTEND_GUIDE mục 12, review đoạn code sau, chỉ ra chỗ vi phạm quy ước kèm cách sửa, không viết lại toàn bộ: `<dán code>`."
- **Sửa lỗi**: "Màn hình `<tên>` gặp lỗi: `<dán lỗi trong Console/Terminal>`. Code: `<dán>`. Giải thích nguyên nhân và cách sửa theo FRONTEND_GUIDE."
- **Chuẩn bị bảo vệ**: "Giải thích đoạn React sau làm gì, và nếu viết bằng HTML/CSS/JS thuần thì tương đương thế nào: `<dán code>`."

---

## 17. Việc còn chờ xác nhận

| Nội dung | Mục |
|---|---|
| Khổ giấy trang in (A4 hay A5) | 5.3 |
| Khoảng thời gian polling | 9.3 |

Khi trưởng nhóm chốt, nội dung được cập nhật vào `PROJECT_CONTEXT.md` và đồng bộ lại file này.