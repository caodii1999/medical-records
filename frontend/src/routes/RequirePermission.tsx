import type { ReactNode } from 'react';
import { Card, EmptyState } from '../components/ui';
import { usePermission } from '../hooks/usePermission';

type RequirePermissionProps = {
  permission: string | string[];
  children: ReactNode;
};

/** Ẩn màn hình cho tiện dùng; kiểm tra quyền thật vẫn nằm ở backend. */
export function RequirePermission({ permission, children }: RequirePermissionProps) {
  const isAllowed = usePermission(permission);
  if (isAllowed) return children;
  return (
    <Card>
      <EmptyState
        kind="locked"
        title="Bạn không có quyền xem màn hình này"
        description="Liên hệ quản trị viên nếu cần được cấp quyền."
        testId="permission-denied"
      />
    </Card>
  );
}
