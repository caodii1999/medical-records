# Hệ thống Quản lý Bệnh án

Ứng dụng web quản lý bệnh án cho phòng khám đa khoa, với ba vai trò: Lễ tân, Bác sĩ, Quản trị viên.

## Công nghệ

| Thành phần | Công nghệ |
|---|---|
| Backend | Laravel 13 (PHP 8.4), API JSON `/api/v1/...` |
| Database | MySQL 8.4 |
| Frontend | React + Vite + TypeScript |
| Kiểm thử | Playwright (Page Object) |
| Môi trường | Docker Compose |

Tài liệu dự án nằm trong [`docs/`](docs/). Nghiệp vụ, dữ liệu và quy ước đặt tên xem ở [`docs/PROJECT_CONTEXT.md`](docs/PROJECT_CONTEXT.md).

## Yêu cầu

- Docker Desktop (Windows: bật WSL 2)
- Git
- Node.js LTS (cho frontend và Playwright)

## Cài đặt

```bash
git clone https://github.com/caodii1999/medical-records.git
cd medical-records
cp .env.example .env          # Windows PowerShell: copy .env.example .env
```

Mở `.env`, điền `DB_PASSWORD` và `DB_ROOT_PASSWORD`, rồi chạy:

```bash
docker compose build
docker compose run --rm app composer install
docker compose run --rm app php artisan key:generate
docker compose up -d
docker compose exec app php artisan migrate --seed
```

Chạy frontend (mở terminal khác):

```bash
cd frontend
npm install
npm run dev
```

| Địa chỉ | Dịch vụ |
|---|---|
| http://localhost:5173/app/login | Giao diện |
| http://127.0.0.1:8000 | API |
| http://127.0.0.1:8081 | phpMyAdmin (tài khoản `DB_USERNAME` / `DB_PASSWORD`) |

Tài khoản thử (dữ liệu giả): `letan1@phongkham.test`, `letan2@phongkham.test`, `bacsi1@phongkham.test` đến `bacsi8@phongkham.test`, `admin@phongkham.test`. Mật khẩu chung là `SEED_DEFAULT_PASSWORD` trong `.env.example`.

## Lệnh thường dùng

| Việc | Lệnh |
|---|---|
| Bật / tắt | `docker compose up -d` / `docker compose down` |
| Trạng thái container | `docker compose ps` |
| Xem log ứng dụng | `docker compose logs -f app` |
| Lệnh artisan | `docker compose exec app php artisan <lệnh>` |
| Lệnh Composer | `docker compose exec app composer <lệnh>` |
| Tạo lại dữ liệu mẫu (hàng đợi tính theo hôm nay) | `docker compose exec app php artisan migrate:fresh --seed` |
| Dữ liệu mẫu lớn cho biểu đồ, báo cáo | `docker compose exec app php artisan migrate:fresh --seed --seeder=DemoSeeder` |
| Xóa dữ liệu MySQL | `docker compose down -v` |

Sau khi `git pull`: nếu có file mới trong `database/migrations/` thì chạy `docker compose exec app php artisan migrate`; nếu `composer.lock` thay đổi thì chạy `docker compose exec app composer install`; nếu `frontend/package-lock.json` thay đổi thì chạy `npm install` trong `frontend/`; nếu `compose.yaml` hoặc `docker/` thay đổi thì chạy `docker compose up -d --build`.

## Kiểm thử

Bộ test Playwright (API và giao diện) nằm trong `e2e/`. Cài một lần:

```bash
cd e2e
npm install
npx playwright install chromium
cp .env.e2e.example .env.e2e          # Windows PowerShell: copy .env.e2e.example .env.e2e
```

Bật backend (`docker compose up -d`) rồi chạy trong `e2e/`:

| Việc | Lệnh |
|---|---|
| Chạy tất cả | `npm test` |
| Chỉ API / chỉ giao diện | `npm run test:api` / `npm run test:ui` |
| Giao diện trên điện thoại (cài thêm `npx playwright install webkit`) | `npm run test:mobile` |
| Mở báo cáo | `npm run report` |

Mỗi Pull Request được GitHub Actions chạy lại toàn bộ test; chỉ merge khi CI xanh.

## Xử lý lỗi

| Lỗi | Cách xử lý |
|---|---|
| Không kết nối được Docker | Mở Docker Desktop |
| `no configuration file provided` | Chạy lệnh trong thư mục gốc dự án |
| Cổng 3306, 8000 hoặc 8081 đã bị dùng | Tắt chương trình đang chiếm cổng đó (ví dụ MySQL của XAMPP) |
| `DB_PASSWORD variable is not set` | Kiểm tra file `.env` |

## Quy ước đóng góp

- Không commit `.env`, `vendor/`, `node_modules/`.
- Mỗi task một nhánh (`feature/...`, `fix/...`, `docs/...`), mở Pull Request để review trước khi merge vào `main`.
- Commit: `<loại>(<module>): <mô tả>`, loại gồm `feat`, `fix`, `db`, `test`, `docs`, `refactor`, `chore`. Ví dụ: `feat(patients): tìm bệnh nhân theo mã`.
- Khi dùng AI, đưa kèm file hướng dẫn phù hợp trong `docs/` (`BACKEND_GUIDE.md`, `FRONTEND_GUIDE.md`, `TEST_GUIDE.md`, `REPORT_GUIDE.md`). Không đưa `.env` hay dữ liệu thật vào AI.

## Cấu trúc thư mục

```
app/            Code PHP (Controller, Model, Service)
config/         Cấu hình Laravel
database/       Migration, seeder, file SQL
docker/         Dockerfile
docs/           Tài liệu dự án
frontend/       Giao diện React
public/         Thư mục web công khai
routes/         Khai báo route
compose.yaml    Cấu hình Docker Compose
```