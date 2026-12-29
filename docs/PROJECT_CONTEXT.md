# Project Context: Hệ thống Quản lý Bệnh án

> File này là ngữ cảnh chung cho mọi cuộc trò chuyện về dự án. Đọc kỹ trước khi trả lời. Khi thông tin trong file mâu thuẫn với yêu cầu mới của người dùng, ưu tiên yêu cầu mới và nhắc người dùng cập nhật file.
> **Cập nhật lần cuối: 2026-12-27.**

---

## 1. Vai trò và cách hỗ trợ

- **Người dùng** (người duy trì file này): trưởng nhóm, review và merge mọi Pull Request. Giai đoạn 1 cả 4 người cùng code, chia theo mảng việc (mục 3).
- **Ngôn ngữ trao đổi**: tiếng Việt. Thuật ngữ kỹ thuật giữ tiếng Anh (stored procedure, foreign key, REST API...).
- **Cách hỗ trợ mong muốn**:
  - Viết code/SQL hoàn chỉnh khi được yêu cầu, kèm giải thích ngắn lý do thiết kế.
  - Luôn giữ thống nhất với quy ước đặt tên và schema đã chốt trong file này.
  - **Giữ dự án đơn giản**: người đọc có thể mới học Laravel, React hoặc Playwright; khi có hai cách, chọn cách ít file, ít khái niệm, ít bước cài đặt hơn.
  - Khi đề xuất thay đổi schema hoặc kiến trúc, nêu rõ ảnh hưởng đến các môn sau (đặc biệt việc migrate sang Java + Docker).
  - Với phần báo cáo: viết nội dung **gốc**, không sao chép từ nguồn mạng (môn DB kiểm tra Turnitin, trùng trên 25% là 0 điểm).
- **Tiêu chí chất lượng giữ xuyên suốt**: README rõ ràng, bộ test tự động, CI chạy xanh trên GitHub.

---

## 2. Tổng quan chuỗi môn học

Tất cả các môn dùng **cùng một chủ đề**: **Hệ thống Quản lý Bệnh án** (phòng khám/bệnh viện). Sản phẩm của môn trước là nền cho môn sau.

| Giai đoạn | Môn | Stack | Đầu ra |
|---|---|---|---|
| 1 | Lập trình Web | Figma, HTML5, CSS3, **React + Vite + TypeScript** (frontend), PHP (**Laravel 13**, chỉ làm API), MySQL, chạy local bằng **Docker** (backend + database) | Sản phẩm web + báo cáo (giao diện, chức năng, kiểm thử) |
| 1 | IE103 – Quản lý Thông tin (thiết kế CSDL) | MySQL 8.4 (chạy bằng Docker) | Thiết kế + cài đặt CSDL + báo cáo + video demo |
| 2 | Chuyên đề tốt nghiệp | (kế thừa giai đoạn 1, mở rộng) | Mở rộng tính năng theo user flow giai đoạn 2 |
| 3 | Đồ án tốt nghiệp | **Java + Docker** (migrate từ PHP) | Hệ thống hoàn chỉnh |

**Hệ quả quan trọng**: Môn Web và môn DB dùng **chung một database**. Schema thiết kế ở môn DB chính là schema cho backend PHP, và sau này là schema cho backend Java.

User flow gốc (FigJam): https://www.figma.com/board/E0aPKI2lha4hciL8vP4Mqo/User-flow-%E2%80%93-Qu%E1%BA%A3n-l%C3%BD-b%E1%BB%87nh-%C3%A1n?node-id=0-1

Mã nguồn: repo GitHub `caodii1999/medical-records` (public, nhánh `main`), tạo ngày 2026-12-15 khi làm lại từ đầu bằng Docker. Ruleset `bao-ve-main` trên `main`: chặn xóa nhánh và force push, bắt buộc qua Pull Request có 1 lượt duyệt, commit mới thì phải duyệt lại; trưởng nhóm (repository admin) được bỏ qua yêu cầu duyệt nhưng vẫn phải qua Pull Request. Khi có CI thì thêm điều kiện CI xanh. Không đưa link Google Sheet, Google Doc đang để "ai có link đều sửa được" vào repo.

Tài liệu của nhóm trên Google Drive:
- Kế hoạch chia việc và danh sách task: Google Sheet "Kế hoạch chia việc môn Web" (trang Chia việc, Task, Tiến độ, Quy tắc làm độc lập).
- Giới thiệu dự án cho thành viên: Google Doc "Tổng quan dự án: Hệ thống Quản lý Bệnh án (môn Lập trình Web)".

---

## 3. Phạm vi làm việc và quy ước dùng AI

### Chia việc giai đoạn 1 (môn Web)
- Nhóm 4 người, **chia theo mảng việc** (chốt ngày 2026-12-02): phần 1 phụ trách database, SQL nâng cao, backend các luồng nhiều bước (đồng thời, tự làm mới) và kiểm thử tự động; phần 2 phụ trách thiết kế và frontend các màn hình nhiều bước; phần 3 và 4 mỗi phần làm trọn màn hình và API của một nhóm chức năng theo khuôn module mẫu `Admin`. Môn Web chấm điểm chung cả nhóm. Chi tiết từng task nằm ở sheet "Kế hoạch chia việc môn Web" (cột "Phần": Phần 1 = trưởng nhóm, Phần 2 = designer, Phần 3 = thành viên A, Phần 4 = thành viên B).

| Phần | Người | Việc | Bảng được ghi (chỉ người này ghi) |
|---|---|---|---|
| 1 | Trưởng nhóm | Nền tảng: đăng nhập, phân quyền, nhân viên, nhật ký truy cập; khung trang, menu, danh sách đường dẫn; ERD và file SQL tạo toàn bộ bảng; dữ liệu danh mục; dữ liệu mẫu đủ mọi trạng thái; **toàn bộ SP, trigger, function, cursor ứng dụng cần** (task NT-09); cài đặt dự án, CI, Playwright. Backend: API cho mọi màn hình của designer (lượt khám, cấp số thứ tự, hàng đợi, gọi bệnh nhân, check-in, sinh hiệu, bệnh án, ICD-10, kê đơn kèm cảnh báo, khóa và bổ sung bệnh án, cấp phát, hóa đơn, thanh toán, tổng quan, báo cáo, lịch sử bệnh nhân, thông báo, dữ liệu trang in). Kiểm thử: Playwright cho các luồng nhiều bước, E2E đầu-cuối. Báo cáo: kiến trúc hệ thống; kế hoạch và kết quả kiểm thử | `visits`, `vital_signs`, `medical_records`, `record_addenda`, `record_diagnoses`, `prescriptions`, `prescription_items`, `invoices`, `invoice_items`, phiếu xuất trong `stock_movements`; mọi SP/trigger (kể cả trạng thái lịch hẹn khi check-in, thông báo mới do cursor tạo) |
| 2 | Designer | Design system và component dùng chung; Figma toàn bộ màn hình của cả 4 người. Frontend các màn hình nhiều bước: hàng đợi hôm nay, hàng đợi khám (tự làm mới); khám bệnh nhiều bước, kê đơn có cảnh báo, bệnh án đã khóa và bổ sung; cấp phát thuốc; hóa đơn, thanh toán; tổng quan, báo cáo thống kê, lịch sử bệnh nhân (biểu đồ); 3 trang in; chuông thông báo; gắn `data-testid`. Báo cáo: thiết kế giao diện, kết quả giao diện | Không ghi bảng: chỉ làm giao diện, gọi API của trưởng nhóm |
| 3 | Thành viên A | Màn hình + API: tìm, thêm, sửa bệnh nhân (tiền sử, dị ứng, cảnh báo hồ sơ trùng); chuyên khoa; dịch vụ khám, bảng giá. Test case + Playwright theo mẫu; chạy thử thủ công toàn hệ thống. Báo cáo: giới thiệu, khảo sát 2 hệ thống tương tự, phần của mình, ghép bản cuối | `patients`, `patient_medical_histories`, `patient_allergies`, `specialties`, `services` |
| 4 | Thành viên B | Màn hình + API: lịch hẹn (đặt, hủy, xem theo ngày, hẹn tái khám); danh mục thuốc; nhập kho theo lô; xem tồn kho; danh sách thông báo, đánh dấu đã đọc. Test case + Playwright theo mẫu. Báo cáo: sơ đồ use case và đặc tả, phần của mình, kết luận, ghép video | `appointments`, `drugs`, `drug_batches`, phiếu nhập trong `stock_movements`, trạng thái đã đọc của `notifications` |

- **Quy tắc làm độc lập** (trang "Quy tắc làm độc lập" của sheet):
  1. Nền tảng chung làm xong trước (gồm cả SP, trigger ứng dụng cần), nên mọi người đều có sẵn bảng và dữ liệu mẫu để làm, không ai phải chờ ai.
  2. Mỗi bảng chỉ một người được ghi. Ngoại lệ: SP và trigger của trưởng nhóm cập nhật tồn kho, trạng thái lượt khám, trạng thái lịch hẹn khi check-in và tạo thông báo.
  3. Cần dữ liệu của người khác thì backend của mình **tự đọc thẳng bảng đó** (chỉ đọc); không gọi API, không dùng class hay hàm của người khác.
  4. Màn hình của thành viên A và B chỉ gọi API của chính mình; màn hình của designer gọi API của trưởng nhóm (trưởng nhóm làm API trong lúc designer làm Figma).
  5. Chuyển sang màn hình của người khác chỉ bằng đường dẫn đã chốt ở nền tảng (ví dụ `/visits/:visitId/exam`).
  6. Muốn thêm hoặc sửa cột: báo trưởng nhóm, thêm bằng file SQL mới; không sửa file SQL, file code của người khác.
  7. Test của mỗi người chạy trên dữ liệu mẫu và dữ liệu tự tạo, không cần người khác chạy trước.
  8. Mỗi tuần ghép thử trọn luồng một lượt khám một lần.
  9. Playwright viết theo Page Object (`e2e/pages`, `e2e/apis`, `e2e/tests`).
  10. **SQL nâng cao (SP, trigger, function, cursor) chỉ trưởng nhóm viết.** Thành viên A và B chỉ dùng Eloquent, làm theo module mẫu `Admin`.
- Thứ tự: nền tảng chung (bảng, dữ liệu mẫu, SP/trigger) và Figma song song → trưởng nhóm làm API, thành viên A và B làm module của mình → designer code màn hình khi API đã sẵn → ghép và chạy thử trọn luồng một lượt khám → kiểm thử chung → ghép báo cáo, quay video demo.
- Trễ hạn thì bỏ theo thứ tự: chuông thông báo, bổ sung bệnh án, 2 trong 3 trang in (giữ trang in đơn thuốc).
- Tên thật từng người: `[CẦN ĐIỀN]` (hàng "Người phụ trách" trong sheet).
- Hạng mục môn DB (IE103) chia sau, khi bàn tới môn DB.

### Ưu tiên ở giai đoạn 2–3
- Giai đoạn 2–3 ít người làm. Mọi đề xuất phải tính đến khối lượng thực tế: ưu tiên giải pháp đơn giản, thư viện có sẵn, ít thành phần cần vận hành.
- Phạm vi user flow giai đoạn 2 khá lớn (app mobile, thiết bị ảo, rule engine, escalation nhiều tầng, Telegram, RAG cục bộ). Cần chốt **MVP** và thứ tự ưu tiên trước khi code, phần còn lại ghi là hướng phát triển.
- App bệnh nhân ưu tiên web responsive/PWA dùng lại code React thay vì app native.
- Dùng kiểm thử tự động (Playwright, test API) để bù cho khối lượng lớn.
- Thứ tự ưu tiên đề xuất cho giai đoạn 2–3 (chốt lại khi có yêu cầu chính thức của môn):
  1. Migrate Java + Docker, giữ nguyên nghiệp vụ giai đoạn 1 (bộ test giai đoạn 1 pass hết).
  2. Chỉ số từ thiết bị ảo → rule engine → màn hình cảnh báo trên web.
  3. Escalation nhiều tầng + Telegram.
  4. App bệnh nhân dạng web (PWA, viết bằng React, dùng chung `components/ui/` và `src/api/` với web): chỉ số của tôi, "Bạn có ổn không?", tải giấy tờ.
  5. RAG bằng Claude API (mục 7.11): làm sau cùng; bản đầu dùng tìm kiếm từ khóa, nâng cấp embedding nếu còn thời gian.

### Quy ước dùng AI trong nhóm
Tất cả thành viên đều dùng AI hỗ trợ làm bài, và file này là ngữ cảnh chung cho mọi người. **Mọi đầu ra của AI phải theo đúng mẫu và thuật ngữ ở mục 12.** Ngoài ra:
- **File này là nguồn sự thật duy nhất** về nghiệp vụ, schema, quy ước đặt tên. AI không tự bịa thêm bảng, cột, vai trò hay luồng nghiệp vụ ngoài những gì đã ghi ở đây. Nếu cần thêm, đề xuất rõ ràng là "đề xuất mới" để người dùng (trưởng nhóm) duyệt và cập nhật file.
- **Không tự ý sửa schema**: thành viên khác chỉ được dùng schema đã chốt. Mọi thay đổi bảng/cột phải qua người dùng.
- **Khi người hỏi mới học**: trả lời bằng ngôn ngữ đơn giản, từng bước, kèm ví dụ cụ thể; nói rõ phần nào cần trưởng nhóm kiểm tra.
- **Báo cáo**: AI chỉ hỗ trợ dàn ý, diễn đạt, rà soát. Nội dung phải bám sát sản phẩm thật của nhóm (bảng thật, ảnh chụp thật, kết quả chạy thật), không viết chung chung kiểu sách giáo khoa. Văn phong AI dễ trùng nhau giữa các nhóm, nên mỗi thành viên phải tự viết lại theo ý mình trước khi nộp (Turnitin trên 25% là 0 điểm).
- **Không đưa vào AI**: mật khẩu, thông tin đăng nhập thật, dữ liệu cá nhân thật.
- **Code do AI viết phải chạy thử trên môi trường Docker của nhóm** trước khi commit; không dán nguyên khối code chưa hiểu vào dự án.
- File này nằm trong repo GitHub (`docs/PROJECT_CONTEXT.md`), chỉ người dùng được sửa. Mọi người luôn lấy bản mới nhất trên `main` để nhúng vào AI. Khi schema và API đã ổn định, tách thêm `docs/SCHEMA.md` và `docs/API.md` (thay đổi thường xuyên), còn file này giữ phần nguyên tắc (ít thay đổi).
- **Năm file ngữ cảnh, mỗi người chỉ dán một file vào AI**:

