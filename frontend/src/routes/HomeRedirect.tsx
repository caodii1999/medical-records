import { Navigate } from 'react-router';
import { Alert } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { hasPermission } from '../hooks/usePermission';
import { routeTable } from './routeTable';

/** Đường dẫn "/": chuyển đến màn hình đầu tiên trên menu mà người dùng được phép. */
export function HomeRedirect() {
  const { user } = useAuth();
  const home = routeTable.find((route) => route.group && hasPermission(user?.permissions ?? [], route.permission));
  if (home) return <Navigate to={`/${home.path}`} replace />;
  return <Alert variant="warning">Tài khoản chưa được cấp quyền nào. Liên hệ quản trị viên.</Alert>;
}
