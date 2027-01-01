const moneyFormat = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

/** 150000 → 150.000 ₫ */
export function formatMoney(value: number): string {
  return moneyFormat.format(value);
}

/** '2026-11-20' hoặc '2026-11-20T14:05:00+07:00' → 20/11/2026. Không đổi múi giờ. */
export function formatDate(value: string): string {
  const [year, month, day] = value.slice(0, 10).split('-');
  return `${day}/${month}/${year}`;
}

/** '2026-11-20T14:05:00+07:00' → 20/11/2026 14:05. Không đổi múi giờ. */
export function formatDateTime(value: string): string {
  return `${formatDate(value)} ${value.slice(11, 16)}`;
}

/** Giờ trên máy người dùng → 09:42 */
export function formatTime(value: Date): string {
  return value.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
}

/** Ngày trên máy người dùng → 20/11/2026 */
export function formatDay(value: Date): string {
  return value.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
