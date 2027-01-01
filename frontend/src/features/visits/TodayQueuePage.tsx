import { useState } from 'react';
import { useNavigate } from 'react-router';
import { getTodayVisits, getVisitOptions } from '../../api/visits';
import { Button, Card, EmptyState, Select, Skeleton, Toast, VisitFlow } from '../../components/ui';
import { useApiData } from '../../hooks/useApiData';
import { usePermission } from '../../hooks/usePermission';
import { usePolling } from '../../hooks/usePolling';
import type { Visit } from '../../types/visits';
import { formatDay } from '../../utils/format';
import { countByStatus } from '../../utils/visitStatus';
import { CancelVisitModal } from './CancelVisitModal';
import { ReconnectingAlert } from './ReconnectingAlert';
import { VisitTicketList } from './VisitTicketList';
import './visits.css';

// [CẦN XÁC NHẬN VỚI BE: khoảng thời gian tự làm mới]
const REFRESH_MS = 10_000;

export function TodayQueuePage() {
  const navigate = useNavigate();
  const canBill = usePermission('billing.manage');
  const [doctorId, setDoctorId] = useState('');
  const [statusCode, setStatusCode] = useState<string>();
  const [cancelling, setCancelling] = useState<Visit>();
  const [message, setMessage] = useState<string>();

  const queue = useApiData('visits:today', getTodayVisits, 'Không tải được hàng đợi hôm nay.');
  const options = useApiData('visits:options', getVisitOptions, 'Không tải được danh sách bác sĩ.');
  usePolling(queue.refresh, REFRESH_MS);

  const allVisits = queue.data ?? [];
  const doctorVisits = doctorId ? allVisits.filter((visit) => String(visit.doctor.id) === doctorId) : allVisits;
  const visits = statusCode ? doctorVisits.filter((visit) => visit.status.code === statusCode) : doctorVisits;

  const doctorOptions = (options.data?.specialties ?? []).flatMap((specialty) =>
    specialty.doctors.map((doctor) => ({ value: String(doctor.id), label: `${doctor.full_name} (${specialty.name})` })),
  );

  function handleCancelled(visit: Visit) {
    setCancelling(undefined);
    setMessage(`Đã hủy lượt khám số ${visit.queue_number} của ${visit.patient.full_name}.`);
    queue.reload();
  }

  function renderAction(visit: Visit) {
    if (visit.status.code === 'waiting') {
      return (
        <Button variant="ghost" size="sm" onClick={() => setCancelling(visit)} testId={`visit-cancel-${visit.id}`}>
          Hủy lượt khám
        </Button>
      );
    }
    if (visit.status.code === 'awaiting_payment' && canBill) {
      return (
        <Button variant="secondary" size="sm" onClick={() => navigate('/billing/invoices')} testId={`visit-bill-${visit.id}`}>
          Thu phí
        </Button>
      );
    }
    return null;
  }

  function renderList() {
    if (queue.loading) return <Skeleton variant="ticket" label="Đang tải hàng đợi..." testId="queue-loading" />;
    if (!queue.data) {
      return (
        <Card>
          <EmptyState
            kind="error"
            title="Không tải được hàng đợi"
            description={queue.error}
            action={<Button onClick={queue.reload}>Thử lại</Button>}
            testId="queue-error"
          />
        </Card>
      );
    }
    if (visits.length === 0) {
      const isFiltered = allVisits.length > 0;
      return (
        <Card>
          <EmptyState
            kind={isFiltered ? 'search' : 'empty'}
            title={isFiltered ? 'Không có lượt khám phù hợp' : 'Chưa có lượt khám hôm nay'}
            description={
              isFiltered ? 'Thử chọn bác sĩ hoặc trạng thái khác.' : 'Lượt khám mới sẽ hiện ở đây sau khi cấp số thứ tự.'
            }
            testId="queue-empty"
          />
        </Card>
      );
    }
    return <VisitTicketList label="Hàng đợi hôm nay" visits={visits} renderAction={renderAction} testId="queue-list" />;
  }

  return (
    <>
      <div className="visits-header">
        <div>
          <h1>Hàng đợi hôm nay</h1>
          <p className="visits-subtitle">{queue.loadedAt && `${formatDay(queue.loadedAt)} · `}Tự làm mới</p>
        </div>
        <div className="visits-header-actions">
          <div className="visits-doctor-filter">
            <Select
              label="Bác sĩ"
              value={doctorId}
              onChange={setDoctorId}
              placeholder="Tất cả bác sĩ"
              options={doctorOptions}
              error={options.data ? undefined : options.error}
              testId="queue-doctor-filter"
            />
          </div>
          <Button onClick={() => navigate('/visits/new')} testId="queue-create-visit">
            Tạo lượt khám
          </Button>
        </div>
      </div>

      {queue.data && queue.error && <ReconnectingAlert loadedAt={queue.loadedAt} />}
      {allVisits.length > 0 && (
        <VisitFlow
          items={countByStatus(
            allVisits.map((visit) => visit.status),
            doctorVisits.map((visit) => visit.status),
          )}
          activeCode={statusCode}
          onChange={setStatusCode}
          testId="queue-flow"
        />
      )}
      {renderList()}

      {cancelling && (
        <CancelVisitModal
          visit={cancelling}
          onClose={() => setCancelling(undefined)}
          onCancelled={handleCancelled}
          onConflict={queue.reload}
        />
      )}
      {message && (
        <Toast onClose={() => setMessage(undefined)} testId="toast-success">
          {message}
        </Toast>
      )}
    </>
  );
}
