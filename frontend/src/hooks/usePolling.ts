import { useEffect, useEffectEvent } from 'react';

/** Gọi lại `callback` sau mỗi `intervalMs`. Tạm dừng khi người dùng chuyển sang tab khác. */
export function usePolling(callback: () => void, intervalMs: number) {
  const run = useEffectEvent(() => {
    if (!document.hidden) callback();
  });

  useEffect(() => {
    const timer = window.setInterval(() => run(), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
}
