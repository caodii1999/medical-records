// e2e/tests/api/medical-records/exam.spec.ts
import type { APIRequestContext } from '@playwright/test';
import { ExamApi } from '../../../apis/ExamApi';
import { VisitApi, type Visit } from '../../../apis/VisitApi';
import { expect, test } from '../../../fixtures';

/** Lượt khám trong dữ liệu mẫu của hôm nay: `bacsi1` có người đang khám, đang chờ và đã khám xong. */
async function sampleVisits(doctor: APIRequestContext, receptionist: APIRequestContext) {
  const { current, waiting }: { current: Visit | null; waiting: Visit[] } = await (await new VisitApi(doctor).doctorQueue()).json();
  expect(current, 'dữ liệu mẫu không phải của hôm nay, hãy chạy migrate:fresh --seed').not.toBeNull();
  const today: Visit[] = await (await new VisitApi(receptionist).today()).json();
  const ofDoctor = (visit: Visit) => visit.doctor.id === current!.doctor.id;
  return {
    current: current!.id,
    waiting: waiting[0].id,
    locked: today.find((visit) => ofDoctor(visit) && visit.status.code === 'completed')!.id,
    ofOtherDoctor: today.find((visit) => !ofDoctor(visit))!.id,
  };
}

test.describe('API khám bệnh', () => {
  test('TC-VITAL-001: lưu sinh hiệu, chỉ số không gửi lên coi như chưa đo', async ({ apiAs }) => {
    const doctor = await apiAs('DOCTOR');
    const { current } = await sampleVisits(doctor, await apiAs('RECEPTIONIST'));

    const res = await new ExamApi(doctor).saveVitalSigns(current, [
      { type: 'pulse', value: 78 },
      { type: 'temperature', value: 37.5 },
    ]);

    expect(res.status()).toBe(200);
    const { vital_signs } = await res.json();
    const values = Object.fromEntries(vital_signs.map((sign: { type: string; value: number | null }) => [sign.type, sign.value]));
    expect(values).toMatchObject({ pulse: 78, temperature: 37.5, weight: null });
  });

  test('TC-RECORD-001: lưu bệnh án rồi mở lại thấy đúng nội dung', { tag: '@smoke' }, async ({ apiAs }) => {
    const doctor = await apiAs('DOCTOR');
    const { current } = await sampleVisits(doctor, await apiAs('RECEPTIONIST'));
    const examApi = new ExamApi(doctor);

    const saved = await examApi.saveRecord(current, {
      symptoms: 'Ho có đờm, sốt nhẹ',
      examination: 'Phổi có ran ẩm',
      diagnoses: [{ code: 'J20.9' }, { code: 'I10', note: 'Theo dõi' }],
    });

    expect(saved.status()).toBe(200);
    const { medical_record } = await (await examApi.show(current)).json();
    expect(medical_record).toMatchObject({
      symptoms: 'Ho có đờm, sốt nhẹ',
      treatment_plan: null,
      diagnoses: [
        { code: 'J20.9', is_primary: true },
        { code: 'I10', is_primary: false, note: 'Theo dõi' },
      ],
      is_locked: false,
    });
  });

  test('TC-RECORD-002: sửa bệnh án đã khóa bị chặn (409)', { tag: '@smoke' }, async ({ apiAs }) => {
    const doctor = await apiAs('DOCTOR');
    const { locked } = await sampleVisits(doctor, await apiAs('RECEPTIONIST'));

    const res = await new ExamApi(doctor).saveRecord(locked, { symptoms: 'Sửa sau khi khóa', diagnoses: [{ code: 'J00' }] });

    expect(res.status()).toBe(409);
    expect((await res.json()).code).toBe('RECORD_LOCKED');
  });

  test('TC-RECORD-003: bổ sung bệnh án đã khóa', async ({ apiAs }) => {
    const doctor = await apiAs('DOCTOR');
    const { locked } = await sampleVisits(doctor, await apiAs('RECEPTIONIST'));

    const res = await new ExamApi(doctor).addAddendum(locked, 'Bệnh nhân gọi lại, đã đỡ');

    expect(res.status()).toBe(200);
    const { medical_record } = await res.json();
    expect(medical_record.addenda.at(-1)).toMatchObject({ content: 'Bệnh nhân gọi lại, đã đỡ', author: expect.any(String) });
  });

  test('TC-RECORD-004: bổ sung bệnh án chưa khóa bị chặn (409)', async ({ apiAs }) => {
    const doctor = await apiAs('DOCTOR');
    const { current } = await sampleVisits(doctor, await apiAs('RECEPTIONIST'));

    const res = await new ExamApi(doctor).addAddendum(current, 'Bổ sung');

    expect(res.status()).toBe(409);
    expect((await res.json()).code).toBe('RECORD_NOT_LOCKED');
  });

  test('TC-RECORD-005: chưa gọi khám thì không ghi được bệnh án (409)', async ({ apiAs }) => {
    const doctor = await apiAs('DOCTOR');
    const { waiting } = await sampleVisits(doctor, await apiAs('RECEPTIONIST'));

    const res = await new ExamApi(doctor).saveRecord(waiting, { diagnoses: [] });

    expect(res.status()).toBe(409);
    expect((await res.json()).code).toBe('VISIT_NOT_IN_PROGRESS');
  });

  test('TC-RECORD-006: không ghi được bệnh án của bác sĩ khác (403)', async ({ apiAs }) => {
    const doctor = await apiAs('DOCTOR');
    const { ofOtherDoctor } = await sampleVisits(doctor, await apiAs('RECEPTIONIST'));

    const res = await new ExamApi(doctor).saveRecord(ofOtherDoctor, { diagnoses: [] });

    expect(res.status()).toBe(403);
    expect((await res.json()).code).toBe('FORBIDDEN');
  });

  test('TC-RECORD-007: mã ICD-10 không có trong danh mục trả 422', async ({ apiAs }) => {
    const doctor = await apiAs('DOCTOR');
    const { current } = await sampleVisits(doctor, await apiAs('RECEPTIONIST'));

    const res = await new ExamApi(doctor).saveRecord(current, { diagnoses: [{ code: 'ZZZ' }] });

    expect(res.status()).toBe(422);
    expect((await res.json()).errors).toHaveProperty(['diagnoses.0.code']);
  });

  test('TC-RECORD-008: tìm ICD-10 theo mã và theo tên không dấu', async ({ apiAs }) => {
    const examApi = new ExamApi(await apiAs('DOCTOR'));

    const byCode = await examApi.searchIcd10('J20');
    const byName = await examApi.searchIcd10('viem phe quan');

    expect(await byCode.json()).toEqual([{ code: 'J20.9', name: expect.any(String) }]);
    expect((await byName.json()).map((item: { code: string }) => item.code)).toContain('J20.9');
  });

  test('TC-RECORD-009: lễ tân không xem được màn hình khám (403)', async ({ apiAs }) => {
    const receptionist = await apiAs('RECEPTIONIST');
    const [visit]: Visit[] = await (await new VisitApi(receptionist).today()).json();

    const res = await new ExamApi(receptionist).show(visit.id);

    expect(res.status()).toBe(403);
    expect((await res.json()).code).toBe('FORBIDDEN');
  });
});