| File | Dùng khi | Nội dung |
|---|---|---|
| `docs/PROJECT_CONTEXT.md` | Cần toàn cảnh dự án | Tất cả: nghiệp vụ, kiến trúc, schema, frontend, kiểm thử, báo cáo, quy ước (nguồn gốc) |
| `docs/BACKEND_GUIDE.md` | Làm phần Backend + Database (Laravel, MySQL, SQL) | Chỉ phần BE/DB và những gì liên quan (API cho frontend, khả năng kiểm thử, yêu cầu môn DB cần cài đặt) |
| `docs/FRONTEND_GUIDE.md` | Làm phần giao diện (Figma, HTML/CSS, TypeScript, React) | Chỉ phần FE và những gì liên quan (hợp đồng API, `data-testid`) |
| `docs/TEST_GUIDE.md` | Làm phần kiểm thử (test case thủ công, Playwright API + E2E) | Chỉ phần kiểm thử và những gì liên quan (quy tắc nghiệp vụ cần kiểm, API, giao diện) |
| `docs/REPORT_GUIDE.md` | Viết báo cáo, quay video demo | Chỉ phần báo cáo và những gì liên quan (thiết kế CSDL, kiến trúc, kết quả kiểm thử cần trình bày) |

  Mỗi người dùng file theo **loại việc đang làm** (đang code giao diện thì dán `FRONTEND_GUIDE.md`, đang viết SQL thì dán `BACKEND_GUIDE.md`...). Bốn file hướng dẫn là bản trích **tự đủ**: **sao chép lại** các quy tắc cần thiết từ file này. **Việc chuyển backend sang Java + Docker chỉ được nói trong file này**; các file hướng dẫn giữ các quy tắc phục vụ việc đó (phân tầng, file SQL là nguồn chính, cú pháp MySQL 8, test chỉ đi qua API/giao diện) nhưng không nhắc tới Java. Khi sửa file này, người dùng sửa luôn phần tương ứng trong các file hướng dẫn và cập nhật **ngày đồng bộ** ghi ở đầu mỗi file. Nếu có mâu thuẫn, file này là bản đúng.

---

## 4. Nghiệp vụ theo User Flow

### 4.0 Bối cảnh mô phỏng
- **Mục tiêu**: mô phỏng sát thực tế để đạt điểm cao, nhưng **không phức tạp như hệ thống chạy thật**. Đây là dự án học tập, không triển khai thực tế. Khi có hai cách làm, chọn cách đơn giản hơn miễn là vẫn hợp lý về nghiệp vụ.
- **Quy mô**: một **phòng khám đa khoa** (một cơ sở), có nhiều **chuyên khoa** (Nội, Nhi, Tai Mũi Họng, Da liễu...), mỗi bác sĩ thuộc một chuyên khoa. Không mô phỏng bệnh viện nhiều cơ sở, nội trú, giường bệnh, bảo hiểm y tế.
- **Hàng đợi** tính theo **từng bác sĩ trong ngày**. Lễ tân chọn chuyên khoa theo nhu cầu của bệnh nhân, rồi chọn bác sĩ của chuyên khoa đó.
- **Vai trò giai đoạn 1 giữ 3 vai trò** như user flow (Lễ tân, Bác sĩ, Admin). Các việc như thu ngân, cấp thuốc do Lễ tân kiêm; nhập kho thuốc do Admin làm. Không tách thêm vai trò để giữ đơn giản.

### 4.1 Giai đoạn 1 (Web + DB): khám bệnh tại chỗ

User flow gốc khá đơn giản, nên giai đoạn 1 **bổ sung thêm chức năng** (đánh dấu **[+]**) để sản phẩm đầy đủ hơn và có thêm chất liệu cho SP/trigger/cursor/report của môn DB. Các chức năng bổ sung được chọn sao cho **khớp với giai đoạn 2** (ví dụ sinh hiệu đo tại phòng khám dùng chung cấu trúc với chỉ số đo từ xa sau này). Designer cần cập nhật user flow trên FigJam theo mục này.

**Đăng nhập → kiểm tra vai trò → chuyển đến màn hình theo vai trò.**

**Lễ tân**
- Tìm bệnh nhân, Thêm bệnh nhân (kèm **tiền sử bệnh và dị ứng thuốc** [+]).
- **Phát hiện trùng hồ sơ** [+]: khi thêm bệnh nhân, nếu trùng CCCD, hoặc trùng họ tên + ngày sinh + số điện thoại, hệ thống hiển thị hồ sơ nghi trùng và hỏi lại trước khi tạo mới.
- **Mã bệnh nhân dễ đọc** [+] (ví dụ `BN000123`), tách khỏi `id` trong DB; dùng để tra cứu và in trên phiếu.
- **Đặt lịch hẹn trước** [+]: bệnh nhân đặt lịch; khi đến thì **check-in** để tạo lượt khám.
- Tạo lượt khám: chọn **chuyên khoa → bác sĩ** [+] → đánh dấu **đối tượng ưu tiên** nếu có [+] (người cao tuổi, trẻ nhỏ, phụ nữ có thai, người khuyết tật) → **Cấp số thứ tự**. Hàng đợi xếp đối tượng ưu tiên lên trước, sau đó theo số thứ tự.
- Hàng đợi hôm nay.
- **Thu phí** [+]: hóa đơn gồm phí khám theo dịch vụ và tiền thuốc; trạng thái chưa thanh toán / đã thanh toán; phương thức tiền mặt / chuyển khoản.
- Trả đơn, **cấp thuốc** [+] (trừ tồn kho), hẹn tái khám.
- **In phiếu khám, đơn thuốc, hóa đơn** [+] (trang in bằng CSS print).

**Bác sĩ**
- **Hàng đợi khám**: trang của bác sĩ hiển thị bệnh nhân đang khám và danh sách chờ theo đúng thứ tự (ưu tiên trước, rồi số thứ tự), **tự làm mới vài giây một lần** (polling) [+]. Cơ chế cập nhật này dùng lại cho màn hình trực cảnh báo ở giai đoạn 2.
- Lịch sử bệnh nhân (kèm **biểu đồ sinh hiệu qua các lần khám** [+]).
- Luồng khám: Hàng đợi → Gọi bệnh nhân → **Đo sinh hiệu** [+] (mạch, huyết áp, nhiệt độ, SpO2, cân nặng, chiều cao) → Ghi bệnh án → Chọn chẩn đoán ICD-10 → Kê đơn thuốc (**cảnh báo dị ứng**, **cảnh báo không đủ tồn kho** [+]) → Hoàn tất, khóa bệnh án.
- **Bổ sung bệnh án sau khi khóa** [+]: không sửa bệnh án gốc; mỗi lần bổ sung/đính chính là một bản ghi mới có người và thời gian.

**Admin**
- Tổng quan (dashboard: lượt khám, doanh thu, thuốc sắp hết hàng/sắp hết hạn [+]).
- Danh mục thuốc, **Kho thuốc** [+]: nhập kho theo **lô** (số lô, hạn dùng, số lượng), xem tồn kho.
- **Chuyên khoa, dịch vụ khám và bảng giá** [+].
- Nhân viên và quyền, Nhật ký truy cập.
- **Báo cáo thống kê** [+] (dùng lại các report của môn DB).

**Chung cho mọi vai trò**
- **Trung tâm thông báo** [+] (biểu tượng chuông): giai đoạn 1 báo thuốc sắp hết hàng, lô sắp hết hạn, lịch hẹn ngày mai, hồ sơ nghi trùng. Bảng `notifications` thiết kế dạng tổng quát để giai đoạn 2 đẩy cảnh báo chỉ số vào cùng chỗ, không làm giao diện mới.

**Tùy chọn nếu còn thời gian**: chỉ định cận lâm sàng (xét nghiệm, chụp chiếu) và nhập kết quả dạng văn bản/file. Nếu không làm, ghi là hướng phát triển.

**Luồng đầu-cuối của một lượt khám**:
```
Lễ tân: Tìm BN → (Thêm BN) / (Check-in lịch hẹn) → Tạo lượt khám (chuyên khoa, bác sĩ) → Cấp STT
  → Bác sĩ: Hàng đợi → Gọi BN → Đo sinh hiệu → Ghi bệnh án → ICD-10 → Kê đơn → Khóa bệnh án
  → Lễ tân: Thu phí → Cấp thuốc (trừ kho) → In đơn → Hẹn tái khám
```

**Trạng thái lượt khám**: Chờ khám → Đang khám → Chờ thanh toán → Hoàn tất (hoặc Hủy). Trạng thái lưu trong bảng danh mục `visit_statuses`, mã (`code`) như sau:

| Tên hiển thị (`name`) | Mã (`code`) |
|---|---|
| Chờ khám | `waiting` |
| Đang khám | `in_progress` |
| Chờ thanh toán | `awaiting_payment` |
| Hoàn tất | `completed` |
| Hủy | `cancelled` |

### 4.2 Giai đoạn 2–3 (Chuyên đề + Đồ án): theo dõi từ xa và cảnh báo

Các phần đánh dấu "(mới)" trong user flow. **Không làm ở giai đoạn 1**, nhưng schema giai đoạn 1 cần đủ linh hoạt để mở rộng.

**Vai trò mới**
- **Người trực / điều dưỡng điều phối**: Màn hình trực cảnh báo, Bản tin cảnh báo có trích dẫn, Lịch sử xử lý.
- **Bệnh nhân (app mobile)**: Chỉ số của tôi, "Bạn có ổn không?", Tải giấy tờ y tế.
- Đăng nhập chung qua **web hoặc app**, rẽ nhánh theo 5 vai trò: Lễ tân, Bác sĩ, Người trực, Admin, Bệnh nhân.

**Màn hình mới cho vai trò cũ**
- Bác sĩ: Theo dõi từ xa, Hỏi đáp hồ sơ (RAG), Tải giấy tờ y tế; trong luồng khám thêm bước **Xem chỉ số từ xa** giữa "Gọi bệnh nhân" và "Ghi bệnh án, ICD-10".
- Admin: Cấu hình escalation, Cơ sở cấp cứu, Kho quy trình.

**Kiến trúc dữ liệu giai đoạn 2**
```
Thiết bị ảo --(chỉ số)--> App bệnh nhân --(gửi chỉ số)--> Rule engine
Giấy tờ y tế tải lên + Kho quy trình xử trí --> RAG cục bộ
Rule engine --> Telegram người trực, App bệnh nhân (câu hỏi, cảnh báo), Web bệnh viện (cảnh báo)
RAG cục bộ --> Web bệnh viện (bản tin, hỏi đáp)
```
Ghi chú: "RAG cục bộ" trong user flow nghĩa là **kho tài liệu và phần tìm kiếm nằm trong hệ thống của nhóm**; phần sinh câu trả lời gọi **Claude API (model Haiku 5.5)**. Chi tiết ở mục 7.11. Cảnh báo trên web đi vào trung tâm thông báo đã có từ giai đoạn 1.

**Luồng phân loại chỉ số**
```
Chỉ số gửi về → Rule engine xét theo cửa sổ thời gian → Mức độ?
  ├─ Bình thường  → Chỉ lưu dữ liệu
  ├─ Trung bình   → Hỏi bệnh nhân trên app, chờ 60 giây
  │                   ├─ "Tôi ổn"               → Đóng, ghi báo động giả
  │                   └─ "Cần giúp" hoặc im lặng → Chuyển người trực
  └─ Nghiêm trọng → Chuyển người trực
```

**Luồng escalation và xử lý cảnh báo**
```
Cảnh báo cần người xử lý → Báo người trực qua Telegram
  → quá 2 phút → Báo bác sĩ phụ trách
  → quá 3 phút → Báo trưởng ca và người nhà
  → không ai nhận → Gửi hướng dẫn gọi 115
(Bất kỳ bước nào) Có người xác nhận → Đọc bản tin cảnh báo có trích dẫn → Liên hệ bệnh nhân
  → Cần cấp cứu?
      ├─ Có    → Cơ sở gần nhất, gọi 115 → Ghi vào bệnh án
      └─ Không → Đóng, ghi báo động giả  → Ghi vào bệnh án
```

---

## 5. Yêu cầu môn IE103 – Quản lý Thông tin (DB)

Hệ quản trị: **MySQL** (đề cho phép SQL Server hoặc MySQL; nhóm chọn MySQL để dùng chung với môn Web).

### 5.1 Nội dung bắt buộc
1. **Mô tả bài toán**: phát biểu, mục tiêu, đối tượng sử dụng; quy trình thực tế từng bước (có sơ đồ). Dùng user flow giai đoạn 1 làm nền.
2. **Phân tích và thiết kế**:
   - Liệt kê và mô tả chức năng hệ thống.
   - Thực thể, thuộc tính, mối quan hệ.
   - Ràng buộc trên các đối tượng.
   - **ERD** (mức quan niệm).
   - Chuyển sang **mô hình quan hệ** (mức logic), kèm **tân từ** cho mỗi bảng.
3. **Cài đặt**: tạo bảng, PK, FK, ràng buộc; **dữ liệu mẫu 10–20 dòng/bảng**, bao quát nhiều trường hợp.
4. **Quản lý thông tin**:
   - Xử lý: **5 Stored Procedure, 5 Trigger, 3 Function, 2 Cursor**.
   - An toàn: **Xác thực, Phân quyền, Import, Export, Backup, Restore**.
   - Trình bày: **5 Report**.
   - Chức năng hệ thống (chỉ mô tả).
   - **Demo** trên nền tảng Web (dùng chính sản phẩm môn Web).

### 5.2 Quy định báo cáo
- Theo mẫu có sẵn, có trang bìa và mục lục, tiêu đề cụ thể.
- **Tối đa 20 trang** (không tính mục lục và tài liệu tham khảo).
- Chỉ đưa hình cấu trúc bảng, kết quả thực nghiệm, demo. Không đưa logo công nghệ, lịch sử hình thành.
- Cuối báo cáo có **link video demo** (Google Drive hoặc YouTube).
- **Turnitin**: trùng trên 25% là 0 điểm.

### 5.3 Ý tưởng ánh xạ yêu cầu vào nghiệp vụ (để chốt dần)
| Hạng mục | Ý tưởng |
|---|---|
| Stored Procedure | Tạo lượt khám + cấp STT (transaction, chống trùng); Gọi bệnh nhân kế tiếp; Lưu đơn thuốc kèm chi tiết (transaction); Khóa bệnh án; Cấp phát thuốc theo đơn (trừ tồn kho theo lô); Tạo hóa đơn cho lượt khám |
| Trigger | Chặn sửa bệnh án đã khóa; Cập nhật tồn kho khi có phiếu nhập/xuất kho; Chặn tồn kho âm; Ghi nhật ký thay đổi bệnh án/đơn thuốc; Chuyển lượt khám sang "Chờ thanh toán" khi khóa bệnh án; Chuyển lượt khám sang "Hoàn tất" khi hóa đơn được thanh toán; Chặn trùng lượt khám đang mở của cùng bệnh nhân trong ngày |
| Function | Tính tuổi bệnh nhân; Sinh số thứ tự tiếp theo của bác sĩ trong ngày; Tính tổng tiền hóa đơn; Kiểm tra bệnh nhân có dị ứng với thuốc không; Tồn kho khả dụng của một thuốc |
| Cursor | Cấp phát thuốc: duyệt các lô theo hạn dùng gần nhất trước (FEFO) để trừ đủ số lượng; Quét lô thuốc sắp hết hạn / thuốc dưới mức tồn tối thiểu / lịch hẹn ngày mai để tạo thông báo |
| Report | Lượt khám theo ngày / bác sĩ / chuyên khoa; Doanh thu theo ngày / tháng / dịch vụ; Top chẩn đoán ICD-10; Top thuốc được kê + tồn kho; Thuốc sắp hết hạn / sắp hết hàng; Thời gian chờ trung bình; Tỉ lệ bệnh nhân tái khám |
| Phân quyền | MySQL user/role tương ứng Lễ tân, Bác sĩ, Admin (GRANT theo bảng/SP). Đây là tầng DB, khác với phân quyền trong ứng dụng (mục 7.3) |
| Backup/Restore | `mysqldump` + script restore, có minh chứng |
| Import/Export | Import danh mục thuốc/ICD-10 từ CSV; export báo cáo ra CSV |

