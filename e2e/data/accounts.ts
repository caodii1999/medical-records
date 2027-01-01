// e2e/data/accounts.ts

/** Tài khoản do TestAccountSeeder tạo, dùng chung mật khẩu SEED_DEFAULT_PASSWORD. */
const EMAILS = {
  RECEPTIONIST: 'letan1@phongkham.test',
  RECEPTIONIST_2: 'letan2@phongkham.test',
  DOCTOR: 'bacsi1@phongkham.test',
  // Bác sĩ có người chờ nhưng chưa khám ai trong dữ liệu mẫu
  DOCTOR_2: 'bacsi3@phongkham.test',
  ADMIN: 'admin@phongkham.test',
};

export type Role = keyof typeof EMAILS;
export type Account = { email: string; password: string };
export const ROLES = Object.keys(EMAILS) as Role[];

export function accountOf(role: Role): Account {
  const password = process.env.SEED_DEFAULT_PASSWORD;
  if (!password) throw new Error('Thiếu SEED_DEFAULT_PASSWORD: sao chép e2e/.env.e2e.example thành e2e/.env.e2e');
  return { email: EMAILS[role], password };
}

/** File lưu phiên đăng nhập của từng vai trò, do tests/auth.setup.ts sinh ra. */
export function storageStateOf(role: Role): string {
  return `playwright/.auth/${role.toLowerCase()}.json`;
}
