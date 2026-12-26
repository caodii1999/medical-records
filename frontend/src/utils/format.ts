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
