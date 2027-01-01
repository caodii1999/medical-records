// e2e/tests/ui/visits/today-queue.spec.ts
import { VisitApi, type Visit } from '../../../apis/VisitApi';
import { expect, storageStateOf, test } from '../../../fixtures';

test.use({ storageState: storageStateOf('RECEPTIONIST') });

const ticketsOf = (visits: Visit[]) => visits.map((visit) => expect.stringContaining(visit.patient.patient_code));

test('TC-VISIT-008: lễ tân xem hàng đợi đúng thứ tự, lọc theo bác sĩ và trạng thái', { tag: '@smoke' }, async ({ todayQueuePage, apiAs }) => {
  const visits: Visit[] = await (await new VisitApi(await apiAs('RECEPTIONIST')).today()).json();
  const { doctor, status } = visits.find((visit) => visit.status.code === 'in_progress')!;
  const ofDoctor = visits.filter((visit) => visit.doctor.id === doctor.id);
  const inProgress = ofDoctor.filter((visit) => visit.status.code === status.code);

  await todayQueuePage.goto();
  await expect.poll(() => todayQueuePage.getTickets()).toEqual(ticketsOf(visits));

  await todayQueuePage.filterByDoctor(doctor.id);
  await expect.poll(() => todayQueuePage.getTickets()).toEqual(ticketsOf(ofDoctor));

  await todayQueuePage.filterByStatus(status.name);
  await expect.poll(() => todayQueuePage.getTickets()).toEqual(ticketsOf(inProgress));
});

test('TC-VISIT-009: lễ tân hủy lượt khám đang chờ', async ({ todayQueuePage, apiAs }) => {
  const visitApi = new VisitApi(await apiAs('RECEPTIONIST'));
  const visits: Visit[] = await (await visitApi.today()).json();
  const openPatients = visits
    .filter((visit) => !['completed', 'cancelled'].includes(visit.status.code))
    .map((visit) => visit.patient.id);
  const free = visits.find((visit) => !openPatients.includes(visit.patient.id));
  expect(free, 'dữ liệu mẫu không phải của hôm nay, hãy chạy migrate:fresh --seed').toBeDefined();
  const created = await visitApi.create({ patient_id: free!.patient.id, doctor_id: free!.doctor.id });
  const visit: Visit = await created.json();
  await todayQueuePage.goto();
  await todayQueuePage.filterByStatus(visit.status.name);

  await todayQueuePage.cancelVisit(visit.patient.patient_code);

  expect(await todayQueuePage.getToastMessage()).toContain(visit.patient.full_name);
  await expect
    .poll(() => todayQueuePage.getTickets())
    .not.toContainEqual(expect.stringContaining(visit.patient.patient_code));
  const after: Visit[] = await (await visitApi.today()).json();
  expect(after.find((item) => item.id === visit.id)?.status.code).toBe('cancelled');
});

test('TC-VISIT-010: mất kết nối vẫn giữ danh sách cũ, có mạng lại thì tự hết báo', async ({ todayQueuePage }) => {
  await todayQueuePage.goto();
  await expect.poll(() => todayQueuePage.getTickets()).not.toEqual([]);
  const before = await todayQueuePage.getTickets();

  await todayQueuePage.disconnect();
  await expect.poll(() => todayQueuePage.isReconnectingDisplayed()).toBe(true);
  expect(await todayQueuePage.getTickets()).toEqual(before);

  await todayQueuePage.reconnect();
  await expect.poll(() => todayQueuePage.isReconnectingDisplayed()).toBe(false);
});
