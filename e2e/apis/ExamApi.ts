// e2e/apis/ExamApi.ts
import type { APIRequestContext, APIResponse } from '@playwright/test';

export type SaveRecordBody = {
  symptoms?: string | null;
  examination?: string | null;
  treatment_plan?: string | null;
  diagnoses: { code: string; note?: string | null }[];
};

export class ExamApi {
  constructor(private readonly ctx: APIRequestContext) {}

  show(visitId: number): Promise<APIResponse> {
    return this.ctx.get(`/api/v1/visits/${visitId}/exam`);
  }

  saveVitalSigns(visitId: number, vitalSigns: { type: string; value: number }[]): Promise<APIResponse> {
    return this.ctx.put(`/api/v1/visits/${visitId}/vital-signs`, { data: { vital_signs: vitalSigns } });
  }

  saveRecord(visitId: number, body: SaveRecordBody): Promise<APIResponse> {
    return this.ctx.put(`/api/v1/visits/${visitId}/medical-record`, { data: body });
  }

  addAddendum(visitId: number, content: string): Promise<APIResponse> {
    return this.ctx.post(`/api/v1/visits/${visitId}/medical-record/addenda`, { data: { content } });
  }

  searchIcd10(keyword: string): Promise<APIResponse> {
    return this.ctx.get('/api/v1/icd10-codes', { params: { keyword } });
  }
}
