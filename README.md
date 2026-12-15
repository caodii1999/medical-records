# Hệ thống Quản lý Bệnh án

Sản phẩm môn Lập trình Web (IE104), dùng chung database với môn Quản lý Thông tin (IE103). Một phòng khám đa khoa, ba vai trò: Lễ tân, Bác sĩ, Quản trị viên.

| Thành phần      | Công nghệ                                                 | Thư mục                      |
| --------------- | --------------------------------------------------------- | ---------------------------- |
| Backend         | Laravel 13 (PHP 8.4), chỉ làm API JSON `/api/v1/...`      | `app/`, `routes/`, `config/` |
| Database        | MySQL 8.4                                                 | `database/`                  |
| Môi trường chạy | Docker: backend, MySQL và phpMyAdmin chạy trong container | `compose.yaml`, `docker/`    |
| Frontend        | React + Vite + TypeScript (sẽ thêm)                       | `frontend/`                  |
| Kiểm thử        | Playwright theo mô hình Page Object (sẽ thêm)             | `e2e/`                       |
| Tài liệu        | Ngữ cảnh dự án, hướng dẫn theo loại việc                  | `docs/`                      |

- Chia việc và danh sách task: Google Sheet [Kế hoạch chia việc môn Web](https://docs.google.com/spreadsheets/d/1Csdc2QjzQzr8G6WiNlq7_Jxg4nlRE6E4ZQPYKmC75AE).
- Nghiệp vụ, bảng dữ liệu, quy ước đặt tên: [`docs/PROJECT_CONTEXT.md`](docs/PROJECT_CONTEXT.md).

---

## 1. Cài phần mềm (làm một lần)

Máy **không cần** cài XAMPP, PHP hay Composer. PHP, Composer và MySQL đều nằm trong Docker, nên máy ai cũng chạy cùng một phiên bản.

| Phần mềm        | Ghi chú                                                 |
| --------------- | ------------------------------------------------------- |
| Docker Desktop  | Tải ở docker.com. Trên Windows chọn dùng WSL 2 khi cài  |
| Git             | Tải ở git-scm.com                                       |
| VS Code         | Để sửa code                                             |
| Node.js bản LTS | Chưa dùng ngay; cần khi dự án có frontend và Playwright |

**Bật WSL 2 (chỉ Windows).** Mở PowerShell bằng quyền Admin, chạy `wsl --install`, rồi khởi động lại máy. Nếu lệnh báo lỗi `ERROR_ALREADY_EXISTS` nghĩa là máy đã có WSL, bỏ qua.

**Kiểm tra.** Mở Docker Desktop, chờ góc dưới hiện "Engine running", rồi mở terminal mới và chạy:

```powershell
docker --version
docker compose version
docker run --rm hello-world
```

Lệnh cuối in ra "Hello from Docker!" là được.

---

## 2. Chạy dự án lần đầu

Các lệnh dưới đây viết cho PowerShell trên Windows. Trên macOS/Linux, thay `copy` bằng `cp`.

**2.1 Tắt MySQL của XAMPP (nếu máy có XAMPP).** Mở XAMPP Control Panel, bấm Stop ở dòng MySQL. MySQL của XAMPP và MySQL trong Docker cùng dùng cổng 3306, không chạy song song được.

**2.2 Lấy code về:**

```powershell
git clone https://github.com/caodii1999/medical-records.git
cd medical-records
```

Repo để chế độ private: nhờ trưởng nhóm thêm tài khoản GitHub của bạn vào repo trước.

**2.3 Tạo file cấu hình `.env`:**

```powershell
copy .env.example .env
```

Mở `.env`, điền 2 dòng còn trống:

```
DB_PASSWORD=<tự đặt>
DB_ROOT_PASSWORD=<tự đặt, khác dòng trên>
```

Mật khẩu này chỉ dùng trên máy của bạn, mỗi người đặt khác nhau cũng được. **Không gửi file `.env` cho ai, không commit, không dán vào AI.**

**2.4 Dựng môi trường và cài thư viện:**

```powershell
docker compose build
docker compose run --rm app composer install
docker compose run --rm app php artisan key:generate
```

Lần đầu mất vài phút để tải image. Lệnh thứ hai có thể đứng chờ khoảng 30 giây trong lúc MySQL khởi tạo database, đó là bình thường.

**2.5 Bật dự án:**

```powershell
docker compose up -d
docker compose ps
```

`docker compose ps` phải có 3 dòng `app`, `mysql`, `phpmyadmin` đang chạy (`Up`), dòng `mysql` có chữ `healthy`.

**2.6 Kiểm tra trên trình duyệt:**

| Địa chỉ               | Thấy gì                                                                                                                         |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| http://127.0.0.1:8000 | Trang chào của Laravel                                                                                                          |
| http://127.0.0.1:8081 | phpMyAdmin. Đăng nhập bằng `DB_USERNAME` (mặc định `app`) và `DB_PASSWORD` trong `.env`; cột trái có database `medical_records` |

Trang Laravel tải chậm khoảng 1 giây trên Windows là bình thường.

---

## 3. Làm việc hằng ngày

Mọi lệnh chạy ở thư mục gốc `medical-records` (nơi có file `compose.yaml`), và Docker Desktop phải đang mở.

| Việc                         | Lệnh                                                                  |
| ---------------------------- | --------------------------------------------------------------------- |
| Bật dự án                    | `docker compose up -d`                                                |
| Tắt dự án (dữ liệu vẫn còn)  | `docker compose down`                                                 |
| Xem các container            | `docker compose ps`                                                   |
| Xem log của Laravel          | `docker compose logs -f app` (Ctrl+C để thoát)                        |
| Chạy lệnh artisan            | `docker compose exec app php artisan <lệnh>`                          |
| Chạy lệnh Composer           | `docker compose exec app composer <lệnh>`                             |
| Xóa sạch database để làm lại | `docker compose down -v` (**mất toàn bộ dữ liệu MySQL trên máy bạn**) |

**Sau khi `git pull`:**

- File `composer.lock` thay đổi: chạy `docker compose exec app composer install`.
- File trong `docker/` hoặc `compose.yaml` thay đổi: chạy `docker compose up -d --build`.

Các lệnh tạo bảng và dữ liệu mẫu, chạy frontend, chạy Playwright sẽ được bổ sung vào đây khi các phần đó có trong repo.

---

## 4. Lỗi thường gặp

| Hiện tượng                                                          | Cách xử lý                                                                                                                                                                             |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `error during connect` hoặc không tìm thấy Docker                   | Docker Desktop chưa mở. Mở và chờ "Engine running"                                                                                                                                     |
| `no configuration file provided: not found`                         | Đang đứng sai thư mục. `cd` vào thư mục `medical-records`                                                                                                                              |
| `ports are not available` / `port is already allocated` ở cổng 3306 | MySQL của XAMPP còn chạy. Stop trong XAMPP. Không biết chương trình nào chiếm cổng thì chạy `netstat -ano \| findstr :3306`, số cuối dòng là PID, tra trong Task Manager (tab Details) |
| Lỗi tương tự ở cổng 8000 hoặc 8081                                  | Có chương trình khác đang dùng cổng đó; kiểm tra như trên, thay `3306` bằng số cổng                                                                                                    |
| Cảnh báo `The "DB_PASSWORD" variable is not set`                    | Chưa tạo `.env`, hoặc còn để trống mật khẩu. Làm lại bước 2.3                                                                                                                          |
| Đổi mật khẩu trong `.env` nhưng phpMyAdmin vẫn báo sai mật khẩu     | MySQL chỉ đọc mật khẩu ở lần khởi tạo đầu tiên. Chạy `docker compose down -v` rồi `docker compose up -d` (mất dữ liệu cũ trên máy bạn)                                                 |
| Trang http://127.0.0.1:8000 báo lỗi                                 | Xem `docker compose logs app`, dán lỗi cho trưởng nhóm                                                                                                                                 |

---

## 5. Quy ước làm việc

- **Không commit** `.env`, `vendor/`, `node_modules/`. File `.gitignore` đã chặn sẵn; trước khi commit luôn chạy `git status` để kiểm tra.
- **Không làm thẳng trên `main`.** Tạo nhánh riêng cho mỗi task, ví dụ `feature/patients-search`, `fix/...`, `docs/...`, rồi mở Pull Request. Trưởng nhóm review và merge.
- **Commit message**: `<loại>(<module>): <mô tả tiếng Việt>`. Loại: `feat`, `fix`, `db`, `test`, `docs`, `refactor`, `chore`. Ví dụ: `feat(patients): tìm bệnh nhân theo mã`.
- **Ghi mã task** trong sheet (ví dụ `P3-01`) vào Pull Request.
- **Muốn thêm package, đổi bảng hoặc cột**: báo trưởng nhóm trước.

### Dùng AI khi làm bài

- Dán **một** file trong `docs/` vào AI theo loại việc đang làm, rồi mới đặt câu hỏi:

| Đang làm                 | Dán file                  |
| ------------------------ | ------------------------- |
| Backend, database, SQL   | `docs/BACKEND_GUIDE.md`   |
| Giao diện (Figma, React) | `docs/FRONTEND_GUIDE.md`  |
| Test case, Playwright    | `docs/TEST_GUIDE.md`      |
| Báo cáo, video demo      | `docs/REPORT_GUIDE.md`    |
| Cần toàn cảnh dự án      | `docs/PROJECT_CONTEXT.md` |

- Công cụ AI chạy trong repo (Claude Code, Codex, Cursor...) tự đọc `CLAUDE.md` hoặc `AGENTS.md`, hai file này trỏ tới `docs/`.
- Không đưa mật khẩu, file `.env`, dữ liệu cá nhân thật vào AI.
- Code do AI viết phải chạy thử trên máy trước khi commit; không dán nguyên khối code mình chưa hiểu.
- Các file trong `docs/` chỉ trưởng nhóm sửa.

---

## 6. Cấu trúc thư mục hiện tại

```
medical-records/
├── app/              # Code PHP: Controller, Model, Service
├── config/           # Cấu hình Laravel (đọc giá trị từ .env)
├── database/         # Migration, seeder; sẽ thêm database/sql/ (file SQL tạo bảng)
├── docker/php/       # Dockerfile của image PHP 8.4
├── docs/             # Tài liệu ngữ cảnh dự án
├── public/           # Thư mục duy nhất trình duyệt truy cập được
├── routes/           # Khai báo đường dẫn
├── compose.yaml      # Khai báo 3 service: app, mysql, phpmyadmin
├── .env.example      # Mẫu cấu hình; sao chép thành .env
├── AGENTS.md, CLAUDE.md  # Hướng dẫn cho công cụ AI
└── README.md
```
