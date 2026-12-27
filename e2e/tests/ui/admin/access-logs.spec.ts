// e2e/tests/ui/admin/access-logs.spec.ts
import { expect, storageStateOf, test } from '../../../fixtures';

test.use({ storageState: storageStateOf('ADMIN') });

test('TC-ADMIN-008: quản trị viên lọc nhật ký theo hành động', async ({ accessLogListPage, text }) => {
  const { createStaff } = text.accessLog.actions;
  await accessLogListPage.goto();

  await accessLogListPage.filterByAction(createStaff);

  await expect
    .poll(async () => {
      const rows = await accessLogListPage.getTableRows();
      return rows.length > 0 && rows.every((row) => row.includes(createStaff));
    })
    .toBe(true);
});
