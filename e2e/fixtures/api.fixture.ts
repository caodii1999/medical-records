// e2e/fixtures/api.fixture.ts
import { test as base, type APIRequestContext, type PlaywrightWorkerArgs } from '@playwright/test';
import { accountOf, type Role } from '../data/accounts';

type ApiFixtures = {
  /** Context gọi API đã đăng nhập theo vai trò, tự đóng khi test xong. */
  apiAs: (role: Role) => Promise<APIRequestContext>;
  /** Context gọi API chưa đăng nhập, tự đóng khi test xong. */
  apiGuest: () => Promise<APIRequestContext>;
  /** Tạo context đã có cookie phiên và token CSRF của Sanctum. */
  openContext: (session?: Session) => Promise<APIRequestContext>;
};

type Session = Awaited<ReturnType<APIRequestContext['storageState']>>;

async function contextWithCsrf(
  playwright: PlaywrightWorkerArgs['playwright'],
  baseURL: string,
  session?: Session,
): Promise<APIRequestContext> {
  // Sanctum chỉ dùng cookie phiên khi Referer là địa chỉ của frontend
  const headers = { Accept: 'application/json', Referer: `${baseURL}/app/` };

  const bootstrap = await playwright.request.newContext({ baseURL, extraHTTPHeaders: headers, storageState: session });
  await bootstrap.get('/sanctum/csrf-cookie');
  const storageState = await bootstrap.storageState();
  await bootstrap.dispose();

  const token = storageState.cookies.find((cookie) => cookie.name === 'XSRF-TOKEN');
  if (!token) throw new Error(`Không lấy được cookie CSRF từ ${baseURL}, kiểm tra backend đã chạy chưa`);
  return playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { ...headers, 'X-XSRF-TOKEN': decodeURIComponent(token.value) },
    storageState,
  });
}

export const test = base.extend<ApiFixtures>({
  openContext: async ({ playwright, baseURL }, use) => {
    const opened: APIRequestContext[] = [];
    await use(async (session) => {
      const context = await contextWithCsrf(playwright, baseURL!, session);
      opened.push(context);
      return context;
    });
    await Promise.all(opened.map((context) => context.dispose()));
  },
  apiGuest: async ({ openContext }, use) => use(() => openContext()),
  apiAs: async ({ openContext }, use) =>
    use(async (role) => {
      const guest = await openContext();
      const response = await guest.post('/api/v1/auth/login', { data: accountOf(role) });
      if (!response.ok()) throw new Error(`Đăng nhập ${role} thất bại: ${response.status()} ${await response.text()}`);
      // Laravel đổi token CSRF sau khi đăng nhập nên phải lấy lại
      return openContext(await guest.storageState());
    }),
});
