import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { ApiError } from '../api/client';

type Loaded<T> = {
  key: string;
  data?: T;
  error?: string;
};

/**
 * Tải dữ liệu cho màn hình. Đổi `key` thì tải lại và hủy request cũ.
 * Gọi `reload()` thì tải lại nhưng vẫn giữ dữ liệu đang hiện, kể cả khi lần tải lại bị lỗi.
 */
export function useApiData<T>(key: string, loader: (signal: AbortSignal) => Promise<T>, errorMessage: string) {
  const [version, setVersion] = useState(0);
  const [loaded, setLoaded] = useState<Loaded<T>>();

  const load = useEffectEvent((signal: AbortSignal) => loader(signal));
  const toMessage = useEffectEvent((error: unknown) =>
    error instanceof ApiError && error.code !== 'UNKNOWN' && error.status < 500 ? error.message : errorMessage,
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setLoaded({ key, data });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        const message = toMessage(error);
        setLoaded((old) => ({ key, data: old?.key === key ? old.data : undefined, error: message }));
      },
    );
    return () => controller.abort();
  }, [key, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const current = loaded?.key === key ? loaded : undefined;

  return { loading: !current, data: current?.data, error: current?.error, reload };
}
