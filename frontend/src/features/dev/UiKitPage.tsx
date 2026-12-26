import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Alert,
  Avatar,
  Button,
  Card,
  Checkbox,
  EmptyState,
  Input,
  Modal,
  Pagination,
  PatientFolder,
  QueueTicket,
  QueueTicketList,
  Select,
  Skeleton,
  Spinner,
  Status,
  Steps,
  StockLevel,
  Table,
  Tabs,
  Tag,
  Textarea,
  Toast,
  VisitFlow,
  VisitProgress,
} from '../../components/ui';
import { visitStatusDisplay } from '../../utils/visitStatus';
import './UiKitPage.css';

const EXAM_STEPS = [
  { key: 'vitals', label: 'Sinh hiệu' },
  { key: 'record', label: 'Bệnh án' },
  { key: 'diagnosis', label: 'Chẩn đoán' },
  { key: 'prescription', label: 'Đơn thuốc' },
  { key: 'finish', label: 'Hoàn tất' },
];

const VISITS = [
  { number: 12, name: 'Nguyễn Thị Hồng Nhung', code: 'in_progress', status: 'Đang khám' },
  { number: 5, name: 'Trần Văn Phúc', code: 'waiting', status: 'Chờ khám', priority: 'Người cao tuổi' },
  { number: 13, name: 'Lê Hoàng Bảo Ngọc', code: 'waiting', status: 'Chờ khám', priority: 'Trẻ nhỏ' },
  { number: 11, name: 'Phạm Gia Hân', code: 'awaiting_payment', status: 'Chờ thanh toán' },
  { number: 10, name: 'Vũ Đức Anh', code: 'completed', status: 'Hoàn tất' },
  { number: 9, name: 'Đỗ Thị Mai', code: 'cancelled', status: 'Hủy' },
];

const VISIT_FLOW = [
  { code: 'waiting', name: 'Chờ khám', count: 2 },
  { code: 'in_progress', name: 'Đang khám', count: 1 },
  { code: 'awaiting_payment', name: 'Chờ thanh toán', count: 1 },
  { code: 'completed', name: 'Hoàn tất', count: 1 },
  { code: 'cancelled', name: 'Hủy', count: 1 },
];

const INVOICE_TABS = [
  { key: 'unpaid', label: 'Chưa thanh toán' },
  { key: 'paid', label: 'Đã thanh toán' },
];

function Row({ children }: { children: ReactNode }) {
  return <div className="ui-kit-row">{children}</div>;
}

function StatusGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="ui-kit-status-group">
      <strong>{title}</strong>
      <Row>{children}</Row>
    </div>
  );
}

