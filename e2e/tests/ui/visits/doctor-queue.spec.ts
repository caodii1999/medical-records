// e2e/tests/ui/visits/doctor-queue.spec.ts
import { VisitApi, type Visit } from '../../../apis/VisitApi';
import { expect, storageStateOf, test } from '../../../fixtures';

type DoctorQueue = { current: Visit | null; waiting: Visit[] };

const ticketsOf = (visits: Visit[]) => visits.map((visit) => expect.stringContaining(visit.patient.patient_code));

test.describe('Bác sĩ đang khám dở', () => {
  test.use({ storageState: storageStateOf('DOCTOR') });

  test('TC-VISIT-011: thấy người đang khám, danh sách chờ đúng thứ tự, chưa gọi được người tiếp', { tag: '@smoke' }, async ({ doctorQueuePage, apiAs }) => {
    const queue: DoctorQueue = await (await new VisitApi(await apiAs('DOCTOR')).doctorQueue()).json();

    await doctorQueuePage.goto();

    await expect.poll(() => doctorQueuePage.getWaitingTickets()).toEqual(ticketsOf(queue.waiting));
    expect(await doctorQueuePage.getCurrentPatient()).toContain(queue.current!.patient.full_name);
    expect(await doctorQueuePage.canCallNext()).toBe(false);
  });
});

test.describe('Bác sĩ chưa khám ai', () => {
  test.use({ storageState: storageStateOf('DOCTOR_2') });

  test('TC-VISIT-012: gọi bệnh nhân, người đầu danh sách chờ chuyển thành đang khám', async ({ doctorQueuePage, apiAs }) => {
    const { current, waiting }: DoctorQueue = await (await new VisitApi(await apiAs('DOCTOR_2')).doctorQueue()).json();
    // Chưa có API khóa bệnh án nên mỗi lần tạo dữ liệu mẫu chỉ gọi được một người
    test.skip(current !== null, 'bác sĩ này đã gọi bệnh nhân, chạy migrate:fresh --seed để thử lại');
    const [next, ...rest] = waiting;
    expect(next, 'dữ liệu mẫu không phải của hôm nay, hãy chạy migrate:fresh --seed').toBeDefined();
    await doctorQueuePage.goto();

    await doctorQueuePage.callNext();

    expect(await doctorQueuePage.getToastMessage()).toContain(next!.patient.full_name);
    expect(await doctorQueuePage.getCurrentPatient()).toContain(next!.patient.full_name);
    await expect.poll(() => doctorQueuePage.getWaitingTickets()).toEqual(ticketsOf(rest));
    expect(await doctorQueuePage.canCallNext()).toBe(false);
  });
});
