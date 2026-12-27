// e2e/fixtures/data.fixture.ts
import { test as base } from '@playwright/test';
import { accountOf, ROLES, type Account, type Role } from '../data/accounts';

export type NewDoctor = Account & { fullName: string; specialty: string };

type DataFixtures = {
  /** Tài khoản có sẵn theo vai trò. */
  accounts: Record<Role, Account>;
  /** Bác sĩ chưa có trong hệ thống, email khác nhau ở mỗi test. */
  newDoctor: NewDoctor;
};

/** Hậu tố duy nhất để dữ liệu tự tạo của các test không trùng nhau. */
function uniqueSuffix(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export const test = base.extend<DataFixtures>({
  accounts: async ({}, use) =>
    use(Object.fromEntries(ROLES.map((role) => [role, accountOf(role)])) as Record<Role, Account>),
  newDoctor: async ({ accounts }, use) => {
    const suffix = uniqueSuffix();
    await use({
      fullName: `Bác Sĩ Thử ${suffix}`,
      email: `${suffix}@phongkham.test`,
      password: accounts.ADMIN.password,
      specialty: 'Tai Mũi Họng',
    });
  },
});