/** Trang xem component khi phát triển (/app/ui-kit). Chữ ở đây chỉ để minh họa, không có trong bản build. */
export function UiKitPage() {
  const [step, setStep] = useState('prescription');
  const [tab, setTab] = useState('unpaid');
  const [visitFilter, setVisitFilter] = useState<string>();
  const [page, setPage] = useState(1);
  const [text, setText] = useState('');
  const [isChecked, setIsChecked] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isToastOpen, setIsToastOpen] = useState(false);
  const stepIndex = EXAM_STEPS.findIndex((item) => item.key === step);

  return (
    <main className="ui-kit">
      <h1>Component dùng chung</h1>

      <Card title="Steps: quy trình có thứ tự">
        <Steps
          label="Các bước khám bệnh"
          items={EXAM_STEPS}
          currentKey={step}
          doneKeys={EXAM_STEPS.slice(0, stepIndex).map((item) => item.key)}
          onChange={setStep}
          testId="demo-steps"
        />
        <Row>
          <Button
            variant="secondary"
            disabled={stepIndex === 0}
            onClick={() => setStep(EXAM_STEPS[stepIndex - 1].key)}
          >
            Quay lại
          </Button>
          <Button
            disabled={stepIndex === EXAM_STEPS.length - 1}
            onClick={() => setStep(EXAM_STEPS[stepIndex + 1].key)}
            testId="demo-steps-next"
          >
            Lưu và tiếp tục
          </Button>
        </Row>
      </Card>

      <Card title="Tabs: các phần ngang hàng">
        <Row>
          <Tabs label="Trạng thái hóa đơn" items={INVOICE_TABS} activeKey={tab} onChange={setTab} testId="demo-tabs" />
        </Row>
      </Card>

      <PatientFolder title="Hồ sơ đang khám" withMascot>
        <Row>
          <strong className="ui-kit-number">12</strong>
          <div className="ui-kit-grow">
            <h2>Nguyễn Thị Hồng Nhung</h2>
            <span>BN000123 · Nữ · 34 tuổi</span>
          </div>
          <Tag variant="allergy">Dị ứng Penicillin</Tag>
          <Button>Tiếp tục khám</Button>
        </Row>
      </PatientFolder>

      <VisitFlow items={VISIT_FLOW} activeCode={visitFilter} onChange={setVisitFilter} testId="demo-flow" />
      <QueueTicketList>
        {VISITS.filter((visit) => !visitFilter || visit.code === visitFilter).map((visit) => {
          const { ticket } = visitStatusDisplay(visit.code);
          return (
            <QueueTicket key={visit.number} queueNumber={visit.number} state={ticket}>
              <Avatar type="nu" />
              <strong className="ui-kit-grow">{visit.name}</strong>
              {visit.priority && <Tag variant="priority">{visit.priority}</Tag>}
              <div className="ui-kit-status">
                <VisitProgress code={visit.code} name={visit.status} inverse={ticket === 'current'} />
              </div>
            </QueueTicket>
          );
        })}
      </QueueTicketList>

      <Card title="Trạng thái">
        <StatusGroup title="Lượt khám">
          {VISIT_FLOW.map((status) => (
            <VisitProgress key={status.code} code={status.code} name={status.name} />
          ))}
        </StatusGroup>
        <StatusGroup title="Lịch hẹn">
          <Status state="waiting">Đã đặt</Status>
          <Status state="completed">Đã check-in</Status>
          <Status state="cancelled">Đã hủy</Status>
        </StatusGroup>
        <StatusGroup title="Thu phí">
          <Status state="waiting">Chưa thanh toán</Status>
          <Status state="completed">Đã thanh toán</Status>
        </StatusGroup>
        <StatusGroup title="Tồn kho">
          <StockLevel variant="ok" label="Đủ hàng" current={1260} minimum={200} />
          <StockLevel variant="low" label="Sắp hết hàng" current={38} minimum={40} detail="38/40" />
          <StockLevel variant="low" label="Sắp hết hàng" current={2} minimum={50} detail="2/50" />
          <StockLevel variant="expiring" label="Sắp hết hạn" detail="64 ngày" />
        </StatusGroup>
        <StatusGroup title="Tài khoản">
          <Status state="active">Đang hoạt động</Status>
          <Status state="locked">Đã khóa</Status>
        </StatusGroup>
        <StatusGroup title="Ưu tiên, dị ứng">
          <Tag variant="priority">Người cao tuổi</Tag>
          <Tag variant="allergy">Dị ứng Penicillin</Tag>
        </StatusGroup>
      </Card>

      <Card title="Button">
        <Row>
          <Button icon="plus">Thêm bệnh nhân</Button>
          <Button variant="secondary">Quay lại</Button>
          <Button variant="danger">Hủy lượt khám</Button>
          <Button variant="ghost">Đăng xuất</Button>
          <Button disabled>Gọi bệnh nhân</Button>
          <Button size="sm">Cỡ nhỏ</Button>
          <Button size="lg">Cỡ lớn</Button>
        </Row>
      </Card>

      <Card title="Ô nhập">
        <div className="ui-kit-form">
          <Input label="Họ và tên" required placeholder="Nhập họ và tên" value={text} onChange={setText} />
          <Input label="Ngày sinh" value="" onChange={() => {}} error="Vui lòng nhập ngày sinh." />
          <Select
            label="Chuyên khoa"
            placeholder="Chọn chuyên khoa"
            options={[
              { value: 'internal', label: 'Nội' },
              { value: 'ent', label: 'Tai Mũi Họng' },
            ]}
            value={text}
            onChange={setText}
          />
          <Textarea label="Lý do khám" placeholder="Nhập lý do khám" value="" onChange={() => {}} />
          <Checkbox label="Chỉ hiện chưa thanh toán" checked={isChecked} onChange={setIsChecked} />
        </div>
      </Card>

      <Alert variant="danger" title="Bệnh nhân dị ứng Penicillin" action={<Button size="sm">Đổi thuốc</Button>}>
        Amoxicillin thuộc nhóm Penicillin.
      </Alert>
      <Alert variant="warning" title="Không đủ tồn kho">
        Giảm số lượng hoặc chọn thuốc khác.
      </Alert>
      <Alert variant="success">Đã khóa bệnh án.</Alert>
      <Alert>Đang kết nối lại.</Alert>

      <Table
        columns={[
          { key: 'name', header: 'Nội dung', render: (row) => row.name },
          { key: 'price', header: 'Thành tiền', align: 'right', render: (row) => row.price },
        ]}
        rows={[
          { name: 'Khám Tai Mũi Họng', price: '150.000 ₫' },
          { name: 'Paracetamol 500mg', price: '10.000 ₫' },
        ]}
        rowKey={(row) => row.name}
      />
      <div className="ui-kit-scenes">
        <Card title="Chưa có dữ liệu">
          <EmptyState title="Chưa có lịch hẹn trong ngày" description="Chọn ngày khác hoặc đặt lịch hẹn mới." action={<Button variant="secondary">Đặt lịch hẹn</Button>} />
        </Card>
        <Card title="Tìm không ra">
          <EmptyState kind="search" title="Không tìm thấy bệnh nhân" description="Thử tìm bằng mã hoặc số điện thoại khác." action={<Button variant="secondary">Thêm bệnh nhân</Button>} />
        </Card>
        <Card title="Hết việc">
          <EmptyState kind="done" title="Không còn bệnh nhân chờ" description="Lượt khám mới sẽ tự hiện ở đây." />
        </Card>
        <Card title="Tải lỗi">
          <EmptyState kind="error" title="Không tải được dữ liệu" description="Kiểm tra kết nối rồi thử lại." action={<Button>Thử lại</Button>} />
        </Card>
        <Card title="Không có quyền">
          <EmptyState kind="locked" title="Bạn không có quyền xem màn hình này" description="Liên hệ quản trị viên nếu cần được cấp quyền." />
        </Card>
        <Card title="Đang tải">
          <Skeleton label="Đang tải danh sách..." />
        </Card>
      </div>
      <Pagination currentPage={page} lastPage={9} onChange={setPage} summary="Tổng 85 bệnh nhân" testId="demo-page" />

      <Card title="Modal, Toast, Spinner">
        <Row>
          <Button onClick={() => setIsModalOpen(true)} testId="demo-modal-open">
            Khóa bệnh án
          </Button>
          <Button variant="secondary" onClick={() => setIsToastOpen(true)}>
            Hiện thông báo
          </Button>
          <Spinner size="sm" />
        </Row>
      </Card>

      {isModalOpen && (
        <Modal
          title="Khóa bệnh án"
          size="sm"
          onClose={() => setIsModalOpen(false)}
          testId="demo-modal"
          footer={
            <>
              <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
                Quay lại
              </Button>
              <Button onClick={() => setIsModalOpen(false)}>Khóa bệnh án</Button>
            </>
          }
        >
          <p>Sau khi khóa, bệnh án không sửa được, chỉ có thể bổ sung. Tiếp tục?</p>
        </Modal>
      )}
      {isToastOpen && <Toast onClose={() => setIsToastOpen(false)}>Đã lưu đơn thuốc</Toast>}
    </main>
  );
}
