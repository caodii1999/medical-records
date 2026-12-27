// e2e/apis/StaffApi.ts
import type { APIRequestContext, APIResponse } from '@playwright/test';

export type StaffListParams = { keyword?: string; role?: string; page?: number; per_page?: number };
export type CreateStaffBody = { full_name: string; email: string; password: string; role: string; specialty?: string };

export class StaffApi {
  constructor(private readonly ctx: APIRequestContext) {}

  list(params: StaffListParams = {}): Promise<APIResponse> {
    return this.ctx.get('/api/v1/staff', { params });
  }

  create(body: CreateStaffBody): Promise<APIResponse> {
    return this.ctx.post('/api/v1/staff', { data: body });
  }
}
