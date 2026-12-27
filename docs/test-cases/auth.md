# Test case: Đăng nhập (AUTH)

Test tự động: `e2e/tests/api/auth/`, `e2e/tests/ui/auth/`.

| Mã TC | Chức năng | Tiêu đề | Loại | Ưu tiên | Tiền điều kiện | Dữ liệu test | Các bước | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-AUTH-001 | NT-02 | Đăng nhập đúng | API | Cao | Đã seed | Tài khoản `RECEPTIONIST` | 1. POST `/api/v1/auth/login` | 200; vai trò `receptionist`; `permissions` có `visit.manage`, không có `staff.manage` | Đúng như mong đợi | Đạt |
| TC-AUTH-002 | NT-02 | Sai mật khẩu | API | Cao | Đã seed | Email `DOCTOR`, mật khẩu sai | 1. POST `/api/v1/auth/login` | 422, `code` = `INVALID_CREDENTIALS`, có `errors.email` | Đúng như mong đợi | Đạt |
| TC-AUTH-003 | NT-02 | Thiếu email và mật khẩu | API | Trung bình |  | Body rỗng | 1. POST `/api/v1/auth/login` | 422, `code` = `VALIDATION_ERROR`, `errors` có `email`, `password` | Đúng như mong đợi | Đạt |
| TC-AUTH-004 | NT-02 | Chưa đăng nhập gọi `/auth/me` | API | Cao | Chưa đăng nhập |  | 1. GET `/api/v1/auth/me` | 401, `code` = `UNAUTHENTICATED` | Đúng như mong đợi | Đạt |
| TC-AUTH-005 | NT-02 | Đăng xuất làm phiên hết hiệu lực | API | Cao | Đăng nhập `DOCTOR` |  | 1. POST `/api/v1/auth/logout` 2. GET `/api/v1/auth/me` | Bước 1: 204; bước 2: 401 | Đúng như mong đợi | Đạt |
| TC-AUTH-006 | NT-02 | Lễ tân thấy menu theo quyền | Chức năng | Cao | Đã seed | Tài khoản `RECEPTIONIST` | 1. Mở `/app/login` 2. Nhập email, mật khẩu 3. Bấm "Đăng nhập" | Góc trên ghi "Lễ tân"; menu có "Bệnh nhân", "Tạo lượt khám"; không có "Nhân viên" | Đúng như mong đợi | Đạt |
| TC-AUTH-007 | NT-02 | Sai mật khẩu trên giao diện | Giao diện | Trung bình | Đã seed | Email `DOCTOR`, mật khẩu sai | 1. Mở `/app/login` 2. Đăng nhập | Hiện "Email hoặc mật khẩu không đúng."; ở lại trang đăng nhập | Đúng như mong đợi | Đạt |
| TC-AUTH-008 | NT-02 | Chưa đăng nhập mở trang cần đăng nhập | Chức năng | Cao | Chưa đăng nhập |  | 1. Mở `/app/admin/staff` | Chuyển về `/app/login` | Đúng như mong đợi | Đạt |
| TC-AUTH-009 | NT-02 | Đăng xuất trên giao diện | Chức năng | Cao | Đăng nhập `RECEPTIONIST_2` |  | 1. Bấm "Đăng xuất" 2. Mở `/app/admin/staff` | Về `/app/login`; mở lại trang cần đăng nhập vẫn bị chuyển về đăng nhập | Đúng như mong đợi | Đạt |
| TC-AUTH-010 | NT-02 | Tải lại trang con | Giao diện | Trung bình | Đăng nhập `ADMIN` |  | 1. Mở `/app/admin/staff` 2. Tải lại trang | Vẫn đăng nhập, hiện đúng trang "Nhân viên" | Đúng như mong đợi | Đạt |
