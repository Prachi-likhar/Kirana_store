import type { ApiErrorPayload, ApiSuccess } from './types';

const RAW_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? 'https://sme-voice-backend.onrender.com/api/v1' : '/api/v1');
const BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

export class ApiClientError extends Error {
  code: string;
  status: number;
  i18nKey: string;
  details: Record<string, unknown>;

  constructor(status: number, payload: ApiErrorPayload['error']) {
    super(payload.message);
    this.status = status;
    this.code = payload.code;
    this.i18nKey = payload.i18nKey;
    this.details = payload.details;
  }
}

let accessToken: string | null = localStorage.getItem('vyapar_access_token');
let refreshToken: string | null = localStorage.getItem('vyapar_refresh_token');

export function setTokens(access: string | null, refresh: string | null) {
  accessToken = access;
  refreshToken = refresh;
  if (access) localStorage.setItem('vyapar_access_token', access);
  else localStorage.removeItem('vyapar_access_token');
  if (refresh) localStorage.setItem('vyapar_refresh_token', refresh);
  else localStorage.removeItem('vyapar_refresh_token');
}

export function getAccessToken() {
  return accessToken;
}

export function getRefreshToken() {
  return refreshToken;
}

async function tryRefreshToken(): Promise<boolean> {
  if (!refreshToken) return false;
  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) {
    setTokens(null, null);
    return false;
  }
  const json = (await res.json()) as ApiSuccess<{ accessToken: string; refreshToken: string }>;
  setTokens(json.data.accessToken, json.data.refreshToken);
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
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 401 && retryOn401 && refreshToken) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      return apiRequest<T>(path, options, false);
    }
  }

  const rawText = await res.text();
  let json: unknown = null;
  try {
    json = rawText ? JSON.parse(rawText) : null;
  } catch {
    throw new ApiClientError(res.status, {
      code: 'INVALID_RESPONSE',
      message: `Server returned non-JSON response (${res.status})`,
      i18nKey: 'errors.internal',
      details: {},
    });
  }

  if (!res.ok || !json || !(json as { ok?: boolean }).ok) {
    const errPayload = (json as ApiErrorPayload | null)?.error || {
      code: 'INTERNAL',
      message: `Request failed with status ${res.status}`,
      i18nKey: 'errors.internal',
      details: {},
    };
    throw new ApiClientError(res.status, errPayload);
  }

  return json as ApiSuccess<T>;
}