SP, trigger, function, cursor mà ứng dụng cần do trưởng nhóm viết (task NT-09). Phân công các hạng mục còn lại của môn DB (report, phân quyền DB, import/export, backup/restore) chốt sau.

### 5.4 Kế hoạch trình bày báo cáo (chỉnh lại khi có mẫu chính thức)
**Phân bổ 20 trang**

| Chương | Nội dung | Trang |
|---|---|---|
| 1. Mô tả bài toán | Phát biểu, mục tiêu, đối tượng sử dụng; quy trình một lượt khám có sơ đồ | 2–3 |
| 2. Phân tích và thiết kế | Chức năng (bảng `F-xx`); thực thể, thuộc tính, mối quan hệ; ràng buộc; ERD; mô hình quan hệ kèm tân từ | 6–7 |
| 3. Cài đặt | Tạo bảng, PK, FK, ràng buộc; dữ liệu mẫu và các trường hợp bao quát | 2–3 |
| 4. Quản lý thông tin | Xử lý (SP, trigger, function, cursor); an toàn; 5 report; chức năng hệ thống; demo | 7–8 |
| Kết luận | Kết quả, hạn chế, hướng phát triển; link video demo | 0,5–1 |

**Cách vừa 20 trang**
- Tân từ viết cho **mọi bảng** nhưng ngắn (1–2 câu, gom thành một bảng lớn). Bảng thuộc tính chi tiết (mẫu D) **chỉ cho các bảng chính**: `patients`, `visits`, `medical_records`, `prescriptions`, `prescription_items`, `drug_batches`, `stock_movements`, `invoices`.
- Bảng danh mục gom chung một đoạn, giải thích lý do dùng bảng danh mục thay cho ENUM.
- Mỗi SP/trigger/function/cursor: một khối mẫu E rút gọn + **một** ảnh kết quả; không dán toàn bộ mã nguồn.
- Mỗi report: một câu mục đích + ảnh kết quả.

**Video demo**: theo kịch bản 7 cảnh trong `docs/REPORT_GUIDE.md` (giới thiệu và ERD → đăng nhập theo vai trò → luồng lễ tân → luồng bác sĩ → thu phí, cấp phát → quản trị viên, report → import/export/backup/restore). Dùng dữ liệu của `DemoSeeder`.

---

## 6. Yêu cầu môn Web

- Sản phẩm chạy được theo nghiệp vụ giai đoạn 1 ở mục 4.1 (3 vai trò: Lễ tân, Bác sĩ, Admin).
- Giảng viên cho tự do về cách làm, nên nhóm chọn **frontend React (Vite + TypeScript) gọi API JSON, backend Laravel chỉ trả JSON** (mục 7.4, 7.5).
- Giảng viên dạy PHP thuần và HTML/CSS/JS thuần. Khi bảo vệ có thể bị hỏi những gì framework đang làm thay: phía Laravel là routing, kết nối DB bằng PDO bên dưới Eloquent, chống SQL injection, CSRF, session; phía React là component, state, cách React cập nhật DOM và tự escape dữ liệu khi hiển thị. Người dùng cần nắm phần này; khi giải thích code Laravel/React, Claude nên nói rõ tương ứng với PHP thuần / JS thuần là gì.
- Báo cáo gồm: **giao diện**, **chức năng**, **kiểm thử**.
- Thiết kế trên Figma trước, rồi code giao diện bằng React theo design system.
- Phần kiểm thử: test plan, test case, bug report, automation (Playwright TS theo Page Object) làm điểm cộng. **Không làm kiểm thử bảo mật** (đã bỏ ngày 2026-11-23 để giữ dự án đơn giản).
- Code môn Web là codebase gốc cho Chuyên đề và Đồ án, nên phải tuân theo nguyên tắc ở mục 7 (phân tầng, API JSON, migration SQL) ngay từ đầu.

---

## 7. Kiến trúc và quyết định kỹ thuật

### 7.1 Nguyên tắc cốt lõi: chỉ phát triển thêm, không sửa lại
Chuyên đề và Đồ án kế thừa trực tiếp sản phẩm của môn Web và môn DB. Yêu cầu: **khi sang giai đoạn sau, chỉ thêm chức năng mới, không phải sửa lại codebase cũ.**

**"Không sửa codebase cũ" ở đây nghĩa là không sửa logic và nghiệp vụ đã có**: luồng khám bệnh, quy tắc nghiệp vụ, cấu trúc dữ liệu, hợp đồng API, hành vi người dùng thấy. Các thay đổi kỹ thuật cần thiết cho việc **migrate PHP sang Java + Docker vẫn được thực hiện bình thường**, ví dụ: viết lại backend bằng Java, đổi cách cấu hình, đóng gói Docker, chuyển sang Flyway, đổi thư viện xác thực. Điều kiện là các thay đổi đó giữ nguyên nghiệp vụ, và bộ test ở mục 7.6 chứng minh được điều này.

Phạm vi thực tế của nguyên tắc này:

| Thành phần | Giữ nguyên khi sang giai đoạn sau? | Cách đảm bảo |
|---|---|---|
| Database schema + dữ liệu | Có | Chỉ thêm (additive migration); thiết kế sẵn điểm mở rộng cho giai đoạn 2 (mục 7.3) |
| Hợp đồng API (endpoint, JSON) | Có | Version `/api/v1`, chỉ thêm endpoint/field, không đổi ý nghĩa cái cũ (mục 7.4) |
| Frontend web (React) | Có | Ứng dụng React độc lập, chỉ giao tiếp qua JSON API, không phụ thuộc Laravel (mục 7.5) |
| Backend PHP | Nghiệp vụ giữ nguyên; **code được viết lại bằng Java** (thay đổi do migrate, được phép) | Phân tầng để việc viết lại là dịch cùng nghiệp vụ, và dùng bộ test tự động để chứng minh hành vi không đổi (mục 7.6) |

Nói cách khác: việc chuyển PHP sang Java là thay đổi kỹ thuật được phép, nhưng **không được kéo theo sửa nghiệp vụ, database schema và frontend**.

**Checklist bắt buộc cho mọi đề xuất thiết kế ở giai đoạn 1** (Claude phải tự kiểm tra trước khi trả lời):
1. Khi thêm theo dõi từ xa, người trực, app bệnh nhân, escalation, RAG (mục 4.2), phần này có phải **sửa** không, hay chỉ cần **thêm**?
2. Thêm vai trò/trạng thái/loại mới có cần sửa code hoặc ALTER bảng không? (Đúng ra chỉ cần INSERT dữ liệu.)
3. Phần này có dịch sang Java (Spring Boot) được không?
4. Có giữ được sự đơn giản cho người mới học không?

Nếu câu trả lời là "phải sửa", đổi thiết kế ngay ở giai đoạn 1.

### 7.2 Môi trường giai đoạn 1
- Môi trường (chốt 2026-12-15): **backend và database chạy bằng Docker** (`compose.yaml` ở thư mục gốc), frontend React và Playwright chạy trên máy. Máy mỗi người chỉ cần **Docker Desktop** (Windows dùng WSL 2), **Node.js (bản LTS)**, **Git**; không cần cài XAMPP, PHP, Composer.

| Service | Image | Cổng trên máy | Vai trò |
|---|---|---|---|
| `app` | build từ `docker/php/Dockerfile` (`php:8.4-cli` + `pdo_mysql`, `zip`, `intl`, `opcache` + Composer 2) | 8000 | Chạy `php artisan serve`; mọi lệnh `composer`, `php artisan` chạy trong container này (`docker compose exec app ...`) |
| `mysql` | `mysql:8.4` | 3306 | Database `utf8mb4_unicode_ci`, múi giờ `+07:00`; dữ liệu giữ trong volume `mysql-data` |
| `phpmyadmin` | `phpmyadmin:5` | 8081 | Xem và chạy SQL bằng giao diện web |

