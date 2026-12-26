import type { CatalogItem } from './common';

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
