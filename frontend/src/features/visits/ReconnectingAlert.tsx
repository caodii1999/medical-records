import { Alert } from '../../components/ui';
import { formatTime } from '../../utils/format';

/** Hiện khi lần tự làm mới gần nhất bị lỗi nhưng vẫn còn dữ liệu cũ trên màn hình. */
export function ReconnectingAlert({ loadedAt }: { loadedAt?: Date }) {
  return (
    <Alert title="Đang kết nối lại" testId="queue-reconnecting">
      {loadedAt && `Danh sách bên dưới là dữ liệu lúc ${formatTime(loadedAt)}, có thể chưa mới nhất.`}
    </Alert>
  );
}
