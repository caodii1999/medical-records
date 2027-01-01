import type { AvatarType } from '../components/ui';
import type { Gender, VisitPatient } from '../types/visits';

const GENDER_NAME: Record<Gender, string> = {
  male: 'Nam',
  female: 'Nữ',
  other: 'Khác',
};

/** Số tuổi tròn vào ngày `onDate`. Cả hai ngày dạng 'yyyy-MM-dd'. */
export function ageOn(dateOfBirth: string, onDate: string): number {
  const years = Number(onDate.slice(0, 4)) - Number(dateOfBirth.slice(0, 4));
  return onDate.slice(5, 10) < dateOfBirth.slice(5, 10) ? years - 1 : years;
}

/** 'BN000123 · Nữ · 34 tuổi' */
export function patientSummary(patient: VisitPatient, onDate: string): string {
  const age = ageOn(patient.date_of_birth, onDate);
  return [patient.patient_code, GENDER_NAME[patient.gender], age < 1 ? 'Dưới 1 tuổi' : `${age} tuổi`].join(' · ');
}

/** Hình trang trí theo tuổi và giới tính, không liên quan đối tượng ưu tiên. */
export function patientAvatar(patient: VisitPatient, onDate: string): AvatarType {
  const age = ageOn(patient.date_of_birth, onDate);
  if (age < 16) return 'tre-em';
  if (age >= 60) return 'cao-tuoi';
  return patient.gender === 'female' ? 'nu' : 'nam';
}
