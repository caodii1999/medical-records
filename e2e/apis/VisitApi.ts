// e2e/apis/VisitApi.ts
import type { APIRequestContext, APIResponse } from '@playwright/test';

export type CreateVisitBody = { patient_id: number; doctor_id: number; priority_type?: string; reason?: string };
export type Visit = {
  id: number;
  queue_number: number;
  status: { code: string; name: string };
  priority_type: { code: string } | null;
  patient: { id: number; patient_code: string; full_name: string };
  doctor: { id: number; full_name: string };
};

export class VisitApi {
  constructor(private readonly ctx: APIRequestContext) {}

  options(): Promise<APIResponse> {
    return this.ctx.get('/api/v1/visits/options');
  }

  today(params: { doctor_id?: number } = {}): Promise<APIResponse> {
    return this.ctx.get('/api/v1/visits/today', { params });
  }

  create(body: Partial<CreateVisitBody>): Promise<APIResponse> {
    return this.ctx.post('/api/v1/visits', { data: body });
  }

  cancel(id: number): Promise<APIResponse> {
    return this.ctx.post(`/api/v1/visits/${id}/cancel`);
  }

  doctorQueue(): Promise<APIResponse> {
    return this.ctx.get('/api/v1/doctor/queue');
  }

  callNext(): Promise<APIResponse> {
    return this.ctx.post('/api/v1/doctor/queue/call-next');
  }
}
