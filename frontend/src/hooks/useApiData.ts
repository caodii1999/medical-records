import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { ApiError } from '../api/client';

type Loaded<T> = {
  key: string;
  data?: T;
  /** Lúc nhận được `data`. */
  loadedAt?: Date;
  error?: string;
};

/**
 * Tải dữ liệu cho màn hình. Đổi `key` thì tải lại và hủy request cũ.
 * Gọi `reload()` thì tải lại nhưng vẫn giữ dữ liệu đang hiện, kể cả khi lần tải lại bị lỗi.
 * `refresh()` giống `reload()` nhưng bỏ qua nếu đang có request chạy, dùng với usePolling
 * để mạng chậm không bị hủy request liên tục.
 */
export function useApiData<T>(key: string, loader: (signal: AbortSignal) => Promise<T>, errorMessage: string) {
  const [version, setVersion] = useState(0);
  const [loaded, setLoaded] = useState<Loaded<T>>();
  const isRequesting = useRef(false);

  const load = useEffectEvent((signal: AbortSignal) => loader(signal));
  const toMessage = useEffectEvent((error: unknown) =>
    error instanceof ApiError && error.code !== 'UNKNOWN' && error.status < 500 ? error.message : errorMessage,
  );

  useEffect(() => {
    const controller = new AbortController();
    isRequesting.current = true;
    load(controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        isRequesting.current = false;
        setLoaded({ key, data, loadedAt: new Date() });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        isRequesting.current = false;
        const message = toMessage(error);
        setLoaded((old) => ({ ...(old?.key === key ? old : { key }), error: message }));
      },
    );
    return () => controller.abort();
  }, [key, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const refresh = useCallback(() => {
    if (!isRequesting.current) reload();
  }, [reload]);
  const current = loaded?.key === key ? loaded : undefined;

  return {
    loading: !current,
    data: current?.data,
    loadedAt: current?.loadedAt,
    error: current?.error,
    reload,
    refresh,
  };
}
