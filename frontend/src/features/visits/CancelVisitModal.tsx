import { useState } from 'react';
import { ApiError } from '../../api/client';
import { cancelVisit } from '../../api/visits';
import { Alert, Button, Modal } from '../../components/ui';
import type { Visit } from '../../types/visits';

type CancelVisitModalProps = {
  visit: Visit;
  onClose: () => void;
  onCancelled: (visit: Visit) => void;
  /** Không hủy được vì lượt khám đã đổi trạng thái: danh sách cần tải lại. */
  onConflict: () => void;
};

export function CancelVisitModal({ visit, onClose, onCancelled, onConflict }: CancelVisitModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();
  const [isConflict, setIsConflict] = useState(false);

  async function handleConfirm() {
    setSubmitting(true);
    setError(undefined);
    try {
      onCancelled(await cancelVisit(visit.id));
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Không hủy được lượt khám, vui lòng thử lại.');
      if (caught instanceof ApiError && caught.status === 409) {
        setIsConflict(true);
        onConflict();
      }
      setSubmitting(false);
    }
  }

  return (
    <Modal
      title="Hủy lượt khám"
      size="sm"
      onClose={onClose}
      testId="visit-cancel-confirm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} testId="visit-cancel-back">
            Quay lại
          </Button>
          <Button variant="danger" disabled={submitting || isConflict} onClick={handleConfirm} testId="visit-cancel-submit">
            Hủy lượt khám
          </Button>
        </>
      }
    >
      <p>
        Hủy lượt khám số {visit.queue_number} của {visit.patient.full_name} ({visit.patient.patient_code})? Số thứ tự này
        không dùng lại được, bệnh nhân muốn khám phải lấy số mới.
      </p>
      {error && (
        <Alert variant="danger" testId="visit-cancel-error">
          {error}
        </Alert>
      )}
    </Modal>
  );
}
