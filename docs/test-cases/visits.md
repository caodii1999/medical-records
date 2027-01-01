# Test case: Lượt khám, hàng đợi (VISIT)

Test tự động: `e2e/tests/api/visits/`, `e2e/tests/ui/visits/`.

| Mã TC | Chức năng | Tiêu đề | Loại | Ưu tiên | Tiền điều kiện | Dữ liệu test | Các bước | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-VISIT-001 | P1-01 | Tạo lượt khám, chặn tạo trùng, hủy | API | Cao | Đăng nhập `RECEPTIONIST`; dữ liệu mẫu của hôm nay | Bệnh nhân không có lượt khám đang mở, ưu tiên `pregnant` | 1. POST `/api/v1/visits` 2. Gửi lại lần nữa 3. POST `/api/v1/visits/{id}/cancel` 4. Hủy lần nữa | 1: 201, số thứ tự lớn nhất cộng 1, trạng thái `waiting`; 2: 409 `VISIT_ALREADY_OPEN`; 3: 200, trạng thái `cancelled`; 4: 409 `VISIT_NOT_WAITING` | Đúng như mong đợi | Đạt |
| TC-VISIT-002 | P1-01 | Thiếu bệnh nhân, bác sĩ; sai đối tượng ưu tiên | API | Trung bình | Đăng nhập `RECEPTIONIST` | `priority_type=vip` | 1. POST `/api/v1/visits` | 422, `code` = `VALIDATION_ERROR`, `errors` có `patient_id`, `doctor_id`, `priority_type` | Đúng như mong đợi | Đạt |
| TC-VISIT-003 | P1-01 | Danh sách chọn khi tạo lượt khám | API | Trung bình | Đăng nhập `RECEPTIONIST` |  | 1. GET `/api/v1/visits/options` | 200; mỗi chuyên khoa kèm bác sĩ; có đối tượng ưu tiên | Đúng như mong đợi | Đạt |
| TC-VISIT-004 | P1-01 | Bác sĩ không được tạo lượt khám | Chức năng | Cao | Đăng nhập `DOCTOR` |  | 1. POST `/api/v1/visits` | 403, `code` = `FORBIDDEN` | Đúng như mong đợi | Đạt |
| TC-VISIT-005 | P1-01 | Hàng đợi khám đúng thứ tự | API | Cao | Đăng nhập `DOCTOR`; dữ liệu mẫu của hôm nay |  | 1. GET `/api/v1/doctor/queue` | 200; `current` là người đang khám; `waiting` xếp ưu tiên trước, rồi theo số thứ tự | Đúng như mong đợi | Đạt |
| TC-VISIT-006 | P1-01 | Đang khám dở thì không gọi người tiếp theo | API | Cao | Đăng nhập `DOCTOR`, đang có người khám |  | 1. POST `/api/v1/doctor/queue/call-next` | 409, `code` = `VISIT_IN_PROGRESS` | Đúng như mong đợi | Đạt |
| TC-VISIT-007 | P1-01 | Lễ tân không xem được hàng đợi khám của bác sĩ | Chức năng | Cao | Đăng nhập `RECEPTIONIST` |  | 1. GET `/api/v1/doctor/queue` | 403, `code` = `FORBIDDEN` | Đúng như mong đợi | Đạt |
| TC-VISIT-008 | P2-02 | Hàng đợi hôm nay: thứ tự và bộ lọc | Chức năng | Cao | Đăng nhập `RECEPTIONIST`; dữ liệu mẫu của hôm nay | Bác sĩ đang khám | 1. Mở `/app/visits/today` 2. Chọn bác sĩ 3. Bấm trạng thái "Đang khám" | 1: đủ lượt khám, đúng thứ tự API trả về; 2, 3: chỉ còn lượt khám khớp bộ lọc | Đúng như mong đợi | Đạt |
| TC-VISIT-009 | P2-02 | Hủy lượt khám đang chờ trên giao diện | Chức năng | Cao | Đăng nhập `RECEPTIONIST` | Lượt khám vừa tạo qua API | 1. Lọc "Chờ khám" 2. Bấm "Hủy lượt khám" 3. Xác nhận | Hiện thông báo đã hủy; phiếu không còn trong nhóm chờ; API trả trạng thái `cancelled` | Đúng như mong đợi | Đạt |
| TC-VISIT-010 | P2-02 | Mất kết nối khi đang xem hàng đợi | Chức năng | Trung bình | Đăng nhập `RECEPTIONIST` |  | 1. Mở `/app/visits/today` 2. Ngắt mạng 3. Nối mạng lại | 2: hiện "Đang kết nối lại", giữ danh sách cũ; 3: tự hết báo | Đúng như mong đợi | Đạt |
| TC-VISIT-011 | P2-02 | Hàng đợi khám khi đang khám dở | Chức năng | Cao | Đăng nhập `DOCTOR`, đang có người khám |  | 1. Mở `/app/doctor/queue` | Thấy người đang khám; danh sách chờ đúng thứ tự API trả về; nút "Gọi bệnh nhân" bị khóa | Đúng như mong đợi | Đạt |
| TC-VISIT-012 | P2-02 | Gọi bệnh nhân kế tiếp trên giao diện | Chức năng | Cao | Đăng nhập `DOCTOR_2`, chưa khám ai (chạy lại thì tạo lại dữ liệu mẫu) |  | 1. Bấm "Gọi bệnh nhân" | Người đầu danh sách chờ chuyển thành đang khám; nút bị khóa | Đúng như mong đợi | Đạt |
