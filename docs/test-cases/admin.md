# Test case: Nhân viên, nhật ký truy cập (ADMIN)

Test tự động: `e2e/tests/api/admin/`, `e2e/tests/ui/admin/`.

| Mã TC | Chức năng | Tiêu đề | Loại | Ưu tiên | Tiền điều kiện | Dữ liệu test | Các bước | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-ADMIN-001 | NT-02 | Danh sách nhân viên có phân trang | API | Cao | Đăng nhập `ADMIN` | `per_page=3` | 1. GET `/api/v1/staff` | 200; đúng 3 dòng; `meta.per_page` = 3 | Đúng như mong đợi | Đạt |
| TC-ADMIN-002 | NT-02 | Tìm nhân viên theo email | API | Trung bình | Đăng nhập `ADMIN` | Email `RECEPTIONIST` | 1. GET `/api/v1/staff?keyword=<email>` | 200; đúng 1 dòng có email đó | Đúng như mong đợi | Đạt |
| TC-ADMIN-003 | NT-02 | Số dòng mỗi trang vượt giới hạn | API | Thấp | Đăng nhập `ADMIN` | `per_page=1000` | 1. GET `/api/v1/staff` | 422, `code` = `VALIDATION_ERROR`, có `errors.per_page` | Đúng như mong đợi | Đạt |
| TC-ADMIN-004 | NT-02 | Bác sĩ không có quyền xem nhân viên | Chức năng | Cao | Đăng nhập `DOCTOR` |  | 1. GET `/api/v1/staff` | 403, `code` = `FORBIDDEN` | Đúng như mong đợi | Đạt |
| TC-ADMIN-005 | NT-02 | Lễ tân không có quyền xem nhật ký | Chức năng | Cao | Đăng nhập `RECEPTIONIST` |  | 1. GET `/api/v1/access-logs` | 403, `code` = `FORBIDDEN` | Đúng như mong đợi | Đạt |
| TC-ADMIN-006 | NT-02 | Đăng nhập được ghi nhật ký | API | Cao | Đăng nhập `ADMIN` | `action=auth.login` | 1. GET `/api/v1/access-logs` | 200; mọi dòng là `auth.login`; có dòng của email `ADMIN` | Đúng như mong đợi | Đạt |
| TC-ADMIN-007 | NT-02 | Tìm nhân viên trên giao diện | Chức năng | Cao | Đăng nhập `ADMIN` | Email `DOCTOR` | 1. Mở `/app/admin/staff` 2. Nhập email 3. Bấm "Tìm" | Bảng còn đúng 1 dòng của bác sĩ đó | Đúng như mong đợi | Đạt |
| TC-ADMIN-008 | NT-02 | Lọc nhật ký theo hành động | Chức năng | Trung bình | Đăng nhập `ADMIN` | Hành động "Thêm nhân viên" | 1. Mở `/app/admin/access-logs` 2. Chọn hành động 3. Bấm "Lọc" | Bảng chỉ còn dòng "Thêm nhân viên" | Đúng như mong đợi | Đạt |
| TC-ADMIN-009 | NT-02 | Thêm bác sĩ trên giao diện | Chức năng | Cao | Đăng nhập `ADMIN` | Email chưa dùng, chuyên khoa Tai Mũi Họng | 1. Bấm "Thêm nhân viên" 2. Nhập thông tin 3. Bấm "Lưu" 4. Tìm theo email | Hiện thông báo đã thêm; tìm thấy dòng mới có đúng chuyên khoa | Đúng như mong đợi | Đạt |
| TC-ADMIN-010 | NT-02 | Thêm nhân viên trùng email | API | Cao | Đăng nhập `ADMIN` | Email `DOCTOR` | 1. POST `/api/v1/staff` | 422, `code` = `VALIDATION_ERROR`, chỉ có `errors.email` | Đúng như mong đợi | Đạt |
