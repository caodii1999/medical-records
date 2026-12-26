import type { AuthUser, LoginRequest } from '../types/auth';
import { apiGet, apiPost } from './client';

export function getCurrentUser(signal?: AbortSignal) {
  return apiGet<AuthUser>('/api/v1/auth/me', undefined, signal);
}

export function login(body: LoginRequest) {
  return apiPost<void>('/api/v1/auth/login', body);
}

export function logout() {
  return apiPost<void>('/api/v1/auth/logout');
}
