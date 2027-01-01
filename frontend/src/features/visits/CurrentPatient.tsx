import { useNavigate } from 'react-router';
import { Button, PatientFolder, Tag } from '../../components/ui';
import type { Visit } from '../../types/visits';
import { patientSummary } from '../../utils/patient';

/** Bệnh nhân bác sĩ đang khám, hiện nổi bật ở đầu hàng đợi khám. */
export function CurrentPatient({ visit }: { visit: Visit }) {
  const navigate = useNavigate();
  return (
    <PatientFolder title="Hồ sơ đang khám" withMascot testId="doctor-queue-current">
      <div className="visits-current">
        <strong className="visits-current-number">
          <span className="visually-hidden">Số thứ tự </span>
          {visit.queue_number}
        </strong>
        <div className="visits-current-patient">
          <h3>{visit.patient.full_name}</h3>
          <p>{patientSummary(visit.patient, visit.visit_date)}</p>
          {visit.reason && <p>Lý do khám: {visit.reason}</p>}
        </div>
        {visit.priority_type && <Tag variant="priority">{visit.priority_type.name}</Tag>}
        <Button onClick={() => navigate(`/visits/${visit.id}/exam`)} testId="doctor-queue-continue">
          Tiếp tục khám
        </Button>
      </div>
    </PatientFolder>
  );
}
