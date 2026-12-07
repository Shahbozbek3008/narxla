import type { AdminKind } from '../admin';
import type { AdminApi, PublicApi } from './contract';
import { ApiError } from './contract';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type HttpOptions = {
  baseUrl: string;
  headers?: Record<string, string>;
  fetch?: typeof fetch;
};

const XSRF_COOKIE = 'XSRF-TOKEN';
const NOT_FOUND = 404;
const UNAUTHORIZED = 401;

function readCookie(name: string) {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.split('; ').find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

const toQuery = (params: Record<string, string | number | undefined | null>) => {
  const entries = Object.entries(params).filter((entry): entry is [string, string | number] => entry[1] !== undefined && entry[1] !== null && entry[1] !== '');
  return entries.length ? `?${new URLSearchParams(entries.map(([key, value]) => [key, String(value)]))}` : '';
};

function createTransport({ baseUrl, headers = {}, fetch: fetchImpl = fetch }: HttpOptions) {
  let csrfReady: Promise<void> | null = null;

  const ensureCsrf = () => {
    if (typeof document === 'undefined' || readCookie(XSRF_COOKIE)) return Promise.resolve();
    csrfReady ??= fetchImpl(`${baseUrl}/sanctum/csrf-cookie`, { credentials: 'include' }).then(() => undefined);
    return csrfReady;
  };

  async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
    if (method !== 'GET') await ensureCsrf();
    const xsrf = readCookie(XSRF_COOKIE);
    const response = await fetchImpl(`${baseUrl}/api${path}`, {
      method,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (response.status === 204) return undefined as T;
    const payload = (await response.json().catch(() => null)) as { message?: string; code?: string; data?: T } | null;
    if (!response.ok) {
      throw new ApiError(response.status, payload?.code ?? String(response.status), payload?.message ?? response.statusText, payload ?? {});
    }
    return (payload && 'data' in payload ? payload.data : payload) as T;
  }

  const orNull = <T>(promise: Promise<T>) =>
    promise.catch((error: unknown) => {
      if (error instanceof ApiError && (error.status === NOT_FOUND || error.status === UNAUTHORIZED)) return null;
      throw error;
    });

  return { request, orNull };
}

export function createHttpPublicApi(options: HttpOptions): PublicApi {
  const { request, orNull } = createTransport(options);
  return {
    auth: {
      requestOtp: (input) => request('POST', '/auth/otp', input),
      verifyOtp: (input) => request('POST', '/auth/verify', input),
      me: () => orNull(request('GET', '/me')),
      logout: () => request('POST', '/auth/logout'),
    },
    masters: {
      list: (query) => request('GET', `/masters${toQuery(query)}`),
      get: (id) => orNull(request('GET', `/masters/${id}`)),
    },
    jobs: {
      list: (query) => request('GET', `/jobs${toQuery(query)}`),
      get: (id) => orNull(request('GET', `/jobs/${id}`)),
      mine: () => request('GET', '/me/jobs'),
      create: (input) => request('POST', '/jobs', input),
      update: (id, input) => request('PUT', `/jobs/${id}`, input),
      close: (id, reason) => request('POST', `/jobs/${id}/close`, { reason }),
      extend: (id) => request('POST', `/jobs/${id}/extend`),
      remove: (id) => request('DELETE', `/jobs/${id}`),
    },
    profile: {
      get: () => orNull(request('GET', '/me/master-profile')),
      save: (input) => request('PUT', '/me/master-profile', input),
      setBusy: (busy) => request('PATCH', '/me/master-profile/busy', { busy }),
      rename: (name) => request('PATCH', '/me', { name }),
    },
    uploads: { presign: (input) => request('POST', '/uploads', input) },
    reports: { create: (input) => request('POST', '/reports', input) },
  };
}

export function createHttpAdminApi(options: HttpOptions): AdminApi {
  const { request, orNull } = createTransport(options);
  const base = (kind: AdminKind) => `/admin/${kind}`;
  return {
    auth: {
      login: (input) => request('POST', '/admin/auth/login', input),
      me: () => orNull(request('GET', '/admin/me')),
      logout: () => request('POST', '/admin/auth/logout'),
    },
    stats: () => request('GET', '/admin/stats'),
    queue: () => request('GET', '/admin/queue'),
    list: (kind, query) => request('GET', `${base(kind)}${toQuery(query)}`),
    get: (kind, id) => orNull(request('GET', `${base(kind)}/${id}`)),
    moderate: (kind, id, action) => request('POST', `${base(kind)}/${id}/${action}`),
    reject: (kind, id, input) => request('POST', `${base(kind)}/${id}/reject`, input),
    resolveReport: (id, blockTarget) => request('POST', `/admin/reports/${id}/resolve`, { blockTarget }),
  };
}
