// e2e/tests/api/admin/staff.spec.ts
import { StaffApi } from '../../../apis/StaffApi';
import { expect, test } from '../../../fixtures';

test.describe('API nhân viên', () => {
  test('TC-ADMIN-001: quản trị viên xem danh sách nhân viên có phân trang', { tag: '@smoke' }, async ({ apiAs }) => {
    const staffApi = new StaffApi(await apiAs('ADMIN'));

    const res = await staffApi.list({ per_page: 3 });

    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.data).toHaveLength(3);
    expect(body.meta).toMatchObject({ current_page: 1, per_page: 3 });
    expect(body.data[0]).toMatchObject({ id: expect.any(Number), full_name: expect.any(String), email: expect.any(String) });
  });

  test('TC-ADMIN-002: tìm nhân viên theo email', async ({ apiAs, accounts }) => {
    const staffApi = new StaffApi(await apiAs('ADMIN'));
    const { email } = accounts.RECEPTIONIST;

    const res = await staffApi.list({ keyword: email });

    expect(res.status()).toBe(200);
    expect((await res.json()).data.map((staff: { email: string }) => staff.email)).toEqual([email]);
  });

  test('TC-ADMIN-003: số dòng mỗi trang vượt giới hạn trả 422', async ({ apiAs }) => {
    const staffApi = new StaffApi(await apiAs('ADMIN'));

    const res = await staffApi.list({ per_page: 1000 });

    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.code).toBe('VALIDATION_ERROR');
    expect(body.errors).toHaveProperty('per_page');
  });

  test('TC-ADMIN-004: bác sĩ không có quyền xem nhân viên (403)', async ({ apiAs }) => {
    const staffApi = new StaffApi(await apiAs('DOCTOR'));

    const res = await staffApi.list();

    expect(res.status()).toBe(403);
    expect((await res.json()).code).toBe('FORBIDDEN');
  });

  test('TC-ADMIN-010: thêm nhân viên trùng email trả 422', async ({ apiAs, accounts }) => {
    const staffApi = new StaffApi(await apiAs('ADMIN'));

    const res = await staffApi.create({ ...accounts.DOCTOR, full_name: 'Trùng Email', role: 'receptionist' });

    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.code).toBe('VALIDATION_ERROR');
    expect(Object.keys(body.errors)).toEqual(['email']);
  });
});
