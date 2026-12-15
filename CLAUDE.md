# Hướng dẫn cho công cụ AI

Dự án: Hệ thống Quản lý Bệnh án (Laravel 13 chỉ làm API, React, MySQL 8.4, Playwright).

Nguồn sự thật duy nhất về nghiệp vụ, schema, API và quy ước đặt tên là `docs/PROJECT_CONTEXT.md`. Đọc thêm theo loại việc:

- Backend, database, SQL: `docs/BACKEND_GUIDE.md`
- Frontend: `docs/FRONTEND_GUIDE.md`
- Kiểm thử (Playwright): `docs/TEST_GUIDE.md`
- Báo cáo: `docs/REPORT_GUIDE.md`

Môi trường:

- PHP 8.4, Composer, MySQL 8.4 chạy bằng Docker (`compose.yaml`). Không cài PHP hay Composer lên máy, không đổi phiên bản PHP.
- Lệnh PHP chạy trong container: `docker compose exec app php artisan ...` và `docker compose exec app composer ...`.
- Không cài thêm package (kể cả Laravel Boost) khi trưởng nhóm chưa duyệt.
