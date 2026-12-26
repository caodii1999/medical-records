import { createContext, useContext } from 'react';
import type { AuthUser, LoginRequest } from '../types/auth';

export type AuthContextValue = {
  /** undefined: đang kiểm tra; null: chưa đăng nhập. */
  user: AuthUser | null | undefined;
  error?: string;
  retry: () => void;
  signIn: (body: LoginRequest) => Promise<AuthUser>;
  signOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth phải nằm trong AuthProvider');
  return value;
}
