import { Outlet } from 'react-router';
import { Button } from '../components/ui';
import './PrintLayout.css';

/** Khung trang in A4. Thanh nút tự ẩn khi in (styles/print.css). */
export function PrintLayout() {
  return (
    <div className="print-layout">
      <div className="print-layout-actions">
        <Button variant="secondary" onClick={() => window.history.back()}>
          Quay lại
        </Button>
        <Button icon="print" onClick={() => window.print()} testId="print-submit">
          In
        </Button>
      </div>
      <main className="print-layout-page">
        <Outlet />
      </main>
    </div>
  );
}
