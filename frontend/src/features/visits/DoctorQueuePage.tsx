import { useState } from 'react';
import { ApiError } from '../../api/client';
import { callNextPatient, getDoctorQueue } from '../../api/visits';
import { Alert, Button, Card, EmptyState, Skeleton, Toast } from '../../components/ui';
import { useApiData } from '../../hooks/useApiData';
import { useAuth } from '../../hooks/useAuth';
import { usePolling } from '../../hooks/usePolling';
import { formatDay } from '../../utils/format';
import { CurrentPatient } from './CurrentPatient';
import { ReconnectingAlert } from './ReconnectingAlert';
import { VisitTicketList } from './VisitTicketList';
import './visits.css';

// [CẦN XÁC NHẬN VỚI BE: khoảng thời gian tự làm mới]
const REFRESH_MS = 5_000;

export function DoctorQueuePage() {
  const { user } = useAuth();
  const [calling, setCalling] = useState(false);
  const [callError, setCallError] = useState<string>();
  const [message, setMessage] = useState<string>();

  const queue = useApiData('doctor:queue', getDoctorQueue, 'Không tải được hàng đợi khám.');
  usePolling(queue.refresh, REFRESH_MS);
  const { data } = queue;

  async function handleCallNext() {
    setCalling(true);
    setCallError(undefined);
    try {
      const visit = await callNextPatient();
      setMessage(`Đã gọi số ${visit.queue_number}, ${visit.patient.full_name}.`);
    } catch (caught) {
      setCallError(caught instanceof ApiError ? caught.message : 'Không gọi được bệnh nhân, vui lòng thử lại.');
    } finally {
      setCalling(false);
      queue.reload();
    }
  }

  return (
    <>
      <div className="visits-header">
        <div>
          <h1>Hàng đợi khám</h1>
          <p className="visits-subtitle">
            {user?.full_name} · {queue.loadedAt && `${formatDay(queue.loadedAt)} · `}Tự làm mới
          </p>
        </div>
        <Button
          size="lg"
          disabled={calling || !data || data.current !== null || data.waiting.length === 0}
          onClick={handleCallNext}
          testId="doctor-queue-call-next"
        >
          Gọi bệnh nhân
        </Button>
      </div>

      {callError && (
        <Alert variant="warning" title="Chưa gọi được bệnh nhân" testId="doctor-queue-call-error">
          {callError}
        </Alert>
      )}
      {data && queue.error && <ReconnectingAlert loadedAt={queue.loadedAt} />}
      {queue.loading && <Skeleton variant="ticket" label="Đang tải hàng đợi..." testId="doctor-queue-loading" />}
      {!queue.loading && !data && (
        <Card>
          <EmptyState
            kind="error"
            title="Không tải được hàng đợi"
            description={queue.error}
            action={<Button onClick={queue.reload}>Thử lại</Button>}
            testId="doctor-queue-error"
          />
        </Card>
      )}

      {data && (
        <>
          {data.current ? (
            <CurrentPatient visit={data.current} />
          ) : (
            <p className="visits-no-current" data-testid="doctor-queue-no-current">
              Chưa có bệnh nhân đang khám.{data.waiting.length > 0 && ' Bấm Gọi bệnh nhân để gọi người kế tiếp.'}
            </p>
          )}
          <section className="visits-waiting">
            <h2>Danh sách chờ ({data.waiting.length})</h2>
            {data.waiting.length > 0 ? (
              <VisitTicketList label="Danh sách chờ" visits={data.waiting} highlightFirst testId="doctor-queue-list" />
            ) : (
              <Card>
                <EmptyState
                  kind="done"
                  title="Không còn bệnh nhân chờ"
                  description="Lượt khám mới sẽ tự hiện ở đây khi lễ tân cấp số thứ tự."
                  testId="doctor-queue-empty"
                />
              </Card>
            )}
          </section>
        </>
      )}

      {message && (
        <Toast onClose={() => setMessage(undefined)} testId="toast-success">
          {message}
        </Toast>
      )}
    </>
  );
}
