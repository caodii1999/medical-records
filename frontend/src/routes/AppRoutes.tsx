import { lazy, Suspense } from 'react';
import type { ComponentType } from 'react';
import { Route, Routes } from 'react-router';
import { AccessLogListPage } from '../features/admin/AccessLogListPage';
import { StaffListPage } from '../features/admin/StaffListPage';
import { LoginPage } from '../features/auth/LoginPage';
import { InProgressPage } from '../features/common/InProgressPage';
import { NotFoundPage } from '../features/common/NotFoundPage';
import { DoctorQueuePage } from '../features/visits/DoctorQueuePage';
import { TodayQueuePage } from '../features/visits/TodayQueuePage';
import { AppLayout } from '../layouts/AppLayout';
import { PrintLayout } from '../layouts/PrintLayout';
import { HomeRedirect } from './HomeRedirect';
import { RequireAuth } from './RequireAuth';
import { RequirePermission } from './RequirePermission';
import { routeTable } from './routeTable';
import type { AppRoute } from './routeTable';

/**
 * Gắn component cho từng đường dẫn trong routeTable, ví dụ:
 *   'visits/today': TodayQueuePage,
 * Đường dẫn chưa gắn thì hiện trang "Đang phát triển".
 */
const PAGES: Record<string, ComponentType> = {
  'visits/today': TodayQueuePage,
  'doctor/queue': DoctorQueuePage,
  'admin/staff': StaffListPage,
  'admin/access-logs': AccessLogListPage,
};

// Trang xem component, chỉ có khi chạy npm run dev.
const UiKitPage = import.meta.env.DEV
  ? lazy(() => import('../features/dev/UiKitPage').then((module) => ({ default: module.UiKitPage })))
  : null;

function renderRoute(route: AppRoute) {
  const Page = PAGES[route.path];
  return (
    <Route
      key={route.path}
      path={route.path}
      element={
        <RequirePermission permission={route.permission}>
          {Page ? <Page /> : <InProgressPage route={route} />}
        </RequirePermission>
      }
    />
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      {UiKitPage && (
        <Route
          path="/ui-kit"
          element={
            <Suspense>
              <UiKitPage />
            </Suspense>
          }
        />
      )}
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomeRedirect />} />
          {routeTable.filter((route) => route.layout !== 'print').map(renderRoute)}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route element={<PrintLayout />}>{routeTable.filter((route) => route.layout === 'print').map(renderRoute)}</Route>
      </Route>
    </Routes>
  );
}
