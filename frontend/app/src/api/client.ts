import { getAccessToken, getRefreshToken, saveTokens } from '../auth/secureStore';
import type { ApiErrorPayload, ApiSuccess } from './types';

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://10.0.2.2:4000/api/v1';

export class ApiClientError extends Error {
  code: string;
  status: number;
  i18nKey: string;

  constructor(status: number, payload: ApiErrorPayload['error']) {
    super(payload.message);
    this.status = status;
    this.code = payload.code;
    this.i18nKey = payload.i18nKey;
  }
}

async function tryRefresh(): Promise<boolean> {
  const rt = await getRefreshToken();
  if (!rt) return false;

  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: rt }),
  });
  if (!res.ok) {
    await saveTokens(null, null);
    return false;
  }
  const json = (await res.json()) as ApiSuccess<{ accessToken: string; refreshToken: string }>;
  await saveTokens(json.data.accessToken, json.data.refreshToken);
  return true;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  retryOn401 = true,
): Promise<ApiSuccess<T>> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = await getAccessToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 401 && retryOn401) {
    const ok = await tryRefresh();
    if (ok) return apiRequest<T>(path, options, false);
  }

  const json = await res.json();
  if (!res.ok || !json.ok) {
    const err = (json as ApiErrorPayload).error || {
      code: 'INTERNAL',
      message: 'Request failed',
      i18nKey: 'errors.internal',
      details: {},
    };
    throw new ApiClientError(res.status, err);
  }
  return json as ApiSuccess<T>;
}
