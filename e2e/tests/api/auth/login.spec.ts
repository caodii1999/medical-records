// e2e/tests/api/auth/login.spec.ts
import { AuthApi } from '../../../apis/AuthApi';
import { expect, test } from '../../../fixtures';

test.describe('API đăng nhập', () => {
  test('TC-AUTH-001: đăng nhập đúng trả hồ sơ, vai trò và mã quyền', { tag: '@smoke' }, async ({ apiGuest, accounts }) => {
    const authApi = new AuthApi(await apiGuest());

    const res = await authApi.login(accounts.RECEPTIONIST);

    expect(res.status()).toBe(200);
    const user = await res.json();
    expect(user.email).toBe(accounts.RECEPTIONIST.email);
    expect(user.roles.map((role: { code: string }) => role.code)).toEqual(['receptionist']);
    expect(user.permissions).toContain('visit.manage');
    expect(user.permissions).not.toContain('staff.manage');
  });

  test('TC-AUTH-002: sai mật khẩu trả 422 INVALID_CREDENTIALS', async ({ apiGuest, accounts }) => {
    const authApi = new AuthApi(await apiGuest());

    const res = await authApi.login({ email: accounts.DOCTOR.email, password: 'mat-khau-sai' });

    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.code).toBe('INVALID_CREDENTIALS');
    expect(body.errors).toHaveProperty('email');
  });

  test('TC-AUTH-003: thiếu email và mật khẩu trả 422 kèm lỗi theo ô nhập', async ({ apiGuest }) => {
    const authApi = new AuthApi(await apiGuest());

    const res = await authApi.login({});

    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.code).toBe('VALIDATION_ERROR');
    expect(Object.keys(body.errors).sort()).toEqual(['email', 'password']);
  });

  test('TC-AUTH-004: chưa đăng nhập gọi /auth/me trả 401', async ({ apiGuest }) => {
    const authApi = new AuthApi(await apiGuest());

    const res = await authApi.me();

    expect(res.status()).toBe(401);
    expect((await res.json()).code).toBe('UNAUTHENTICATED');
  });

  test('TC-AUTH-005: đăng xuất xong thì phiên hết hiệu lực', async ({ apiAs }) => {
    const authApi = new AuthApi(await apiAs('DOCTOR'));
    expect((await authApi.me()).status()).toBe(200);

    const res = await authApi.logout();

    expect(res.status()).toBe(204);
    expect((await authApi.me()).status()).toBe(401);
  });
});
