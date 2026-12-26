import type { CatalogItem } from './common';

export type Staff = {
  id: number;
  full_name: string;
  phone: string | null;
  email: string | null;
  is_active: boolean;
  specialty: CatalogItem | null;
  roles: CatalogItem[];
};

export type StaffOptions = {
  roles: CatalogItem[];
  specialties: CatalogItem[];
};

export type CreateStaffRequest = {
  full_name: string;
  phone: string;
  email: string;
  password: string;
  role: string;
  specialty: string;
};

export type UpdateStaffRequest = CreateStaffRequest & { is_active: boolean };

export type AccessLog = {
  id: number;
  action: string;
  entity_type: string | null;
  entity_id: number | null;
  detail: string | null;
  ip_address: string | null;
  created_at: string;
  account: { id: number; email: string } | null;
};
