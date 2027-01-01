import type { ReactNode } from 'react';
import { Avatar, QueueTicket, QueueTicketList, Tag, VisitProgress } from '../../components/ui';
import type { Visit } from '../../types/visits';
import { patientAvatar } from '../../utils/patient';
import { visitStatusDisplay } from '../../utils/visitStatus';
import './VisitTicketList.css';

type VisitTicketListProps = {
  /** Đọc cho người dùng trình đọc màn hình, ví dụ "Danh sách chờ". */
  label: string;
  /** Giữ đúng thứ tự API trả về. */
  visits: Visit[];
  /** Phiếu đầu danh sách là người kế tiếp được gọi. */
  highlightFirst?: boolean;
  /** Có thì hiện thêm cột bác sĩ và cột thao tác. */
  renderAction?: (visit: Visit) => ReactNode;
  testId?: string;
};

/** Danh sách lượt khám dạng phiếu, dùng cho hàng đợi hôm nay và hàng đợi khám. */
export function VisitTicketList({ label, visits, highlightFirst, renderAction, testId }: VisitTicketListProps) {
  return (
    <div className={`visit-ticket-list${renderAction ? ' has-actions' : ''}`}>
      <div className="visit-ticket-columns" aria-hidden="true">
        <span className="visit-ticket-columns-number">Số thứ tự</span>
        <div className="visit-ticket">
          <span className="visit-ticket-code">Mã bệnh nhân</span>
          <span className="visit-ticket-patient">Họ và tên</span>
          {renderAction && <span className="visit-ticket-doctor">Bác sĩ</span>}
          <span className="visit-ticket-priority">Ưu tiên</span>
          <span className="visit-ticket-status">Trạng thái</span>
          {renderAction && <span className="visit-ticket-action">Thao tác</span>}
        </div>
      </div>
      <QueueTicketList label={label} testId={testId}>
        {visits.map((visit, index) => {
          const { ticket } = visitStatusDisplay(visit.status.code);
          return (
            <QueueTicket
              key={visit.id}
              queueNumber={visit.queue_number}
              state={highlightFirst && index === 0 ? 'next' : ticket}
              testId={`queue-row-${visit.id}`}
            >
              <div className="visit-ticket">
                <span className="visit-ticket-code">{visit.patient.patient_code}</span>
                <span className="visit-ticket-patient">
                  <Avatar type={patientAvatar(visit.patient, visit.visit_date)} />
                  <span className="visit-ticket-name">{visit.patient.full_name}</span>
                </span>
                {renderAction && <span className="visit-ticket-doctor">{visit.doctor.full_name}</span>}
                <span className="visit-ticket-priority">
                  {visit.priority_type && <Tag variant="priority">{visit.priority_type.name}</Tag>}
                </span>
                <span className="visit-ticket-status">
                  <VisitProgress code={visit.status.code} name={visit.status.name} inverse={ticket === 'current'} />
                </span>
                {renderAction && <span className="visit-ticket-action">{renderAction(visit)}</span>}
              </div>
            </QueueTicket>
          );
        })}
      </QueueTicketList>
    </div>
  );
}
