import type { AccessLog, CreateStaffRequest, Staff, StaffOptions, UpdateStaffRequest } from '../types/admin';
import type { Paginated } from '../types/common';
import { apiGet, apiPost, apiPut } from './client';

type StaffFilters = { keyword: string; role: string; page: number };
type AccessLogFilters = { action: string; from: string; to: string; page: number };

export function getStaffList(filters: StaffFilters, signal?: AbortSignal) {
  return apiGet<Paginated<Staff>>('/api/v1/staff', filters, signal);
}

export function getStaffOptions(signal?: AbortSignal) {
  return apiGet<StaffOptions>('/api/v1/staff/options', undefined, signal);
}

export function createStaff(body: CreateStaffRequest) {
  return apiPost<Staff>('/api/v1/staff', body);
}

export function updateStaff(id: number, body: UpdateStaffRequest) {
  return apiPut<Staff>(`/api/v1/staff/${id}`, body);
}

export function getAccessLogs(filters: AccessLogFilters, signal?: AbortSignal) {
  return apiGet<Paginated<AccessLog>>('/api/v1/access-logs', filters, signal);
}
