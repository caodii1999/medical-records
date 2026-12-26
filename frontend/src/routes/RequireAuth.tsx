import { Navigate, Outlet } from 'react-router';
import { Button, EmptyState, Spinner } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import './RequireAuth.css';

export function RequireAuth() {
  const { user, error, retry } = useAuth();

  if (error) {
    return (
      <div className="auth-error">
        <EmptyState
          kind="error"
          title="Không mở được ứng dụng"
          description={`${error} Kiểm tra mạng rồi thử lại.`}
          testId="auth-error"
          action={
            <Button onClick={retry} testId="auth-error-retry">
              Thử lại
            </Button>
          }
        />
      </div>
    );
  }
  if (user === undefined) return <Spinner label="Đang kiểm tra phiên đăng nhập..." />;
  if (user === null) return <Navigate to="/login" replace />;
  return <Outlet />;
}
