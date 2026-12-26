import { useLayoutEffect, useRef } from 'react';

/**
 * Nền trượt của Tabs và Steps: đo vị trí mục có data-active="true" rồi ghi vào
 * hai biến CSS --indicator-left, --indicator-width của danh sách.
 * Chỉ trượt (class is-sliding) khi đổi mục; lúc mới mở trang hoặc đổi kích thước thì đặt ngay vào chỗ.
 */
export function useSlidingIndicator<T extends HTMLElement>(activeKey: string) {
  const listRef = useRef<T>(null);
  const previousKey = useRef(activeKey);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const place = (isSliding: boolean) => {
      const active = list.querySelector<HTMLElement>('[data-active="true"]');
      if (!active) return;
      const left = `${active.offsetLeft}px`;
      const width = `${active.offsetWidth}px`;
      const isSame =
        list.style.getPropertyValue('--indicator-left') === left &&
        list.style.getPropertyValue('--indicator-width') === width;
      if (isSame) return;
      list.classList.toggle('is-sliding', isSliding);
      list.style.setProperty('--indicator-left', left);
      list.style.setProperty('--indicator-width', width);
    };

    place(previousKey.current !== activeKey);
    previousKey.current = activeKey;

    // Đo lại khi font tải xong hoặc cửa sổ đổi kích thước.
    const observer = new ResizeObserver(() => place(false));
    for (const item of list.querySelectorAll('[data-active]')) observer.observe(item);
    return () => observer.disconnect();
  }, [activeKey]);

  return listRef;
}
