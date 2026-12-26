import { Card, EmptyState } from '../../components/ui';
import type { AppRoute } from '../../routes/routeTable';

export function InProgressPage({ route }: { route: AppRoute }) {
  return (
    <>
      <h1>{route.label}</h1>
      <Card>
        <EmptyState
          title="Đang phát triển"
          description={`Màn hình này do phần ${route.part} thực hiện.`}
          testId="in-progress"
        />
      </Card>
    </>
  );
}
