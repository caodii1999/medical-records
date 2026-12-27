// e2e/fixtures/pages.fixture.ts
import { AccessLogListPage } from '../pages/AccessLogListPage';
import { AppHeader } from '../pages/AppHeader';
import { AppMenu } from '../pages/AppMenu';
import { LoginPage } from '../pages/LoginPage';
import { StaffListPage } from '../pages/StaffListPage';
import { test as base } from './locale.fixture';

type PageFixtures = {
  appHeader: AppHeader;
  appMenu: AppMenu;
  loginPage: LoginPage;
  staffListPage: StaffListPage;
  accessLogListPage: AccessLogListPage;
};

export const test = base.extend<PageFixtures>({
  appHeader: async ({ page, text }, use) => use(new AppHeader(page, text)),
  appMenu: async ({ page, text }, use) => use(new AppMenu(page, text)),
  loginPage: async ({ page, text }, use) => use(new LoginPage(page, text)),
  staffListPage: async ({ page, text }, use) => use(new StaffListPage(page, text)),
  accessLogListPage: async ({ page, text }, use) => use(new AccessLogListPage(page, text)),
});
