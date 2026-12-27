// e2e/tests/auth.setup.ts
// Đăng nhập từng vai trò qua giao diện, lưu phiên để test giao diện dùng lại.
import { ROLES } from '../data/accounts';
import { expect, storageStateOf, test as setup } from '../fixtures';

for (const role of ROLES) {
  setup(`đăng nhập ${role}`, async ({ page, loginPage, appMenu, accounts }) => {
    const { email, password } = accounts[role];

    await loginPage.goto();
    await loginPage.login(email, password);

    await expect.poll(() => appMenu.isDisplayed()).toBe(true);
    await page.context().storageState({ path: storageStateOf(role) });
  });
}
