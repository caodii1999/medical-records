// e2e/tests/ui/auth/login.spec.ts
import { expect, storageStateOf, test } from '../../../fixtures';

test.describe('Chưa đăng nhập', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('TC-AUTH-006: lễ tân đăng nhập thấy menu theo quyền', { tag: '@smoke' }, async ({ loginPage, appHeader, appMenu, accounts, text }) => {
    await loginPage.goto();
    await loginPage.login(accounts.RECEPTIONIST.email, accounts.RECEPTIONIST.password);

    expect(await appHeader.getCurrentUser()).toContain(text.roles.receptionist);
    const menuItems = await appMenu.getItems();
    expect(menuItems).toEqual(expect.arrayContaining([text.menu.patients, text.menu.createVisit]));
    expect(menuItems).not.toContain(text.menu.staff);
  });

  test('TC-AUTH-007: sai mật khẩu hiện lỗi và ở lại trang đăng nhập', async ({ loginPage, accounts }) => {
    await loginPage.goto();
    await loginPage.login(accounts.DOCTOR.email, 'mat-khau-sai');

    await expect.poll(() => loginPage.isInvalidCredentialsErrorDisplayed()).toBe(true);
    expect(await loginPage.isPageDisplayed()).toBe(true);
  });

  test('TC-AUTH-008: mở trang cần đăng nhập bị chuyển về đăng nhập', async ({ loginPage, staffListPage }) => {
    await staffListPage.goto();

    await expect.poll(() => loginPage.isPageDisplayed()).toBe(true);
  });

  // Đăng nhập riêng vì đăng xuất hủy luôn phiên đã lưu mà test khác đang dùng
  test('TC-AUTH-009: đăng xuất quay về trang đăng nhập', async ({ loginPage, appHeader, staffListPage, accounts }) => {
    await loginPage.goto();
    await loginPage.login(accounts.RECEPTIONIST_2.email, accounts.RECEPTIONIST_2.password);

    await appHeader.logout();

    await expect.poll(() => loginPage.isPageDisplayed()).toBe(true);
    await staffListPage.goto();
    await expect.poll(() => loginPage.isPageDisplayed()).toBe(true);
  });
});

test.describe('Đã đăng nhập', () => {
  test.use({ storageState: storageStateOf('ADMIN') });

  test('TC-AUTH-010: tải lại trang con vẫn giữ phiên và không báo 404', async ({ staffListPage }) => {
    await staffListPage.goto();
    await staffListPage.reload();

    await expect.poll(() => staffListPage.isPageDisplayed()).toBe(true);
  });
});
