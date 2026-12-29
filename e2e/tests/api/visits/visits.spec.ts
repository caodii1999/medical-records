// e2e/tests/api/visits/visits.spec.ts
import { VisitApi, type Visit } from '../../../apis/VisitApi';
import { expect, test } from '../../../fixtures';

const isOpen = (visit: Visit) => !['completed', 'cancelled'].includes(visit.status.code);

test.describe('API lượt khám', () => {
  test('TC-VISIT-001: tạo lượt khám, chặn tạo trùng, hủy', { tag: '@smoke' }, async ({ apiAs }) => {
    const visitApi = new VisitApi(await apiAs('RECEPTIONIST'));
    const visits: Visit[] = await (await visitApi.today()).json();
    const openPatients = visits.filter(isOpen).map((visit) => visit.patient.id);
    const free = visits.find((visit) => !openPatients.includes(visit.patient.id));
    expect(free, 'dữ liệu mẫu không phải của hôm nay, hãy chạy migrate:fresh --seed').toBeDefined();
    const doctorId = free!.doctor.id;
    const lastNumber = Math.max(...visits.filter((visit) => visit.doctor.id === doctorId).map((visit) => visit.queue_number));
    const body = { patient_id: free!.patient.id, doctor_id: doctorId, priority_type: 'pregnant', reason: 'Đau đầu' };

    const created = await visitApi.create(body);
    const duplicated = await visitApi.create(body);
    const visit: Visit = await created.json();
    const cancelled = await visitApi.cancel(visit.id);
    const cancelledAgain = await visitApi.cancel(visit.id);

    expect(created.status()).toBe(201);
    expect(visit).toMatchObject({
      queue_number: lastNumber + 1,
      status: { code: 'waiting' },
      priority_type: { code: 'pregnant' },
      reason: 'Đau đầu',
    });
    expect(duplicated.status()).toBe(409);
    expect((await duplicated.json()).code).toBe('VISIT_ALREADY_OPEN');
    expect(cancelled.status()).toBe(200);
    expect((await cancelled.json()).status.code).toBe('cancelled');
    expect(cancelledAgain.status()).toBe(409);
    expect((await cancelledAgain.json()).code).toBe('VISIT_NOT_WAITING');
  });

  test('TC-VISIT-002: thiếu bệnh nhân, bác sĩ và sai đối tượng ưu tiên trả 422', async ({ apiAs }) => {
    const visitApi = new VisitApi(await apiAs('RECEPTIONIST'));

    const res = await visitApi.create({ priority_type: 'vip' });

    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.code).toBe('VALIDATION_ERROR');
    expect(Object.keys(body.errors).sort()).toEqual(['doctor_id', 'patient_id', 'priority_type']);
  });

  test('TC-VISIT-003: danh sách chọn có bác sĩ theo chuyên khoa và đối tượng ưu tiên', async ({ apiAs }) => {
    const visitApi = new VisitApi(await apiAs('RECEPTIONIST'));

    const res = await visitApi.options();

    expect(res.status()).toBe(200);
    const { specialties, priority_types } = await res.json();
    const pediatrics = specialties.find((specialty: { code: string }) => specialty.code === 'pediatrics');
    expect(pediatrics.doctors[0]).toEqual({ id: expect.any(Number), full_name: expect.any(String) });
    expect(priority_types.map((type: { code: string }) => type.code)).toContain('elderly');
  });

  test('TC-VISIT-004: bác sĩ không được tạo lượt khám (403)', async ({ apiAs }) => {
    const visitApi = new VisitApi(await apiAs('DOCTOR'));

    const res = await visitApi.create({});

    expect(res.status()).toBe(403);
    expect((await res.json()).code).toBe('FORBIDDEN');
  });
});

test.describe('API hàng đợi khám', () => {
  test('TC-VISIT-005: bác sĩ thấy người đang khám và danh sách chờ, ưu tiên trước', { tag: '@smoke' }, async ({ apiAs }) => {
    const visitApi = new VisitApi(await apiAs('DOCTOR'));

    const res = await visitApi.doctorQueue();

    expect(res.status()).toBe(200);
    const { current, waiting }: { current: Visit | null; waiting: Visit[] } = await res.json();
    expect(current?.status.code).toBe('in_progress');
    expect(waiting.length).toBeGreaterThan(1);
    expect(waiting.every((visit) => visit.status.code === 'waiting')).toBe(true);
    const callOrder = [...waiting].sort(
      (a, b) => Number(!a.priority_type) - Number(!b.priority_type) || a.queue_number - b.queue_number,
    );
    expect(waiting).toEqual(callOrder);
  });

  test('TC-VISIT-006: đang khám dở thì không gọi người tiếp theo (409)', async ({ apiAs }) => {
    const visitApi = new VisitApi(await apiAs('DOCTOR'));

    const res = await visitApi.callNext();

    expect(res.status()).toBe(409);
    expect((await res.json()).code).toBe('VISIT_IN_PROGRESS');
  });

  test('TC-VISIT-007: lễ tân không xem được hàng đợi khám của bác sĩ (403)', async ({ apiAs }) => {
    const visitApi = new VisitApi(await apiAs('RECEPTIONIST'));

    const res = await visitApi.doctorQueue();

    expect(res.status()).toBe(403);
    expect((await res.json()).code).toBe('FORBIDDEN');
  });
});
