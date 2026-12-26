import { useCallback, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { getCurrentUser, login, logout } from '../../api/auth';
import { ApiError } from '../../api/client';
import { useApiData } from '../../hooks/useApiData';
import { AuthContext } from '../../hooks/useAuth';
import type { AuthUser, LoginRequest } from '../../types/auth';

async function loadUser(signal: AbortSignal): Promise<AuthUser | null> {
  try {
    return await getCurrentUser(signal);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, error, reload } = useApiData('auth:me', loadUser, 'Không kiểm tra được phiên đăng nhập.');
  // Kết quả đăng nhập, đăng xuất trong phiên này được ưu tiên hơn lần kiểm tra đầu tiên.
  const [override, setOverride] = useState<AuthUser | null>();
  const user = override === undefined ? data : override;

  const signIn = useCallback(async (body: LoginRequest) => {
    await login(body);
    const signedIn = await getCurrentUser();
    setOverride(signedIn);
    return signedIn;
  }, []);

  const signOut = useCallback(async () => {
    await logout();
    setOverride(null);
  }, []);

  const value = useMemo(
    () => ({ user, error: user === undefined ? error : undefined, retry: reload, signIn, signOut }),
    [user, error, reload, signIn, signOut],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
