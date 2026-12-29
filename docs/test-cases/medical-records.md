# Test case: Sinh hiệu, bệnh án (VITAL, RECORD)

Tiền điều kiện chung: dữ liệu mẫu của hôm nay. Test tự động: `e2e/tests/api/medical-records/`.

| Mã TC | Chức năng | Tiêu đề | Loại | Ưu tiên | Tiền điều kiện | Dữ liệu test | Các bước | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-VITAL-001 | P1-02 | Lưu sinh hiệu | API | Cao | Đăng nhập `DOCTOR`, có người đang khám | Mạch 78, nhiệt độ 37.5 | 1. PUT `/api/v1/visits/{id}/vital-signs` | 200; mạch, nhiệt độ đúng; chỉ số không gửi là `null` | Đúng như mong đợi | Đạt |
| TC-RECORD-001 | P1-02 | Lưu bệnh án rồi mở lại | API | Cao | Đăng nhập `DOCTOR`, có người đang khám | Chẩn đoán `J20.9`, `I10` | 1. PUT `/api/v1/visits/{id}/medical-record` 2. GET `/api/v1/visits/{id}/exam` | 200; nội dung đúng; `J20.9` là chẩn đoán chính | Đúng như mong đợi | Đạt |
| TC-RECORD-002 | P1-02 | Sửa bệnh án đã khóa | Chức năng | Cao | Đăng nhập `DOCTOR`, lượt khám đã hoàn tất của mình |  | 1. PUT `/api/v1/visits/{id}/medical-record` | 409, `code` = `RECORD_LOCKED` | Đúng như mong đợi | Đạt |
| TC-RECORD-003 | P1-02 | Bổ sung bệnh án đã khóa | Chức năng | Cao | Như TC-RECORD-002 |  | 1. POST `/api/v1/visits/{id}/medical-record/addenda` | 200; lần bổ sung mới nằm cuối, có tên người ghi | Đúng như mong đợi | Đạt |
| TC-RECORD-004 | P1-02 | Bổ sung bệnh án chưa khóa | API | Trung bình | Đăng nhập `DOCTOR`, có người đang khám |  | 1. POST `/api/v1/visits/{id}/medical-record/addenda` | 409, `code` = `RECORD_NOT_LOCKED` | Đúng như mong đợi | Đạt |
| TC-RECORD-005 | P1-02 | Ghi bệnh án khi chưa gọi khám | API | Cao | Đăng nhập `DOCTOR`, lượt khám đang chờ |  | 1. PUT `/api/v1/visits/{id}/medical-record` | 409, `code` = `VISIT_NOT_IN_PROGRESS` | Đúng như mong đợi | Đạt |
| TC-RECORD-006 | P1-02 | Ghi bệnh án của bác sĩ khác | Chức năng | Cao | Đăng nhập `DOCTOR`, lượt khám của bác sĩ khác |  | 1. PUT `/api/v1/visits/{id}/medical-record` | 403, `code` = `FORBIDDEN` | Đúng như mong đợi | Đạt |
| TC-RECORD-007 | P1-02 | Mã ICD-10 không tồn tại | API | Trung bình | Đăng nhập `DOCTOR`, có người đang khám | `ZZZ` | 1. PUT `/api/v1/visits/{id}/medical-record` | 422, `errors` có `diagnoses.0.code` | Đúng như mong đợi | Đạt |
| TC-RECORD-008 | P1-02 | Tìm ICD-10 theo mã, theo tên không dấu | API | Trung bình | Đăng nhập `DOCTOR` | `J20`, `viem phe quan` | 1. GET `/api/v1/icd10-codes` | 200; đều tìm thấy `J20.9` | Đúng như mong đợi | Đạt |
| TC-RECORD-009 | P1-02 | Lễ tân không xem được màn hình khám | Chức năng | Cao | Đăng nhập `RECEPTIONIST` |  | 1. GET `/api/v1/visits/{id}/exam` | 403, `code` = `FORBIDDEN` | Đúng như mong đợi | Đạt |
