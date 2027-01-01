import type { CatalogItem } from './common';

export type Gender = 'male' | 'female' | 'other';

export type Doctor = {
  id: number;
  full_name: string;
};

export type VisitPatient = {
  /** Chỉ dùng cho đường dẫn, không hiển thị. */
  id: number;
  patient_code: string;
  full_name: string;
  date_of_birth: string;
  gender: Gender;
  phone: string | null;
};

export type Visit = {
  id: number;
  visit_date: string;
  queue_number: number;
  status: CatalogItem;
  priority_type: CatalogItem | null;
  reason: string | null;
  patient: VisitPatient;
  doctor: Doctor;
  specialty: CatalogItem;
  called_at: string | null;
  created_at: string;
};

export type VisitOptions = {
  specialties: (CatalogItem & { doctors: Doctor[] })[];
  priority_types: CatalogItem[];
};

export type DoctorQueue = {
  /** Bệnh nhân đang khám. */
  current: Visit | null;
  /** Danh sách chờ theo đúng thứ tự gọi. */
  waiting: Visit[];
};
