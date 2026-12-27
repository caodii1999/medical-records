// e2e/tests/api/admin/access-logs.spec.ts
import { AccessLogApi } from '../../../apis/AccessLogApi';
import { expect, test } from '../../../fixtures';

test.describe('API nhật ký truy cập', () => {
  test('TC-ADMIN-005: lễ tân không có quyền xem nhật ký (403)', async ({ apiAs }) => {
    const accessLogApi = new AccessLogApi(await apiAs('RECEPTIONIST'));

    const res = await accessLogApi.list();

    expect(res.status()).toBe(403);
    expect((await res.json()).code).toBe('FORBIDDEN');
  });

  test('TC-ADMIN-006: đăng nhập được ghi vào nhật ký truy cập', async ({ apiAs, accounts }) => {
    const accessLogApi = new AccessLogApi(await apiAs('ADMIN'));

    const res = await accessLogApi.list({ action: 'auth.login', per_page: 50 });

    expect(res.status()).toBe(200);
    const logs: { action: string; account: { email: string } | null }[] = (await res.json()).data;
    expect(logs.every((log) => log.action === 'auth.login')).toBe(true);
    expect(logs.map((log) => log.account?.email)).toContain(accounts.ADMIN.email);
  });
});