- Tên database, tài khoản, mật khẩu MySQL đọc từ `.env` của Laravel (`DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, thêm `DB_ROOT_PASSWORD`), Docker Compose tự đọc file này. Trong container `app`, `DB_HOST=mysql`.
- Frontend (`npm run dev`) và Playwright chạy trên máy, gọi `http://127.0.0.1:8000` như cũ, nên không đổi gì ở `frontend/` và `e2e/`.
- Lý do (2026-12-15): dự án được phép dùng Docker. Cả nhóm có cùng PHP và MySQL, hết lỗi lệch phiên bản PHP, `PATH`, `php.ini` trên từng máy; database là MySQL 8.4 giống CI, không còn khác biệt MariaDB của XAMPP; làm quen Docker trước Đồ án.
- Lưu ý Windows: thư mục dự án nằm trên ổ Windows thì Laravel trong Docker chạy chậm hơn (mỗi request đọc nhiều file qua lớp chia sẻ). Chấp nhận được khi phát triển; nếu quá chậm thì chuyển repo vào trong WSL 2.
- Backend: **Laravel 13**, chỉ làm API. **Giữ nguyên Laravel 13 suốt giai đoạn 1–2**. Laravel 13 hỗ trợ PHP 8.3–8.5; hết sửa lỗi Q3/2027, hết vá bảo mật 17/3/2028, đủ cho Chuyên đề và Đồ án trước khi chuyển sang Java. Ngày 2026-12-02 đổi từ Laravel 12 sang 13: trang tải XAMPP chính thức không còn bản PHP 8.2 (chỉ còn 8.3.37, 8.4.28, 8.5.13), nên lý do chọn Laravel 12 (quyết định 2026-11-23) không còn; Laravel 12 hết vá bảo mật 24/2/2027, sớm hơn lúc xong Chuyên đề và Đồ án.
- `composer.json` khóa `config.platform.php = 8.4.0`, nên máy có PHP 8.5 vẫn cài ra cùng bộ thư viện tương thích PHP 8.4.
- Chạy dự án bằng `docker compose up -d` (container `app` chạy `php artisan serve` ở cổng 8000).
- Truy cập DB qua Eloquent / Query Builder của Laravel (bên dưới là PDO với prepared statement) và gọi stored procedure khi quy tắc do DB giữ (mục 7.3).
- Cấu hình bí mật (DB, API key) nằm trong `.env`, không commit; commit `.env.example`.
- Database ở máy dev và CI đều là **MySQL 8.4**. Viết SQL theo cú pháp MySQL 8 (ví dụ không `DISTINCT` + `ORDER BY` cột không có trong `SELECT`).

### 7.3 Database: quy tắc mở rộng không phá vỡ
- **Migration chỉ thêm**: thêm bảng, thêm cột cho phép NULL hoặc có DEFAULT, thêm index. Không đổi tên, không xóa, không đổi kiểu cột đã dùng. Nếu buộc phải thay, thêm cột mới và giữ cột cũ.
- **File SQL đánh số là nguồn chính của schema** (`database/sql/V1__init.sql`, `V2__catalogs.sql`, ...), gồm cả bảng, ràng buộc, SP, trigger, function, view. File đã chạy thì không sửa nữa; thay đổi tiếp theo là file mới. Không sửa schema bằng tay trên phpMyAdmin. SP/trigger viết với `DELIMITER $$` như trong phpMyAdmin; `App\Support\SqlFileRunner` tự tách câu lệnh. Giai đoạn Java dùng lại nguyên các file này với **Flyway**.
- **Migration của Laravel chỉ là lớp bọc**: mỗi file migration Laravel chỉ chạy đúng một file `.sql` tương ứng (`SqlFileRunner::run('V1__init.sql')`), không định nghĩa bảng bằng Schema Builder. Lý do: Flyway không đọc được migration PHP, và SP/trigger của môn DB vốn phải viết bằng SQL.
- **Bảng hệ thống của Laravel** (`migrations`, `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `personal_access_tokens`, `password_reset_tokens`) tạo bằng migration mặc định của Laravel, **không nằm trong `database/sql/`, không đưa vào ERD và báo cáo môn DB**. Bỏ migration bảng `users` mặc định; đăng nhập dùng bảng `accounts`.
- **Quy tắc dùng Eloquent**:
  - Model chỉ khai báo bảng, quan hệ, kiểu dữ liệu (`casts`), `$fillable`, `SoftDeletes` khi có `deleted_at`.
  - Không đặt nghiệp vụ trong Model event/Observer, nhất là không làm lại việc mà trigger đã làm.
  - **Không có tầng Repository** (bỏ ngày 2026-11-23): Service dùng Eloquent trực tiếp cho CRUD; quy tắc do DB giữ thì Service gọi stored procedure (`DB::select('CALL sp_...(?, ?)', [...])`).
  - Lỗi do trigger/SP chủ động báo (`SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '<MÃ_LỖI>: <mô tả>'`, mã lỗi đứng đầu để backend tách ra) được `ApiExceptionRenderer` chuyển thành response lỗi 409 kèm `code`, không để lộ lỗi SQL ra giao diện.
- **Bảng danh mục thay cho ENUM** với mọi thứ có thể tăng thêm: vai trò, quyền, loại lượt khám, trạng thái, loại tài liệu, mức cảnh báo. Thêm giá trị mới là INSERT, không phải ALTER.
- **Phân quyền theo permission, không theo tên vai trò**: code kiểm tra quyền `visit.manage`, không kiểm tra `role == 'Lễ tân'`. Thêm vai trò Người trực, Bệnh nhân ở giai đoạn 2 chỉ là thêm dữ liệu.
- **12 mã quyền giai đoạn 1** (chốt ngày 2026-11-23, mỗi nhóm chức năng một mã):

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

- **Phân quyền có hai tầng, không gộp làm một**:
  - *Tầng ứng dụng*: bảng `roles`, `permissions`, `role_permissions`, `account_roles`; backend kiểm tra quyền của người đăng nhập bằng middleware `permission:<mã>`. Ứng dụng kết nối DB bằng một tài khoản MySQL riêng cho app.
  - *Tầng DB*: tài khoản/role MySQL với `GRANT` theo bảng/SP, phục vụ yêu cầu "Phân quyền" của môn DB (người dùng trực tiếp truy cập DB như admin, người báo cáo chỉ được đọc...).
- **Tài khoản đăng nhập tách khỏi hồ sơ**: bảng `accounts` dùng chung cho mọi người đăng nhập. `staff` liên kết tới `accounts`; `patients` có `account_id` cho phép NULL (giai đoạn 1 để NULL, giai đoạn 2 bệnh nhân đăng nhập app thì điền vào).
- **Bệnh án không chỉ gắn với khám tại chỗ**: `visits` có `visit_type_id`. Giai đoạn 1 chỉ có loại "khám tại chỗ" (`on_site`); giai đoạn 2 thêm loại "xử lý cảnh báo từ xa" để bước "Ghi vào bệnh án" trong luồng cảnh báo dùng lại đúng cấu trúc bệnh án hiện có.
- **Nhật ký dạng tổng quát**: `access_logs(account_id, action, entity_type, entity_id, detail, ip_address, created_at)`, ghi được cho cả các bảng giai đoạn 2 mà không sửa cấu trúc.
- **Thời gian thống nhất theo giờ Việt Nam (`+07:00`)**: Laravel (`APP_TIMEZONE=Asia/Ho_Chi_Minh`, kết nối DB `'timezone' => '+07:00'`) và MySQL cấu hình cùng múi giờ, lưu `DATETIME`. Việt Nam không có giờ mùa hè nên không cần UTC; lưu giờ địa phương giúp truy vấn "hàng đợi hôm nay", SP và report đơn giản hơn. Rule engine và escalation 2 phút / 3 phút ở giai đoạn 2 dùng cùng quy ước này.
- **Số thứ tự không được trùng**: ràng buộc `UNIQUE (doctor_id, visit_date, queue_number)`, cấp số trong SP có transaction. Hai lễ tân tạo lượt khám cùng lúc là một test case bắt buộc.
- **Bệnh án đã khóa không sửa, chỉ bổ sung**: chỉnh sửa sau khi khóa đi vào bảng `record_addenda`. Bước "Ghi vào bệnh án" sau khi xử lý cảnh báo ở giai đoạn 2 cũng dùng cơ chế này hoặc lượt khám loại "xử lý cảnh báo từ xa", không phải mở khóa bệnh án cũ.
- **SP/trigger/function cho môn DB**: trigger chỉ dùng cho ràng buộc toàn vẹn ổn định. Không nhồi nghiệp vụ dễ thay đổi vào trigger vì khó sửa, khó test. Mọi SP/trigger/function có tài liệu: mục đích, đầu vào, đầu ra, nơi gọi.
- **Mỗi quy tắc nghiệp vụ chỉ nằm ở một nơi**, không viết trùng trong cả trigger lẫn PHP:

| Quy tắc | Nơi giữ | Cách |
|---|---|---|
| Không sửa bệnh án đã khóa | DB | Trigger |
| Số thứ tự không trùng, cấp số đúng | DB | UNIQUE + SP (backend gọi SP) |
| Không trùng lượt khám đang mở trong ngày | DB | Trigger |
| Mã bệnh nhân duy nhất, CCCD duy nhất (nếu có) | DB | UNIQUE |
| Phát hiện hồ sơ nghi trùng khi thêm bệnh nhân | Backend | Service truy vấn và trả danh sách nghi trùng cho giao diện |
| Thứ tự hàng đợi (ưu tiên trước, rồi số thứ tự) | DB | Câu truy vấn/SP lấy hàng đợi |
| Tồn kho luôn khớp phiếu nhập/xuất, không âm | DB | Trigger trên bảng phiếu kho |
| Cấp phát thuốc theo lô hạn gần nhất (FEFO) | DB | SP dùng cursor (backend gọi SP) |
| Lượt khám sang "Chờ thanh toán" khi khóa bệnh án | DB | Trigger (trưởng nhóm) |
| Lượt khám hoàn tất khi đã thanh toán | DB | Trigger (trưởng nhóm) |
| Ghi nhật ký thay đổi dữ liệu y tế | DB | Trigger |
| Ghi nhật ký đăng nhập, thao tác người dùng | Backend | `AccessLogService` ghi vào `access_logs` |
| Kiểm tra quyền người dùng | Backend | Middleware `permission:<mã>` theo `permissions` |
| Cảnh báo dị ứng, cảnh báo thiếu tồn khi kê đơn | Backend | Service gọi function DB để kiểm tra, trả cảnh báo cho giao diện |
| Kiểm tra dữ liệu nhập (định dạng, bắt buộc) | Backend | FormRequest |
| Chuyển trạng thái lượt khám theo luồng | Backend | Service (trừ "Chờ thanh toán", "Hoàn tất" do trigger) |

### 7.4 Backend Laravel: thêm module mới, không sửa module cũ
- Laravel **chỉ làm API JSON** (`routes/api.php`), không dùng Blade để render giao diện.
- Phân tầng rõ ràng, đủ để khi viết lại bằng Spring Boot chỉ là dịch:

| Laravel | Vai trò | Spring Boot tương ứng |
|---|---|---|
| `Http/Controllers/Api/V1/<Module>/*Controller` | Nhận request, gọi service, trả JSON | `@RestController` |
| `Http/Requests/<Module>/*Request` (FormRequest) | Kiểm tra dữ liệu vào | DTO + Bean Validation |
| `Http/Resources/<Module>/*Resource` | Định dạng JSON trả ra | Response DTO |
| `Services/<Module>/*Service` | Nghiệp vụ, transaction, truy vấn Eloquent, gọi SP | `@Service` + Repository (tách khi chuyển Java) |
| `Models/*` (Eloquent) | Ánh xạ bảng, quan hệ | `@Entity` (JPA) |
| `Http/Middleware/EnsurePermission` (`permission:<mã>`) | Xác thực, phân quyền | Spring Security |
| Seeders + Factories | Dữ liệu mẫu | Script seed / Flyway |
| Scheduler, Queue | Tác vụ định kỳ, chạy nền | `@Scheduled`, hàng đợi |

```
repo/                           # thư mục gốc dự án Laravel
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/V1/<Module>/
│   │   ├── Requests/<Module>/
│   │   ├── Resources/<Module>/
│   │   └── Middleware/         # EnsurePermission
│   ├── Services/<Module>/
│   ├── Models/
│   ├── Support/                # SqlFileRunner
│   └── Exceptions/             # chuyển lỗi SP/trigger thành response lỗi chuẩn
├── config/
├── database/
│   ├── sql/                    # V1__init.sql, V2__... — NGUỒN CHÍNH của schema (mục 7.3)
│   ├── migrations/             # migration Laravel: mỗi file chỉ chạy một file .sql
│   ├── factories/
│   ├── seeders/                # dữ liệu mẫu (mục 7.10)
│   └── dumps/                  # file .sql xuất sẵn cho người không cài Laravel
├── routes/
│   ├── api.php                 # tiền tố /api/v1, chỉ include file route của từng module
│   └── api/v1/<module>.php
├── public/
│   ├── index.php               # của Laravel
│   └── app/                    # bản build của frontend (sinh tự động, không sửa tay, không commit)
├── frontend/                   # mã nguồn React (mục 7.5)
├── e2e/                        # Playwright TS: API test + E2E theo Page Object — chạy lại được trên Java
├── docs/  design/  .github/    # mục 7.9
├── .env.example
└── README.md
```
- **Module** (dùng làm tên thư mục con trong mỗi tầng và tên file route): `Patients`, `Appointments`, `Visits`, `VitalSigns`, `MedicalRecords`, `Prescriptions`, `Pharmacy` (kho thuốc, cấp phát), `Billing`, `Reports`, `Notifications`, `Admin`, `Auth`.
- Giai đoạn 2 thêm module mới (`Alerts`, `Devices`, `Documents`, `Rag`...): thêm thư mục và file route mới, chỉ thêm một dòng include trong `routes/api.php`; không sửa module cũ.
- **API JSON** có tiền tố `/api/v1/...`. Chỉ thêm endpoint/field; không đổi tên hay ý nghĩa field cũ. Định dạng response và lỗi thống nhất cho mọi endpoint (qua API Resource và `ApiExceptionRenderer`).
- **Response lỗi** luôn có `message` (câu tiếng Việt hiển thị được cho người dùng) và `code` (mã lỗi nghiệp vụ, ví dụ `QUEUE_NUMBER_CONFLICT`, `RECORD_LOCKED`); lỗi 422 có thêm `errors` (theo từng field, đúng định dạng mặc định của Laravel). Mã lỗi nền tảng đã chốt: `UNAUTHENTICATED` (401), `FORBIDDEN` (403), `ACCOUNT_DISABLED` (403), `NOT_FOUND` (404), `CSRF_TOKEN_MISMATCH` (419), `VALIDATION_ERROR` (422), `INVALID_CREDENTIALS` (422), `SERVER_ERROR` (500), `CANNOT_LOCK_SELF` (409, quản trị viên tự khóa hoặc tự đổi vai trò của mình); mã do SP/trigger báo trả 409. Danh sách đầy đủ ghi trong `docs/api/errors.yaml`.
- **Danh mục trả về cho frontend** luôn có `code` và `name` (mục 7.7) để giao diện hiển thị nhãn từ `name` và ánh xạ màu/biểu tượng theo `code`.
- **Tài liệu API theo chuẩn OpenAPI** trong `docs/api/`, viết song song với code: `openapi.yaml` là mục lục, `<module>.yaml` chứa API và kiểu dữ liệu của từng module, `errors.yaml` chứa mã lỗi, `common.yaml` chứa phần dùng chung. Dùng cho ba việc: frontend biết gọi gì, viết API test Playwright, và làm hợp đồng khi viết lại bằng Java.
- **Xác thực bằng Laravel Sanctum**: giai đoạn 1 dùng chế độ SPA (cookie session + CSRF) cho web; giai đoạn 2 app bệnh nhân dùng API token của Sanctum, thêm bên cạnh, không sửa chức năng cũ. Model đăng nhập là `Account` (bảng `accounts`), cấu hình lại auth provider thay cho `User`. Không giới hạn số lần đăng nhập sai (bỏ ngày 2026-11-23).
- **Cấu hình không hardcode**: mọi thứ đọc từ `.env` / `config/`. Khi sang Docker chỉ cần truyền biến môi trường.
- Mật khẩu hash bằng BCrypt (mặc định của Laravel); Spring Security đọc được cùng định dạng nên tài khoản cũ dùng tiếp sau migrate.
- **Viết code an toàn** (quy ước code, không có test riêng): truy vấn qua Eloquent / Query Builder / `DB::select` có tham số ràng buộc, không ghép dữ liệu người dùng vào chuỗi SQL; mọi endpoint cần đăng nhập đều có middleware quyền.
- Các tác vụ chạy nền ở giai đoạn 2 (rule engine, hẹn giờ escalation, gửi Telegram) là phần thêm mới, không đụng tới luồng khám bệnh của giai đoạn 1.

### 7.5 Frontend React
**Công nghệ**: React + Vite + TypeScript (`strict: true`), React Router, **Recharts** cho biểu đồ (sinh hiệu, dashboard, report). Giữ bộ công cụ tối thiểu, không thêm thư viện quản lý state phức tạp (Redux...) khi chưa thật sự cần. State dùng `useState`, `useReducer`, Context cho dữ liệu dùng chung (đăng nhập, quyền).

**Không dùng thư viện UI/CSS dựng sẵn** (Tailwind, Bootstrap, MUI, Ant Design, styled-components): giao diện theo design system riêng của designer. CSS thuần + CSS variables, mỗi component một file `.css` cùng tên đặt cạnh file `.tsx`; class `kebab-case` bắt đầu bằng tên component (`.queue-card`, `.queue-card-header`), trạng thái dùng tiền tố `is-` (`.is-active`); không `!important`, không style theo `id`, không style inline trừ giá trị động. Component dùng named export, không `export default`.

**Không dùng** (vì phá nguyên tắc "frontend giữ nguyên khi lên Java"):
- **Inertia** (starter kit React của Laravel dùng Inertia): làm frontend phụ thuộc vào Laravel.
- **Next.js** hoặc render phía server: thêm một server nữa, không cần cho dự án này.
- Blade của Laravel để render giao diện.

**Cách chạy**
- Phát triển: `npm run dev` (Vite) song song với `php artisan serve`. Cấu hình proxy của Vite chuyển `/api` và `/sanctum` sang Laravel, để frontend và API cùng một origin và cookie đăng nhập Sanctum hoạt động.
- Bản chạy demo/nộp bài: `npm run build`, kết quả đặt vào `public/app/` của Laravel; Laravel phục vụ file tĩnh này. Khi lên Java + Docker, bản build này được phục vụ bởi Nginx hoặc Spring Boot mà không sửa code React.
- Ứng dụng chạy dưới đường dẫn `/app`: Vite đặt `base: '/app/'`, React Router đặt `basename="/app"`. Laravel có route fallback trả `public/app/index.html` cho mọi đường dẫn con của `/app` (để tải lại trang ở route con không bị 404).

**Cấu trúc**
```
frontend/
├── src/
│   ├── api/                # client.ts: gọi API dùng chung (base URL, CSRF, xử lý lỗi chuẩn); <module>.ts cho từng module
│   ├── assets/icons/       # icon SVG, tên kebab-case (icon-bell.svg)
│   ├── components/ui/      # component dùng chung theo design system: Button, Input, Table, Alert, Badge, Spinner, EmptyState, Pagination...
│   ├── features/<module>/  # màn hình và component riêng của từng module (patients, visits, pharmacy...)
│   ├── hooks/              # useAuth, usePermission, useApiData (tải dữ liệu), usePolling (tự làm mới)
│   ├── layouts/            # AppLayout (menu theo quyền), PrintLayout
│   ├── routes/             # routeTable.ts (khai báo route + menu), RequireAuth, RequirePermission
│   ├── styles/             # tokens.css (design tokens), base.css, print.css
│   ├── types/              # kiểu dữ liệu TypeScript khớp với API
│   └── utils/              # format.ts: định dạng ngày, giờ, tiền (một nơi duy nhất)
└── vite.config.ts
```
Thư mục trong `features/` dùng tên module chữ thường, `kebab-case`: `patients`, `appointments`, `visits`, `vital-signs`, `medical-records`, `prescriptions`, `pharmacy`, `billing`, `reports`, `notifications`, `admin`, `auth`.

- **Mọi lời gọi API đi qua `src/api/`**, component không gọi `fetch` trực tiếp (ESLint chặn). Đổi backend sang Java chỉ ảnh hưởng tới cấu hình base URL (hoặc không đổi gì nếu giữ cùng đường dẫn).
- **Hợp đồng của `src/api/client.ts`** (thuộc nền tảng chung, làm một lần cho cả nhóm; sửa phải qua review):
  ```ts
  apiGet<T>(path: string, params?: Record<string, string | number | boolean | undefined>, signal?: AbortSignal): Promise<T>
  apiPost<T>(path: string, body?: unknown): Promise<T>
  apiPut<T>(path: string, body?: unknown): Promise<T>
  apiPatch<T>(path: string, body?: unknown): Promise<T>
  apiDelete<T>(path: string): Promise<T>

  class ApiError extends Error {
    status: number;                          // mã HTTP
    code: string;                            // mã lỗi nghiệp vụ (field `code` của response lỗi, mục 7.4)
    fieldErrors?: Record<string, string[]>;  // field `errors` của lỗi 422
  }
  ```
  `client.ts` tự lo base URL, cookie Sanctum + CSRF, chuyển mọi lỗi về `ApiError`, chuyển về trang đăng nhập khi gặp 401.
- **Không có chế độ mock** (bỏ ngày 2026-11-23): bảng và dữ liệu mẫu đã có từ nền tảng; thành viên A và B làm API của mình trước rồi làm màn hình; trưởng nhóm làm API trước khi designer code màn hình. Màn hình luôn gọi API thật.
- **Tải dữ liệu cho màn hình** dùng hook `useApiData(key, loader)`: tự có trạng thái đang tải / lỗi / dữ liệu, đổi `key` thì tải lại và hủy request cũ (mẫu: `features/admin/StaffListPage.tsx`).
- **Danh mục không hardcode**: danh sách lựa chọn lấy từ API; màu/nhãn theo trạng thái nằm trong một bảng ánh xạ duy nhất theo `code`, luôn có giá trị mặc định cho mã chưa biết (giai đoạn 2 thêm trạng thái mới không làm hỏng giao diện).
- **Frontend không giữ nghiệp vụ**: không tự sắp xếp hàng đợi, tính tiền, kiểm tra dị ứng/tồn kho, so trùng hồ sơ; chỉ hiển thị kết quả backend trả về (bảng "Mỗi quy tắc chỉ nằm ở một nơi", mục 7.3).
- **Thời gian**: frontend không tự cộng/trừ múi giờ; định dạng `dd/MM/yyyy`, `dd/MM/yyyy HH:mm` (24 giờ), tiền `Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })`; tất cả nằm trong `utils/format.ts`. Hiển thị `patient_code`, không bao giờ hiển thị `id`.
- **Route giai đoạn 1** (tương đối với `/app`, khai báo trong `src/routes/routeTable.ts`):

| Màn hình | Route | Mã quyền | Phần (người làm màn hình) |
|---|---|---|---|
| Đăng nhập | `/login` | | Nền tảng (đã có) |
| Tìm / thêm bệnh nhân | `/patients`, `/patients/new` | `patient.manage` (tìm: thêm `patient.view`) | 3 – thành viên A |
| Lịch sử bệnh nhân | `/patients/:patientId/history` | `patient.view`, `patient.manage` | 2 – designer |
| Lịch hẹn, check-in | `/appointments` | `appointment.manage` | 4 – thành viên B (API check-in: trưởng nhóm) |
| Tạo lượt khám, hàng đợi hôm nay (lễ tân) | `/visits/new`, `/visits/today` | `visit.manage` | 2 – designer |
| Hàng đợi khám (bác sĩ) | `/doctor/queue` | `medical_record.manage` | 2 – designer |
| Khám bệnh (sinh hiệu → bệnh án → ICD-10 → kê đơn → khóa) | `/visits/:visitId/exam` | `medical_record.manage` | 2 – designer |
| Thu phí, hóa đơn | `/billing/invoices` | `billing.manage` | 2 – designer |
| Cấp phát thuốc | `/pharmacy/dispense` | `pharmacy.dispense` | 2 – designer |
| Danh mục thuốc, kho thuốc | `/pharmacy/drugs`, `/pharmacy/stock` | `pharmacy.manage` | 4 – thành viên B |
| Tổng quan (dashboard) | `/admin/dashboard` | `report.view` | 2 – designer |
| Chuyên khoa, dịch vụ khám | `/admin/specialties`, `/admin/services` | `catalog.manage` | 3 – thành viên A |
| Nhân viên và quyền, nhật ký truy cập | `/admin/staff`, `/admin/access-logs` | `staff.manage` | Nền tảng (đã có) |
| Báo cáo thống kê | `/reports` | `report.view` | 2 – designer |
| Trang in | `/print/visits/:id`, `/print/prescriptions/:id`, `/print/invoices/:id` | theo màn hình gốc | 2 – designer |

  Màn hình của designer gọi API do trưởng nhóm (phần 1) viết; màn hình của thành viên A và B gọi API do chính họ viết.
  Route được chặn theo **mã quyền** (`RequirePermission`), không theo tên vai trò. Thêm màn hình mới chỉ thêm một dòng trong `routeTable.ts` và một dòng trong map `PAGES` của `AppRoutes.tsx`.
- **Kiểu dữ liệu TypeScript** trong `src/types/` khớp với `docs/api/openapi.yaml`.
- **Mỗi module là một thư mục trong `features/`**. Giai đoạn 2 thêm `features/alerts`, `features/devices`... không sửa module cũ.
- **Menu và route sinh theo quyền** người dùng lấy từ API (`usePermission`), để thêm vai trò/màn hình mới không phải sửa từng trang. Ẩn nút trên giao diện chỉ để tiện dùng; kiểm tra quyền thật vẫn ở backend.
- **Design system**: designer định nghĩa màu, chữ, khoảng cách trên Figma → chuyển thành CSS variables trong `styles/` và bộ component trong `components/ui/`. Màn hình chỉ lắp ghép từ component có sẵn, không tự đặt màu/cỡ chữ riêng.
- **Quy ước Figma**: page `00 Cover`, `01 Design Tokens`, `02 Components`, `10 Lễ tân`, `11 Bác sĩ`, `12 Quản trị viên`, `13 Chung`, `20 Prototype`, `99 Archive`. Frame màn hình đặt tên `<F-xx> <Tên màn hình> / <Trạng thái>`. Tên component Figma trùng tên component React; tên variant property trùng tên prop (`variant=primary`, `size=md`). Figma Variables đặt tên `nhóm/tên`, chuyển thành CSS variable bằng cách đổi `/` thành `-` (`color/primary` → `--color-primary`). Khoảng cách bội số 4px, dùng Auto Layout. Frame chuẩn: máy tính 1440 × 900, máy tính bảng 1024 × 768. Mỗi màn hình vẽ đủ trạng thái: mặc định, đang tải, rỗng, lỗi và các trạng thái nghiệp vụ. Chi tiết ở `docs/FRONTEND_GUIDE.md`.
- **Component trong `components/ui/`** không gọi API, không biết nghiệp vụ, nhận prop `testId` gắn vào phần tử chính.
- **Cập nhật định kỳ** (hàng đợi khám của bác sĩ, hàng đợi hôm nay của lễ tân, chuông thông báo) dùng chung hook `usePolling`; giai đoạn 2 màn hình trực cảnh báo dùng lại hook này.
- **In ấn** (phiếu khám, đơn thuốc, hóa đơn): trang riêng dùng `PrintLayout` và CSS `@media print`.
- **Viết code an toàn** (quy ước code): không dùng `dangerouslySetInnerHTML` (ESLint chặn), không lưu mật khẩu/token vào `localStorage`.
- **Hỗ trợ kiểm thử**: phần tử người dùng thao tác (nút, ô nhập, dòng trong bảng) có nhãn/tên rõ ràng (role, label) và thuộc tính `data-testid` theo quy ước ở mục 12.4, để Playwright chọn phần tử ổn định, không phụ thuộc class CSS.
- Giao diện ưu tiên màn hình máy tính (phòng khám dùng máy tính), vẫn hiển thị được trên máy tính bảng.

### 7.6 Kiểm thử là lưới an toàn cho việc migrate
- **Chỉ dùng Playwright** (TypeScript) trong `e2e/` (bỏ PHPUnit ngày 2026-11-23): bộ duy nhất chạy lại được với backend Java để chứng minh nghiệp vụ không đổi.
- Viết **API test tự động** (Playwright `request`) cho mọi endpoint giai đoạn 1.
- Viết **E2E test** cho luồng đầu-cuối của một lượt khám (lễ tân → bác sĩ → lễ tân) (trưởng nhóm viết, dùng lại page object của cả nhóm).
- Khi chuyển sang Java, chạy **nguyên bộ test đó** với backend Java. Pass hết nghĩa là hành vi cũ không bị hỏng. Đây cũng là nội dung báo cáo kiểm thử của môn Web.
- Khi thêm chức năng giai đoạn 2, chạy lại bộ test giai đoạn 1 để chứng minh không sửa hỏng phần cũ (regression).
- **Không làm kiểm thử bảo mật** (SQL injection, XSS, CSRF, giới hạn đăng nhập sai) — bỏ ngày 2026-11-23 để giữ dự án đơn giản. Test phân quyền (gọi API không có quyền → 403, chưa đăng nhập → 401) vẫn giữ vì là kiểm thử chức năng.
- Test case bắt buộc phải có: hai lễ tân tạo lượt khám cùng lúc không trùng số; sửa bệnh án đã khóa bị chặn; cấp phát thuốc trừ đúng lô theo hạn dùng; kê thuốc bệnh nhân dị ứng hiện cảnh báo; thêm hồ sơ trùng hiện cảnh báo.

**Quy ước Playwright — mô hình Page Object** (chi tiết ở `docs/TEST_GUIDE.md`)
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
- **Page object để riêng, test case để riêng**: locator là `private readonly` trong page class (kế thừa `BasePage`), class chỉ công khai method thao tác và method lấy dữ liệu; đường dẫn API chỉ nằm trong `apis/`; file trong `tests/` chỉ gọi method và viết assert. Page object và API object không chứa `expect`.
- **Chỉ đi qua API và giao diện**, không truy cập trực tiếp DB, không gọi code PHP. Nhờ vậy bộ test chạy lại nguyên vẹn với backend Java chỉ bằng cách đổi `E2E_BASE_URL`.
- **Thứ tự chọn phần tử**: `getByRole` → `getByLabel` → `getByPlaceholder` → `getByText` → `getByTestId` (chỉ khi không còn cách nào khác). Không dùng class CSS, XPath, cấu trúc DOM. Chữ hiển thị lấy từ `e2e/locales/vi.json`, không viết cứng trong page object.
- **Project**: `api`, `chromium-desktop` (1920 × 1080), `mobile-android`, `mobile-ios` (device profile). `npm test` và CI chạy `api` + `chromium-desktop`.
- **Tên test bắt đầu bằng mã test case**: `TC-VISIT-001: <tiêu đề>`, khớp bảng test case ở `docs/test-cases/<module>.md`. Tag: `@smoke` (luồng chính, chạy nhanh), `@concurrency`.
- **Dữ liệu test độc lập**: mỗi test tự tạo dữ liệu giả qua API (tên có hậu tố duy nhất), không phụ thuộc thứ tự chạy hay số dòng có sẵn; chỉ dùng dữ liệu seed cho danh mục và tài khoản test. Tài khoản test do seeder tạo; email khai báo trong `data/accounts.ts`, mật khẩu chung đọc từ `SEED_DEFAULT_PASSWORD` trong `e2e/.env.e2e`. Vai trò: `RECEPTIONIST`, `RECEPTIONIST_2` (cho test đồng thời), `DOCTOR`, `ADMIN`.
- **Kiểm tra API** theo mã HTTP, các field chính, và `code` của response lỗi (mục 7.4), không so khớp nguyên văn `message`.
- Cấu hình: `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`, reporter `html` + `junit` (CI lưu làm artifact; ảnh báo cáo HTML đưa vào `docs/evidence/web/`). Chạy toàn bộ trên CSDL vừa `migrate:fresh --seed`.

### 7.7 Quy ước Database
- Engine `InnoDB`, charset `utf8mb4`, collation `utf8mb4_unicode_ci` (tiếng Việt).
- Tên bảng/cột: `snake_case`, tiếng Anh, bảng số nhiều (`patients`, `visits`). Tên tiếng Việt chỉ dùng trong báo cáo/tân từ.
- Khóa chính `id` kiểu `BIGINT UNSIGNED AUTO_INCREMENT`. Khóa ngoại đặt tên `<bang_so_it>_id`.
- Mọi bảng nghiệp vụ có `created_at`, `updated_at`; bảng cần lưu vết có `created_by`.
- Giá trị phân loại dùng bảng danh mục (mục 7.3), không dùng ENUM. **Mọi bảng danh mục có `code`** (định danh ổn định, tiếng Anh `snake_case`, `UNIQUE`, code và SP dùng cột này), **`name`** (tên tiếng Việt hiển thị) và `sort_order` (thứ tự hiển thị). Không viết điều kiện theo `name` hay theo `id` của danh mục.
- Không xóa cứng dữ liệu y tế; dùng cờ trạng thái hoặc `deleted_at`.

### 7.8 Thực thể
Chi tiết cột: `docs/erd/schema.dbml` (khớp `database/sql/`).

**Giai đoạn 1**
- Tài khoản, tổ chức, danh mục (`V1`, `V2`): `accounts`, `roles`, `permissions`, `role_permissions`, `account_roles`, `specialties`, `staff`, `access_logs`; danh mục `priority_types`, `notification_types`, `appointment_statuses`, `visit_types`, `visit_statuses`, `vital_sign_types` (có `unit`), `vital_sign_sources`, `payment_methods`.
- Nghiệp vụ (`V4__clinical_tables.sql`):
  - Bệnh nhân: `patients` (`patient_code` duy nhất, CCCD duy nhất nếu có, `account_id` cho phép NULL), `patient_medical_histories` (tiền sử), `patient_allergies` (dị ứng, liên kết thuốc hoặc hoạt chất)
  - Thông báo: `notifications` (người nhận, loại, tiêu đề, nội dung, liên kết tới đối tượng `entity_type` + `entity_id`, đã đọc chưa)
  - Lịch hẹn: `appointments` (đặt trước và hẹn tái khám; check-in tạo lượt khám)
  - Lượt khám: `visits` (ngày, số thứ tự, bác sĩ, chuyên khoa, loại, trạng thái, `priority_type_id` cho phép NULL, `appointment_id` cho phép NULL)
  - Sinh hiệu: `vital_signs` (`patient_id`, `visit_id` cho phép NULL, loại, giá trị, nguồn, thời điểm đo)
  - Bệnh án: `medical_records` (theo lượt khám, `is_locked`, `locked_at`, `locked_by`), `record_addenda` (bổ sung sau khóa), `icd10_codes`, `record_diagnoses`
  - Thuốc và kho: `drugs` (danh mục, đơn giá, mức tồn tối thiểu), `drug_batches` (lô: số lô, hạn dùng, số lượng còn), `stock_movements` (phiếu nhập/xuất, liên kết lô)
  - Kê đơn: `prescriptions`, `prescription_items`
  - Thu phí: `services` (dịch vụ khám, đơn giá theo chuyên khoa), `invoices`, `invoice_items`

**Giai đoạn 2–3 (chỉ thêm, không sửa bảng cũ)**
- Thêm dữ liệu, không đổi cấu trúc: vai trò Người trực, Bệnh nhân vào `roles`; loại "xử lý cảnh báo từ xa" vào `visit_types`; nguồn "thiết bị từ xa", "bệnh nhân tự nhập" vào `vital_sign_sources`; quyền mới vào `permissions`.
- **Chỉ số từ xa dùng lại bảng `vital_signs`** (không tạo bảng chỉ số riêng). Chỉ thêm cột `device_id` cho phép NULL. Nhờ vậy biểu đồ sinh hiệu trong "Lịch sử bệnh nhân" tự hiển thị cả số đo tại phòng khám và số đo từ xa mà không sửa code cũ.
- Bảng mới: `devices`, `alert_levels`, `alert_rules`, `alerts`, `escalation_policies`, `escalation_steps`, `alert_notifications` (gửi qua kênh ngoài: Telegram, app), `duty_shifts`, `patient_doctor_assignments` (bác sĩ phụ trách), `patient_contacts` (người nhà, có cờ đồng ý nhận thông báo), `emergency_facilities`, `document_types`, `medical_documents`, `care_protocols`.
- Cho RAG (mục 7.11): `document_chunks` (đoạn văn bản cắt từ giấy tờ y tế/quy trình, kèm embedding nếu có), `llm_requests` (câu hỏi, câu trả lời, trích dẫn, model, số token, thời gian phản hồi, người hỏi).
- Cảnh báo hiển thị trên web: thêm loại vào `notification_types` và ghi vào `notifications` đã có.
- Bệnh nhân đăng nhập app: điền `patients.account_id` đã có sẵn.

**Quy ước dữ liệu của các bảng nghiệp vụ** (chốt 2026-12-26):
- `stock_movements.quantity` dương là phiếu nhập, âm là phiếu xuất; tồn của lô (`drug_batches.quantity_on_hand`) bằng tổng các phiếu, chỉ trigger được cập nhật.
- `invoices.paid_at` NULL là chưa thanh toán; `prescriptions.dispensed_at` NULL là chưa cấp phát; `notifications.read_at` NULL là chưa đọc.
- Dịch vụ khám chọn lúc lập hóa đơn. `invoice_items` chép lại tên và đơn giá tại thời điểm lập, nên đổi bảng giá không làm đổi hóa đơn cũ.
- `patients.gender` nhận `male`, `female`, `other` (ràng buộc `CHECK`, không có bảng danh mục).
- `patients.patient_code` sinh từ `id`, điền ngay sau khi thêm bệnh nhân, trong cùng transaction.
- Tiền là số đồng nguyên, `DECIMAL(12,0)`. Cột `*_by` trỏ tới `accounts`; `doctor_id` trỏ tới `staff`.

- SP, function, trigger (`V6`, `V7`): danh sách, tham số và mã lỗi ở `docs/BACKEND_GUIDE.md` mục 5.5.

Khi thêm hoặc sửa bảng, cập nhật luôn mục này và `docs/erd/schema.dbml`.

### 7.9 Quản lý code trên GitHub
- Một repo chung cho cả code, SQL và tài liệu:
```
repo/
├── docs/
│   ├── PROJECT_CONTEXT.md  # file này
│   ├── BACKEND_GUIDE.md    # ngữ cảnh tự đủ khi làm BE/DB (mục 3)
│   ├── FRONTEND_GUIDE.md   # ngữ cảnh tự đủ khi làm FE (mục 3)
│   ├── TEST_GUIDE.md       # ngữ cảnh tự đủ khi làm kiểm thử (mục 3)
│   ├── REPORT_GUIDE.md     # ngữ cảnh tự đủ khi viết báo cáo (mục 3)
│   ├── erd/                # ERD dạng mã (DBML)
│   ├── api/                # tài liệu API: openapi.yaml (mục lục), <module>.yaml, errors.yaml, common.yaml
│   ├── features/           # mô tả từng chức năng, viết một lần, dùng lại cho báo cáo Web và DB
│   ├── test-cases/         # bảng test case theo module (<module>.md, mẫu B mục 12.3)
│   └── evidence/           # minh chứng, chia theo môn
│       ├── db/             # ảnh kết quả SP/trigger/function/cursor/report, backup/restore...
│       └── web/            # ảnh giao diện, kết quả test, Playwright report, CI
├── design/                 # link Figma, ảnh export giao diện
├── .github/workflows/      # CI (xem bên dưới)
├── app/ config/ database/ routes/ public/ frontend/ e2e/   # như mục 7.4
├── .env.example            # mẫu cấu hình; .env thật không commit
├── .gitignore
├── compose.yaml            # Docker: app (PHP 8.4), mysql (8.4), phpmyadmin
├── docker/php/Dockerfile   # image PHP cho service app
└── README.md               # hướng dẫn cài đặt từng bước
```
- `main` luôn chạy được. Làm việc trên nhánh riêng (`feature/...`, `docs/...`), mở Pull Request, **người dùng review và merge**.
- Thành viên không biết code chỉ sửa trong `docs/` và `design/`; có thể sửa trực tiếp trên giao diện web GitHub rồi mở Pull Request.
- File `.env` (mật khẩu DB, API key) không commit; commit `.env.example` để mọi người tự sao chép.
- **README cài đặt** viết cho người không biết code, từng bước: cài Docker Desktop, Node.js, Git → sao chép `.env.example` thành `.env` → `docker compose up -d --build` → `docker compose exec app composer install` → `docker compose exec app php artisan key:generate` → `docker compose exec app php artisan migrate --seed` → build frontend → cài Playwright → mở `http://127.0.0.1:8000/app`. Thành viên chỉ cần xem giao diện để chụp màn hình/kiểm thử thủ công thì làm theo đúng các bước này, không cần chạy Vite.
- `.gitignore` bỏ qua `.env`, `vendor/`, `node_modules/`, `public/app/` (bản build), `frontend/.env.local`, `e2e/playwright/.auth/`, `e2e/.env.e2e`, `playwright-report/`, `test-results/`.
- Thành viên chỉ cần xem/chạy SQL (nhóm môn DB) không phải cài Laravel: import file trong `database/dumps/` bằng phpMyAdmin.
- Giao việc và theo dõi tiến độ bằng sheet "Kế hoạch chia việc môn Web" (trang Task, Tiến độ); bug tìm được khi kiểm thử ghi thành GitHub Issue (cũng là minh chứng cho báo cáo kiểm thử).
- Tạo sẵn **mẫu trên GitHub** khớp với mục 12.3: `.github/ISSUE_TEMPLATE/bug_report.md`, `.github/ISSUE_TEMPLATE/task.md`, `.github/PULL_REQUEST_TEMPLATE.md`. Như vậy định dạng được giữ ngay cả khi không dùng AI.
- Không commit dữ liệu thật, mật khẩu thật.
- **ERD vẽ dạng mã** (dbdiagram.io/DBML) và lưu trong `docs/erd/`, không chỉ vẽ kéo thả: có lịch sử thay đổi, cả nhóm cùng xem bản mới nhất, AI đọc được để đối chiếu với SQL. Ảnh ERD cho báo cáo export từ file này.
- **CI bằng GitHub Actions (rút gọn ngày 2026-11-23)**: mỗi Pull Request tự động cài dự án theo đúng các bước trong README (`docker compose`, dùng chung `compose.yaml`), chạy `php artisan migrate --seed`; cài Node, `npm ci`, `npm run build` frontend (lỗi kiểu TypeScript cũng làm build đỏ); rồi chạy bộ Playwright trong `e2e/` trên bản build (`vite preview`). Không chạy kiểm tra định dạng code (Pint, ESLint) trên CI để thành viên không bị báo đỏ vì lỗi định dạng; `npm run lint` chạy tay khi cần. CI dùng MySQL 8.4 giống máy dev; là minh chứng cho báo cáo kiểm thử. PR chỉ được merge khi CI xanh.

### 7.10 Dữ liệu mẫu bằng script
- Không nhập tay. Dùng **Seeder của Laravel** với danh sách soạn sẵn và **seed cố định** (`mt_srand(...)`): chạy lại trong cùng ngày luôn ra cùng dữ liệu, chỉnh được số lượng. Lượt khám, bệnh án, hóa đơn, cấp phát được tạo **qua SP và trigger thật**, giờ lùi về quá khứ bằng `SET TIMESTAMP` của MySQL; ngày tính theo hôm nay nên muốn có hàng đợi của ngày mới thì chạy lại `migrate:fresh --seed`.
- Danh mục cố định (vai trò, quyền, trạng thái, loại sinh hiệu, ICD-10, chuyên khoa...) nằm trong file SQL ở `database/sql/` để Java dùng lại; Seeder chỉ sinh dữ liệu nghiệp vụ giả.
- Hai chế độ (hai Seeder riêng):
  - *Báo cáo môn DB* (`ReportSeeder`, mặc định của `migrate --seed`): 10–20 dòng mỗi bảng, bao quát đủ trường hợp ở mục 8.
  - *Demo* (`DemoSeeder`): vài trăm lượt khám trải đều vài tháng, để dashboard, biểu đồ doanh thu và report có ý nghĩa.
- Tài khoản test cho Playwright do `TestAccountSeeder` tạo: `letan1@phongkham.test`, `letan2@phongkham.test`, `bacsi1@phongkham.test`, `admin@phongkham.test`; mật khẩu chung đọc từ `SEED_DEFAULT_PASSWORD`.
- Sau khi seed, xuất ra `database/dumps/*.sql` bằng `mysqldump` để nhóm môn DB import thẳng, và để Java dùng làm dữ liệu test.
- Dữ liệu sinh ra luôn là dữ liệu giả, tên và số điện thoại không trùng người thật có chủ đích.

### 7.11 RAG bằng Claude API (giai đoạn 2–3)
**Quyết định**: phần sinh câu trả lời dùng **Claude API, model Claude Haiku 5.5** (model ID `claude-haiku-5-5`). Kho tài liệu, cắt đoạn và tìm kiếm chạy trong hệ thống của nhóm.

**Kiến trúc**
```
Giấy tờ y tế / quy trình xử trí → cắt đoạn (chunk) → lưu document_chunks (+ embedding nếu có)
Câu hỏi / cảnh báo → tìm top-k đoạn liên quan → gửi cho Claude dưới dạng search_result blocks (bật citations)
  → Claude trả lời kèm trích dẫn → hiển thị "Bản tin cảnh báo có trích dẫn" / "Hỏi đáp hồ sơ"
```

**Trích dẫn**: dùng **`search_result` content block** của Claude API. Mỗi đoạn tài liệu gửi đi có `source` (định danh nội bộ, ví dụ `doc://medical_documents/123#chunk-4`, `protocol://care_protocols/7`), `title`, `content`. Citations **mặc định tắt**, phải đặt `"citations": {"enabled": true}`; mọi search result trong một request phải cùng cài đặt. Nếu prompt yêu cầu chỉ trả JSON, câu trả lời có thể có ít hoặc không có trích dẫn, nên phần bản tin để Claude trả văn bản. Haiku 5.5 nằm trong danh sách model hỗ trợ tính năng này. Nguồn: [Search results](https://platform.claude.com/docs/en/build-with-claude/search-results).

**Tìm kiếm (retrieval)**: Anthropic **không có model embedding riêng**; tài liệu của Anthropic giới thiệu Voyage AI (ví dụ `voyage-4`, hỗ trợ đa ngôn ngữ). Nguồn: [Embeddings](https://platform.claude.com/docs/en/build-with-claude/embeddings). Lộ trình đề xuất cho nhóm 1 người code:
1. Bản đầu: tìm kiếm từ khóa (FULLTEXT của MySQL) trên `document_chunks`. Không thêm dịch vụ ngoài, đủ cho demo.
2. Nếu còn thời gian: thêm embedding (Voyage AI, hoặc model open-weight `voyage-4-nano` chạy local), lưu vector cùng bảng, tính độ tương đồng trong backend Java (kho tài liệu nhỏ nên không cần vector database riêng).

**Nguyên tắc an toàn**
- **Luồng cảnh báo không phụ thuộc vào AI**: rule engine và escalation chạy theo quy tắc cố định. Claude chỉ soạn bản tin và trả lời câu hỏi. API lỗi hoặc chậm thì cảnh báo và escalation vẫn chạy bình thường, giao diện ghi "chưa có bản tin".
- **Không gửi thông tin định danh** sang API: bỏ họ tên, CCCD, số điện thoại, địa chỉ; dùng mã bệnh nhân. Chỉ gửi các đoạn cần thiết cho câu hỏi.
- Câu trả lời luôn kèm trích dẫn và dòng ghi chú "hỗ trợ ra quyết định, không thay thế chẩn đoán của bác sĩ". Không có đoạn tài liệu liên quan thì trả lời "không tìm thấy trong tài liệu", không để model tự suy đoán.
- **API key** chỉ nằm ở backend, đọc từ biến môi trường; không commit, không gửi xuống frontend. Model ID cũng để trong cấu hình.

**Chi phí và giám sát**
- Giữ prompt nhỏ bằng cách chỉ gửi top-k đoạn liên quan. Theo thông tin công bố khi ra mắt, giá của Haiku 5.5 tăng mạnh khi một request vượt 100K token đầu vào; kiểm tra lại trang giá chính thức trước khi dùng.
- Ghi mọi lần gọi vào `llm_requests` (token, thời gian, người hỏi) để theo dõi chi phí và làm số liệu cho báo cáo.
- Anthropic có SDK chính thức cho Java, dùng ở giai đoạn Đồ án.

**Kiểm thử RAG**: lập bộ câu hỏi mẫu kèm đáp án và nguồn đúng (golden set), đo tỉ lệ trả lời đúng nguồn; test trường hợp không có tài liệu liên quan; test API lỗi/timeout không làm hỏng luồng cảnh báo.

---

## 8. Dữ liệu và an toàn

- Chỉ dùng **dữ liệu giả** cho dữ liệu mẫu, demo, báo cáo. Không dùng thông tin bệnh nhân thật.
- Dữ liệu mẫu phải bao quát trường hợp: bệnh nhân mới/cũ, có/không có dị ứng, hồ sơ nghi trùng, lượt khám có/không ưu tiên, lượt khám ở cả 4 trạng thái và lượt khám hủy, bệnh án đã khóa/chưa khóa/có bổ sung, đơn nhiều thuốc, thuốc nhiều lô với hạn dùng khác nhau, lô sắp hết hạn, thuốc dưới mức tồn tối thiểu, hóa đơn chưa/đã thanh toán, bệnh nhân có tái khám, lịch hẹn không đến.
- Mã ICD-10 và tên thuốc có thể lấy theo danh mục thật để thực tế, nhưng ghi nguồn trong báo cáo.
- Dữ liệu sức khỏe là dữ liệu cá nhân nhạy cảm. Trong báo cáo nên có phần ngắn về bảo vệ dữ liệu: phân quyền theo vai trò, nhật ký truy cập, không xóa cứng, mã hóa mật khẩu (mô tả thiết kế, không phải kiểm thử bảo mật).
- Giai đoạn 2: bước "báo người nhà" trong escalation chỉ thực hiện với người nhà có **đồng ý nhận thông báo** (cờ trong `patient_contacts`). Bản tin và hỏi đáp RAG phải ghi rõ là **hỗ trợ ra quyết định, không thay thế chẩn đoán của bác sĩ**, và luôn kèm trích dẫn nguồn.
- Giai đoạn 2: RAG gửi nội dung tài liệu sang Claude API (dịch vụ bên ngoài), nên phải bỏ thông tin định danh trước khi gửi (mục 7.11) và nêu rõ điều này trong báo cáo.

---

## 9. Cách làm và kế hoạch

- **Nền tảng chung trước, các phần song song sau** (mục 3): nền tảng chung tạo đủ bảng, dữ liệu, SP/trigger, đăng nhập, khung trang, test và CI để làm khuôn; sau đó mỗi người làm phần của mình theo đúng khuôn đó. Mẫu cho thành viên A và B: module `Admin` (nhân viên, nhật ký) đủ các tầng Controller → Request → Service → Resource, màn hình `StaffListPage`, test `e2e/tests/.../admin`.
- **Ưu tiên phần không phụ thuộc đề chính thức**: ERD, schema, API, giao diện, test. Phần trình bày báo cáo chờ có mẫu của giảng viên.
- **Cột mốc giai đoạn 1** (gắn ngày trong sheet): ERD + danh sách API + design system → nền tảng chung (toàn bộ bảng, dữ liệu mẫu, SP/trigger, đăng nhập, phân quyền, khung trang, CI) → trưởng nhóm làm API, thành viên A và B làm module của mình, designer code màn hình khi API đã sẵn → ghép, chạy thử trọn luồng → kiểm thử chung → ghép báo cáo + video demo.
- **Thu minh chứng trong lúc làm**: xong phần nào chụp/lưu kết quả vào `docs/evidence/<môn>/` ngay (tên file theo mục 12.4); mô tả chức năng viết vào `docs/features/` một lần, dùng lại cho cả báo cáo Web và DB.

---

## 10. Thông tin cần xác nhận (cập nhật khi có)

- [ ] Deadline từng môn và các mốc nộp. *Hiện giảng viên chưa ra yêu cầu, nhóm làm trước. Lập kế hoạch theo cột mốc, gắn ngày khi có lịch.*
- [ ] Yêu cầu chính thức của môn Web và môn DB khi giảng viên công bố: đối chiếu lại với file này.
- [x] Môn Web: giảng viên cho tự do cách làm → Laravel 13 (chỉ API) + MySQL, chạy bằng Docker; frontend React + Vite + TypeScript gọi API JSON.
- [x] Môi trường cả nhóm: Docker (PHP 8.4, MySQL 8.4, phpMyAdmin) + Laravel 13 (chốt 2026-12-15, thay XAMPP).
- [x] Quy mô mô phỏng: một phòng khám đa khoa, nhiều chuyên khoa; sát thực tế nhưng không phức tạp như hệ thống chạy thật.
- [x] Quản lý code: GitHub (mục 7.9). Chia việc: sheet "Kế hoạch chia việc môn Web".
- [ ] Người dùng duyệt danh sách chức năng bổ sung [+] ở mục 4.1; designer cập nhật user flow trên FigJam.
- [ ] Mẫu báo cáo của từng môn.
- [x] RAG: sinh câu trả lời bằng Claude API, model Haiku 5.5 (mục 7.11).
- [ ] Công nghệ app bệnh nhân ở giai đoạn 2 (đề xuất PWA, chưa cần chốt bây giờ).
- [ ] Chọn cách tìm kiếm cho RAG khi đến giai đoạn 2 (bắt đầu bằng FULLTEXT, sau đó embedding nếu còn thời gian).
- [ ] Phạm vi MVP cho Chuyên đề và Đồ án (1 người code).
- [ ] Chuyên đề làm tiếp trên PHP hay migrate sang Java ngay từ đầu Chuyên đề? (Gợi ý: migrate sớm thì các phần mới như rule engine, escalation, Telegram, RAG chỉ phải viết một lần bằng Java, thay vì viết bằng PHP rồi viết lại ở Đồ án. Laravel 13 hết vá bảo mật 17/3/2028.)
- [ ] Java framework cho đồ án (mặc định đề xuất Spring Boot).
- [ ] Khổ giấy trang in đơn thuốc, phiếu khám, hóa đơn (A4 hay A5).
- [x] Có cảnh báo dị ứng thì bác sĩ phải nhập lý do mới kê tiếp được, lưu ở `prescription_items.allergy_override_reason`.
- [x] Cấp phát thuốc: chỉ theo FEFO tự động, sau khi hóa đơn đã thanh toán.
- [ ] Khoảng thời gian polling cho hàng đợi và chuông thông báo (gợi ý 5 giây cho hàng đợi khám).
- [x] Danh sách mã quyền (12 mã, mục 7.3) và mã lỗi API nền tảng (mục 7.4) giai đoạn 1.
- [ ] Công cụ soạn báo cáo chung (Word hay Google Docs); cách tự kiểm tra Turnitin trước khi nộp.
- [ ] Thời lượng video demo và giới hạn số trang báo cáo môn Web.

---

## 11. Nhật ký quyết định

| Ngày | Quyết định | Lý do |
|---|---|---|
| 2026-11 | Chủ đề chung: Quản lý bệnh án | Dùng xuyên suốt 4 môn |
| 2026-11 | MySQL cho cả môn Web và DB | Dùng chung một schema |
| 2026-11 | Giai đoạn 1 dùng PHP + MySQL + XAMPP, không Docker (đã thay ngày 2026-12-15) | Theo hướng dẫn của môn Web |
| 2026-11 | Migrate sang Java + Docker ở đồ án; giữ nguyên schema | Kế thừa sản phẩm giai đoạn 1 |
| 2026-11 | Tách tầng dữ liệu/nghiệp vụ, lưu SQL dạng file migration | Giảm công viết lại khi migrate |
| 2026-11 | Mọi thành viên dùng AI, file này là ngữ cảnh chung | Giữ thống nhất schema và nghiệp vụ giữa các thành viên |
| 2026-11 | Chuyên đề + Đồ án làm với nhóm nhỏ | Phạm vi phải chốt theo khối lượng thực tế |
| 2026-11 | Nguyên tắc: giai đoạn sau chỉ thêm, không sửa logic/nghiệp vụ cũ; thay đổi kỹ thuật do migrate PHP → Java vẫn làm | Chuyên đề và Đồ án kế thừa trực tiếp Web + DB |
| 2026-11 | Frontend gọi API JSON; backend chỉ trả JSON | Môn Web cho tự do; frontend giữ nguyên khi lên Java |
| 2026-11 | Mô phỏng phòng khám đa khoa, nhiều chuyên khoa; giữ 3 vai trò ở giai đoạn 1 | Sát thực tế nhưng không phức tạp |
| 2026-11 | Bổ sung giai đoạn 1: tiền sử/dị ứng, lịch hẹn + check-in, chuyên khoa, sinh hiệu, bổ sung bệnh án, kho thuốc theo lô, thu phí, in phiếu, báo cáo | User flow gốc còn đơn giản; tạo chất liệu cho môn DB; khớp với giai đoạn 2 |
| 2026-11 | Sinh hiệu tại phòng khám và chỉ số từ xa dùng chung bảng `vital_signs` | Giai đoạn 2 chỉ thêm nguồn dữ liệu, không sửa bảng/màn hình cũ |
| 2026-11 | Lưu thời gian theo giờ Việt Nam (+07:00), không dùng UTC | Không có giờ mùa hè; truy vấn và report đơn giản hơn |
| 2026-11 | Bệnh án khóa thì chỉ bổ sung qua `record_addenda` | Đúng thực tế, giữ nguyên tắc "chỉ thêm" |
| 2026-11 | Mỗi quy tắc nghiệp vụ chỉ nằm ở một nơi (DB hoặc backend), xem bảng ở mục 7.3 | Tránh sai lệch khi migrate |
| 2026-11 | Quản lý code bằng GitHub, người dùng review và merge | Nhóm đông, nhiều người không biết code |
| 2026-11 | Bổ sung: phát hiện trùng hồ sơ + mã bệnh nhân, ưu tiên trong hàng đợi, trung tâm thông báo | Sát thực tế, demo tốt, dùng lại được cho giai đoạn 2 |
| 2026-11 | ERD dạng mã, tài liệu API OpenAPI, dữ liệu mẫu bằng script, CI GitHub Actions | Thống nhất cho nhóm đông, làm lưới an toàn khi migrate |
| 2026-11 | Làm trọn một luồng trước, mở rộng sau; thu minh chứng trong lúc làm | Giảm rủi ro, giảm công viết báo cáo |
| 2026-11 | RAG: Claude API, model Haiku 5.5 (`claude-haiku-5-5`); trích dẫn bằng search_result blocks; luồng cảnh báo không phụ thuộc AI | Đơn giản cho 1 người code; có trích dẫn sẵn; an toàn khi API lỗi |
| 2026-11 | Chuẩn định dạng đầu ra và bảng thuật ngữ chung khi dùng AI (mục 12) | Mọi thành viên dùng AI, kết quả phải đồng nhất |
| 2026-11 | File SQL đánh số là nguồn chính của schema; migration Laravel chỉ bọc file SQL | Flyway dùng lại được; SP/trigger môn DB viết bằng SQL |
| 2026-11 | Eloquent chỉ cho CRUD; quy tắc do DB giữ thì gọi SP; không dùng Model event thay trigger | Giữ nguyên tắc "mỗi quy tắc một nơi" |
| 2026-11 | Xác thực bằng Sanctum (SPA cookie giai đoạn 1, token cho app giai đoạn 2) | Chỉ thêm, không sửa khi có app bệnh nhân |
| 2026-11 | Frontend React + Vite + TypeScript, độc lập với Laravel; không dùng Inertia, Next.js, Blade | Nhiều màn hình, dùng lại component; frontend giữ nguyên khi lên Java; dùng chung cho PWA giai đoạn 2 |
| 2026-11 | Mọi lời gọi API qua `src/api/`; phần tử thao tác có `data-testid` | Đổi backend không sửa component; test Playwright ổn định |
| 2026-11-20 | Năm file ngữ cảnh: `PROJECT_CONTEXT.md` (gốc) + 4 file hướng dẫn tự đủ; mỗi người chỉ dán một file vào AI | Thành viên không phải dán nhiều file; vẫn thống nhất thuật ngữ và định dạng |
| 2026-11-20 | Frontend: Recharts cho biểu đồ; không thư viện UI/CSS dựng sẵn; CSS thuần theo component; hợp đồng `client.ts` + `ApiError`; danh sách route; chạy dưới `/app` | Thống nhất code FE do AI sinh |
| 2026-11-20 | Bảng danh mục có `code` + `name`; mã trạng thái lượt khám `waiting`, `in_progress`, `awaiting_payment`, `completed`, `cancelled` | Code không phụ thuộc tên tiếng Việt; giao diện ánh xạ theo `code` |
| 2026-11-20 | Response lỗi API có `message`, `code`, `errors` (422) | Frontend hiển thị lỗi thống nhất |
| 2026-11-20 | Báo cáo DB: phân bổ 20 trang, chỉ mô tả chi tiết bảng chính; minh chứng lưu `docs/evidence/<môn>/` | Vừa giới hạn trang; minh chứng dễ tìm |
| 2026-11-20 | Bỏ màn hình sảnh chờ chiếu TV; thay bằng trang Hàng đợi khám của bác sĩ tự làm mới | Giảm phạm vi; vẫn giữ cơ chế polling cho giai đoạn 2 |
| 2026-11-20 | Chỉ `PROJECT_CONTEXT.md` nói về việc chuyển sang Java; bốn file hướng dẫn không nhắc tới | Mỗi file hướng dẫn tập trung vào việc hiện tại |
| 2026-11-21 | Giai đoạn 1 chia 4 phần chức năng, mỗi người làm trọn một phần; nền tảng chung làm trước; file hướng dẫn dùng theo loại việc | Ai cũng được làm đủ các mảng |
| 2026-11-21 | Dựng nền tảng chung: `V1`–`V3` (tài khoản, phân quyền, chuyên khoa, nhân viên, nhật ký, 8 bảng danh mục), API đăng nhập/nhân viên/nhật ký, khung React, Playwright, CI | Làm khuôn cho 4 phần |
| 2026-11-23 | **Laravel 12 thay Laravel 13**, chạy bằng PHP 8.2 của XAMPP 8.2.12; `composer.json` khóa platform PHP 8.2 (đã thay ngày 2026-12-02) | Thành viên không phải cài PHP riêng, không sửa `php.ini` |
| 2026-11-23 | Bỏ kiểm thử bảo mật (CSRF, SQL injection, XSS, giới hạn đăng nhập sai) và bỏ tính năng giới hạn đăng nhập sai | Giữ dự án đơn giản; test phân quyền 401/403 vẫn giữ |
| 2026-11-23 | Bỏ PHPUnit; chỉ dùng Playwright | Cả nhóm chỉ học một công cụ test |
| 2026-11-23 | Bỏ tầng Repository; Service dùng Eloquent trực tiếp, gọi SP trong Service | Ít file, ít khái niệm |
| 2026-11-23 | Gộp còn 12 mã quyền, mỗi nhóm chức năng một mã (mục 7.3) | Bảng gán quyền ngắn, dễ giải thích |
| 2026-11-23 | Bỏ chế độ mock ở frontend | Mỗi người làm cả API lẫn màn hình của phần mình; bảng và dữ liệu mẫu có sẵn |
| 2026-11-23 | CI rút gọn: migrate + seed, build frontend, Playwright (bỏ Pint, ESLint trên CI) | Thành viên không bị báo đỏ vì định dạng code |
| 2026-11-23 | Playwright theo mô hình Page Object: `pages/`, `apis/` để riêng, test case trong `tests/` | Test dễ đọc, locator nằm một chỗ |
| 2026-11-23 | Chia việc theo sheet "Kế hoạch chia việc môn Web": phần 1 gồm cả thông báo, tổng quan, báo cáo; trưởng nhóm tạo toàn bộ bảng và dữ liệu mẫu ở nền tảng; mỗi bảng một phần ghi, đọc chéo trực tiếp từ bảng | Mỗi phần làm độc lập, không chờ nhau |
| 2026-12-02 | Chia việc môn Web theo mảng việc thay cho 4 phần chức năng: phần 1 (database, toàn bộ SQL nâng cao, backend các luồng nhiều bước, kiểm thử tự động), phần 2 (Figma, frontend các màn hình nhiều bước), phần 3 (bệnh nhân, chuyên khoa, dịch vụ), phần 4 (lịch hẹn, thuốc, nhập kho, thông báo) | SQL nâng cao nằm một chỗ, dễ kiểm soát khi nhiều bảng dùng chung; mỗi người làm trọn một mảng; môn Web chấm điểm chung |
| 2026-12-02 | **XAMPP 8.4.28 + Laravel 13** cho cả nhóm; `composer.json` khóa platform PHP 8.4; CI dùng PHP 8.4 (phần XAMPP đã thay ngày 2026-12-15) | Trang tải XAMPP chính thức không còn bản PHP 8.2; Laravel 13 được vá bảo mật tới 17/3/2028 |
| 2026-12-02 | Làm lại source từ đầu, trưởng nhóm tự làm từng bước theo hướng dẫn (bản cũ giữ ở `medical-records_mau` để tham khảo) | Trưởng nhóm hiểu từng phần của dự án trước khi hướng dẫn cả nhóm |
| 2026-12-02 | Thêm kiểm thử hiệu năng (trưởng nhóm làm, sau khi luồng chính chạy được) | Bài mẫu khóa trước có kiểm thử hiệu năng; công cụ chốt khi tới bước đó |
| 2026-12-15 | **Máy dev chạy backend và database bằng Docker** (`app`: PHP 8.4 + Composer, `mysql`: MySQL 8.4, `phpmyadmin`); frontend và Playwright chạy trên máy; bỏ XAMPP | Dự án được phép dùng Docker; cả nhóm cùng môi trường, hết lỗi lệch PHP/`PATH`; database giống CI; làm quen Docker trước Đồ án |

---

## 12. Chuẩn định dạng khi dùng AI

Mục này để mọi thành viên, dù dùng AI nào, đều nhận được kết quả **cùng định dạng, cùng thuật ngữ, cùng văn phong**. AI phải áp dụng mục này cho mọi câu trả lời liên quan đến dự án.

### 12.1 Quy tắc chung cho AI
1. Trả lời bằng **tiếng Việt có dấu**. Thuật ngữ theo đúng bảng 12.2; tên bảng, cột, hàm, file đặt trong `code`.
2. Xác định loại việc người hỏi cần (mô tả chức năng, test case, tân từ...) và **dùng đúng mẫu ở 12.3**. Không tự đổi thứ tự hay tên các mục trong mẫu. Nếu việc không khớp mẫu nào, hỏi lại trước khi viết.
3. **Không bịa** bảng, cột, chức năng, số liệu, kết quả chạy. Chỗ chưa có thông tin ghi `[CẦN ĐIỀN: ...]` để người làm tự điền.
4. Mọi thứ chưa có trong file này phải ghi rõ **`ĐỀ XUẤT MỚI – cần người dùng duyệt`**.
5. Dẫn chiếu theo mã: chức năng `F-xx`, test case `TC-...`, task `NT-xx` / `P<phần>-xx` (theo sheet), bảng theo tên trong mục 7.8.
6. Định dạng Markdown: tiêu đề `##`/`###`, bảng cho dữ liệu dạng cột, không dùng emoji, không dùng chữ in hoa toàn bộ để nhấn mạnh.
7. Khi trả lời người không biết code: viết từng bước, có ví dụ, và nói rõ bước nào cần trưởng nhóm kiểm tra.

### 12.2 Bảng thuật ngữ
Dùng đúng một cách gọi cho mỗi khái niệm, trong giao diện, báo cáo và trao đổi.

| Tiếng Việt (giao diện, báo cáo) | Tên trong code/DB | Không dùng |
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
| Lễ tân | receptionist | tiếp tân |
| Bác sĩ | doctor | |
| Quản trị viên | admin | |
| Người trực (giai đoạn 2) | on-duty staff | |
| Cảnh báo (giai đoạn 2) | `alerts` | báo động (trừ cụm "báo động giả") |

### 12.3 Mẫu đầu ra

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
- **Quy tắc nghiệp vụ**: <liệt kê, dẫn mục 7.3 nếu có>
- **Bảng dữ liệu liên quan**: `...`
- **API liên quan**: `METHOD /api/v1/...`
- **Màn hình**: <tên màn hình trên Figma>
```

**B. Test case** (bảng, mỗi dòng một test case)

| Mã TC | Chức năng | Tiêu đề | Loại | Ưu tiên | Tiền điều kiện | Dữ liệu test | Các bước | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-VISIT-001 | F-03 | ... | Chức năng | Cao | ... | ... | 1. ... 2. ... | ... | [CẦN ĐIỀN] | Chưa chạy |

- Mã TC: `TC-<MODULE>-<số 3 chữ số>`, MODULE viết hoa theo module ở mục 7.4: PATIENT, APPOINTMENT, VISIT, VITAL, RECORD, RX, PHARMACY, BILLING, REPORT, NOTIFICATION, ADMIN, AUTH.
- Loại: Chức năng / Giao diện / Hiệu năng / API.
- Ưu tiên: Cao / Trung bình / Thấp.
- Trạng thái: Chưa chạy / Đạt / Không đạt / Bị chặn.

**C. Báo lỗi** (GitHub Issue, khớp `bug_report.md`)
```markdown
**Tiêu đề**: [Module] <mô tả ngắn lỗi>
- **Môi trường**: <trình duyệt, nhánh, máy dev (Docker) hay CI>
- **Test case liên quan**: TC-...
- **Các bước tái hiện**: 1. ... 2. ...
- **Kết quả mong đợi**: ...
- **Kết quả thực tế**: ...
- **Mức độ**: Nghiêm trọng / Cao / Trung bình / Thấp
- **Minh chứng**: <ảnh, log>
```

**D. Mô tả bảng cho báo cáo môn DB**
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
- **Mục đích**: <nghiệp vụ nào, dẫn mục 7.3>
- **Tham số vào / ra** (hoặc **Sự kiện kích hoạt** với trigger): ...
- **Bảng tác động**: `...`
- **Xử lý lỗi**: <khi nào báo lỗi, thông báo gì>
- **Ví dụ gọi**: `CALL sp_...(...);` hoặc câu lệnh kích hoạt trigger
- **Minh chứng**: `docs/evidence/<tên file>`
```

**F. Endpoint API** (đồng bộ với `docs/api/openapi.yaml`)
```markdown
### `METHOD /api/v1/...`
- **Quyền cần**: `permission.code`
- **Request**: <tham số / body JSON mẫu>
- **Response thành công**: <mã HTTP + JSON mẫu>
- **Lỗi**: <mã HTTP, mã lỗi, khi nào>
```

**G. Commit và Pull Request**
- Commit: `<loại>(<module>): <mô tả ngắn tiếng Việt>`. Loại: `feat`, `fix`, `db`, `test`, `docs`, `refactor`, `chore`. Ví dụ: `feat(visits): cấp số thứ tự theo bác sĩ trong ngày`.
- Pull Request (khớp `PULL_REQUEST_TEMPLATE.md`): **Mục đích**, **Thay đổi chính**, **Chức năng / Issue liên quan**, **Cách kiểm tra**, **Ảnh chụp** (nếu có giao diện), **Checklist**: đã chạy trên máy (Docker), CI xanh, đã cập nhật tài liệu (feature/API/schema).

**H. Văn phong báo cáo**
- Xưng **"nhóm"**; câu ngắn, rõ, không sáo rỗng ("trong thời đại công nghệ 4.0...", "vô cùng quan trọng").
- Mỗi khẳng định gắn với minh chứng thật: hình, bảng, kết quả chạy. Hình và bảng đánh số theo chương: "Hình 3.2", "Bảng 3.1", có chú thích bên dưới hình, bên trên bảng.
- Không đưa nội dung lý thuyết chung chung lấy từ mạng; chỉ viết những gì gắn với hệ thống của nhóm.
- AI viết bản nháp; thành viên **tự viết lại bằng lời của mình** trước khi nộp (Turnitin).
- **Định dạng trình bày tạm thời** (thay ngay khi có mẫu của giảng viên): Times New Roman 13, giãn dòng 1,3; lề trên/dưới 2 cm, trái 3 cm, phải 2 cm; tiêu đề đánh số `1.`, `1.1`, `1.1.1` (tối đa 3 cấp); mã nguồn font đơn cách cỡ 11; tài liệu tham khảo đánh số `[1]`, `[2]` theo thứ tự xuất hiện.
- **Placeholder khi viết nháp**: `[HÌNH x.y: <mô tả> | nguồn: docs/evidence/<file>]`, `[BẢNG x.y: <mô tả>]`, `[CẦN ĐIỀN: ...]`, `[CẦN BE/DB KIỂM TRA: ...]`. Trước khi nộp tìm dấu `[` để chắc không còn sót.

### 12.4 Quy ước đặt tên
| Đối tượng | Quy ước | Ví dụ |
|---|---|---|
| Bảng, cột | `snake_case`, tiếng Anh, bảng số nhiều | `prescription_items.drug_id` |
| Stored procedure | `sp_<động từ>_<đối tượng>` | `sp_create_visit` |
| Trigger | `trg_<bảng>_<before/after>_<insert/update/delete>` | `trg_medical_records_before_update` |
| Function | `fn_<mô tả>` | `fn_patient_age` |
| View | `vw_<mô tả>` | `vw_daily_revenue` |
| File SQL (nguồn chính) | `database/sql/V<số>__<mô tả>.sql` | `V4__patients.sql` |
| Migration Laravel bọc file SQL | tên mặc định của Laravel + số phiên bản | `2026_11_25_000004_v4_patients.php` |
| Model | `PascalCase`, số ít | `Visit`, `PrescriptionItem` |
| Controller / Service | `<Tên>Controller` / `<Tên>Service` | `VisitController`, `PharmacyService` |
| FormRequest / Resource | `<Hành động><Tên>Request` / `<Tên>Resource` | `StoreVisitRequest`, `VisitResource` |
| Mã quyền | `<đối tượng>.<hành động>` (12 mã, mục 7.3) | `visit.manage` |
| Tên route | `<module>.<hành động>` | `visits.store` |
| Biến/hàm PHP | `camelCase` (theo PSR-12) | `createVisit()` |
| Endpoint | danh từ số nhiều, kebab-case | `/api/v1/drug-batches` |
| Biến/hàm TypeScript | `camelCase` | `loadQueue()` |
| Component React (tên và file) | `PascalCase`, file `.tsx` | `QueueBoard.tsx`, `PatientForm.tsx` |
| Màn hình gắn với route | `<Tên>Page.tsx`; trang in `<Tên>PrintPage.tsx` | `VisitQueuePage.tsx`, `PrescriptionPrintPage.tsx` |
| File CSS của component | cùng tên, cạnh file `.tsx` | `PatientForm.css` |
| Thư mục module frontend | `features/<module>`, chữ thường `kebab-case` | `features/medical-records` |
| CSS variable (design token) | `--<nhóm>-<tên>`, từ Figma Variable `nhóm/tên` | `--color-primary`, `--space-4` |
| Icon | `src/assets/icons/icon-<tên>.svg` | `icon-bell.svg` |
| Mã danh mục (`code`) | `snake_case` tiếng Anh | `awaiting_payment` |
| Mã lỗi API (`code`) | `UPPER_SNAKE_CASE` tiếng Anh | `RECORD_LOCKED` |
| Frame Figma | `<F-xx> <Tên màn hình> / <Trạng thái>` | `F-03 Tạo lượt khám / Lỗi trùng số` |
| File minh chứng | `docs/evidence/<db\|web>/<chương>-<mô-tả>.png`, `kebab-case`, không dấu | `docs/evidence/db/4-1-sp-create-visit.png` |
| Hook React | `use<Tên>` | `usePolling`, `usePermission` |
| File gọi API theo module | `src/api/<module>.ts`, hàm `camelCase` theo hành động | `src/api/visits.ts` → `createVisit()` |
| Kiểu TypeScript | `PascalCase`, khớp tên trong OpenAPI | `Visit`, `CreateVisitRequest` |
| Class CSS | `kebab-case` | `queue-card` |
| `data-testid` | `<module>-<phần tử>[-<hành động>]`, `kebab-case` | `visit-form-submit`, `queue-row-12` |
| Chức năng | `F-<2 chữ số>` | `F-03` |
| Task (sheet) | `NT-<2 chữ số>` (nền tảng), `P<phần>-<2 chữ số>` | `P2-04` |
| Test case | `TC-<MODULE>-<3 chữ số>` | `TC-RX-012` |
| Nhánh Git | `feature/...`, `fix/...`, `docs/...`, `test/...` | `feature/doctor-queue` |
| File test Playwright | `e2e/tests/<api\|ui\|flows>/<module>/<chức-năng>.spec.ts`, `kebab-case` | `e2e/tests/api/visits/create-visit.spec.ts` |
| Tên test Playwright | `<Mã TC>: <tiêu đề>` | `TC-VISIT-001: cấp số thứ tự tăng dần theo bác sĩ` |
| Page Object | `e2e/pages/<Tên>Page.ts`, class `<Tên>Page` | `CreateVisitPage` |
| API Object | `e2e/apis/<Tên>Api.ts`, class `<Tên>Api` | `VisitApi` |
| Tag Playwright | `@smoke`, `@concurrency` | `{ tag: '@smoke' }` |
| Bảng test case | `docs/test-cases/<module>.md` | `docs/test-cases/visits.md` |

### 12.5 Mẫu câu lệnh cho thành viên
Người làm Backend, Frontend, kiểm thử, báo cáo dùng file hướng dẫn tương ứng (mục 3), mỗi file có mẫu câu lệnh riêng. Khi cần toàn cảnh, dán file này vào AI trước, rồi dùng các câu lệnh mẫu sau (sửa phần trong `< >`):

- **Viết mô tả chức năng**: "Dựa trên PROJECT_CONTEXT.md, viết mô tả chức năng `<F-xx tên chức năng>` theo mẫu A ở mục 12.3. Chỉ dùng bảng và nghiệp vụ đã có trong file."
- **Viết test case**: "Dựa trên PROJECT_CONTEXT.md và mô tả chức năng sau `<dán mô tả F-xx>`, viết test case theo mẫu B ở mục 12.3, gồm cả trường hợp hợp lệ, không hợp lệ và biên. Mã bắt đầu từ `<TC-XXX-001>`."
- **Viết tân từ và mô tả bảng**: "Dựa trên PROJECT_CONTEXT.md và câu lệnh tạo bảng sau `<dán CREATE TABLE>`, viết mô tả bảng theo mẫu D ở mục 12.3."
- **Rà soát đoạn báo cáo**: "Dựa trên PROJECT_CONTEXT.md, rà soát đoạn sau theo văn phong H và bảng thuật ngữ 12.2. Chỉ ra chỗ sai thuật ngữ, chỗ chung chung, chỗ thiếu minh chứng; không viết lại toàn bộ."
- **Hỏi khi không hiểu**: "Dựa trên PROJECT_CONTEXT.md, giải thích `<khái niệm/phần việc>` cho người không biết code, từng bước, có ví dụ trong dự án này."