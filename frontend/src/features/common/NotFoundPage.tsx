import { Link } from 'react-router';
import { Card, EmptyState } from '../../components/ui';

export function NotFoundPage() {
  return (
    <Card>
      <EmptyState
        kind="search"
        title="Không tìm thấy trang"
        description="Đường dẫn không đúng hoặc trang đã được chuyển đi."
        action={<Link to="/">Về trang đầu</Link>}
        testId="not-found"
      />
    </Card>
  );
}
