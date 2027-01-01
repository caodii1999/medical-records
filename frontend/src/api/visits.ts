import type { DoctorQueue, Visit, VisitOptions } from '../types/visits';
import { apiGet, apiPost } from './client';

export function getVisitOptions(signal?: AbortSignal) {
  return apiGet<VisitOptions>('/api/v1/visits/options', undefined, signal);
}

/** Lượt khám hôm nay của mọi bác sĩ, đã xếp đúng thứ tự. */
export function getTodayVisits(signal?: AbortSignal) {
  return apiGet<Visit[]>('/api/v1/visits/today', undefined, signal);
}

export function cancelVisit(id: number) {
  return apiPost<Visit>(`/api/v1/visits/${id}/cancel`);
}

/** Hàng đợi khám hôm nay của bác sĩ đang đăng nhập. */
export function getDoctorQueue(signal?: AbortSignal) {
  return apiGet<DoctorQueue>('/api/v1/doctor/queue', undefined, signal);
}

export function callNextPatient() {
  return apiPost<Visit>('/api/v1/doctor/queue/call-next');
}
