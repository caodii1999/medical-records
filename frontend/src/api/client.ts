type QueryParams = Record<string, string | number | boolean | undefined>;

type RequestOptions = {
  params?: QueryParams;
  body?: unknown;
  signal?: AbortSignal;
};

type ErrorBody = {
  message?: string;
  code?: string;
  errors?: Record<string, string[]>;
};

const SYSTEM_ERROR_MESSAGE = 'Có lỗi xảy ra, vui lòng thử lại.';

export class ApiError extends Error {
  status: number;
  code: string;
  fieldErrors?: Record<string, string[]>;

  constructor(status: number, code: string, message: string, fieldErrors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

function readCookie(name: string): string | undefined {
  const pair = document.cookie.split('; ').find((item) => item.startsWith(`${name}=`));
  return pair && decodeURIComponent(pair.slice(name.length + 1));
}

async function loadCsrfCookie(signal?: AbortSignal) {
  await fetch('/sanctum/csrf-cookie', { credentials: 'same-origin', signal });
}

function buildUrl(path: string, params: QueryParams = {}): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}

async function toApiError(response: Response): Promise<ApiError> {
  const body: ErrorBody = await response.json().catch(() => ({}));
  // Lỗi hệ thống hoặc lỗi không theo khuôn của dự án (không có code): không hiện chi tiết kỹ thuật.
  const isKnown = response.status < 500 && body.code;
  const message = (isKnown && body.message) || SYSTEM_ERROR_MESSAGE;
  return new ApiError(response.status, body.code ?? 'UNKNOWN', message, body.errors);
}

function goToLogin() {
  const loginUrl = `${import.meta.env.BASE_URL}login`;
  if (window.location.pathname !== loginUrl) window.location.assign(loginUrl);
}

async function send(method: string, path: string, options: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (method !== 'GET') {
    if (!readCookie('XSRF-TOKEN')) await loadCsrfCookie(options.signal);
    headers['X-XSRF-TOKEN'] = readCookie('XSRF-TOKEN') ?? '';
  }
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  return fetch(buildUrl(path, options.params), {
    method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    credentials: 'same-origin',
    signal: options.signal,
  });
}

async function request<T>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
  let response: Response;
  try {
    response = await send(method, path, options);
    if (response.status === 419) {
      // CSRF token hết hạn: lấy lại một lần rồi gửi lại.
      await loadCsrfCookie(options.signal);
      response = await send(method, path, options);
    }
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new ApiError(0, 'NETWORK_ERROR', 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.');
  }

  if (!response.ok) {
    // Trang đang mở mà hết phiên thì về đăng nhập; riêng /auth/me do AuthProvider xử lý.
    if (response.status === 401 && path !== '/api/v1/auth/me') goToLogin();
    throw await toApiError(response);
  }
  if (response.status === 204) return undefined as T;

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError(response.status, 'INVALID_RESPONSE', SYSTEM_ERROR_MESSAGE);
  }
}

export function apiGet<T>(path: string, params?: QueryParams, signal?: AbortSignal): Promise<T> {
  return request<T>('GET', path, { params, signal });
}

export function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return request<T>('POST', path, { body });
}

export function apiPut<T>(path: string, body?: unknown): Promise<T> {
  return request<T>('PUT', path, { body });
}

export function apiPatch<T>(path: string, body?: unknown): Promise<T> {
  return request<T>('PATCH', path, { body });
}

export function apiDelete<T>(path: string): Promise<T> {
  return request<T>('DELETE', path);
}
