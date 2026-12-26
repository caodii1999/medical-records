import { useAuth } from './useAuth';

/** Có một trong các quyền là được. */
export function hasPermission(owned: string[], required?: string | string[]): boolean {
  if (!required) return true;
  return [required].flat().some((code) => owned.includes(code));
}

export function usePermission(required?: string | string[]): boolean {
  const { user } = useAuth();
  return hasPermission(user?.permissions ?? [], required);
}
