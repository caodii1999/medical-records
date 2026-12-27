// e2e/tests/ui/admin/staff-list.spec.ts
import { expect, storageStateOf, test } from '../../../fixtures';

test.use({ storageState: storageStateOf('ADMIN') });

test('TC-ADMIN-007: quản trị viên tìm nhân viên theo email', { tag: '@smoke' }, async ({ staffListPage, accounts }) => {
  const { email } = accounts.DOCTOR;
  await staffListPage.goto();

  await staffListPage.search(email);

  await expect.poll(() => staffListPage.getTableRows()).toEqual([expect.stringContaining(email)]);
});

test('TC-ADMIN-009: quản trị viên thêm bác sĩ', async ({ staffListPage, newDoctor }) => {
  await staffListPage.goto();

  await staffListPage.createDoctor(newDoctor);

  expect(await staffListPage.getToastMessage()).toContain(newDoctor.fullName);
  await staffListPage.search(newDoctor.email);
  await expect.poll(() => staffListPage.getTableRows()).toEqual([expect.stringContaining(newDoctor.email)]);
  expect((await staffListPage.getTableRows())[0]).toContain(newDoctor.specialty);
});
