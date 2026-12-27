// e2e/apis/AccessLogApi.ts
import type { APIRequestContext, APIResponse } from '@playwright/test';

export type AccessLogListParams = { action?: string; from?: string; to?: string; page?: number; per_page?: number };

export class AccessLogApi {
  constructor(private readonly ctx: APIRequestContext) {}

  list(params: AccessLogListParams = {}): Promise<APIResponse> {
    return this.ctx.get('/api/v1/access-logs', { params });
  }
}
