import type { CatalogItem } from './common';

// [CẦN XÁC NHẬN VỚI BE: tên field của GET /api/v1/auth/me, chưa có openapi.yaml]
export type AuthUser = {
  full_name: string;
  email: string;
  roles: CatalogItem[];
  permissions: string[];
};

export type LoginRequest = {
  email: string;
  password: string;
};
