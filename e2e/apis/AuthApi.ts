// e2e/apis/AuthApi.ts
import type { APIRequestContext, APIResponse } from '@playwright/test';

export class AuthApi {
  constructor(private readonly ctx: APIRequestContext) {}

  login(body: { email?: string; password?: string }): Promise<APIResponse> {
    return this.ctx.post('/api/v1/auth/login', { data: body });
  }

  logout(): Promise<APIResponse> {
    return this.ctx.post('/api/v1/auth/logout');
  }

  me(): Promise<APIResponse> {
    return this.ctx.get('/api/v1/auth/me');
  }
}
