/*
 * SHARED FILE: identical copies live in lakshaya-school (Vite) and lakshaya-landing (Next.js).
 * Edit it in lakshaya-school, then run `npm run sync:shared` there to copy it across.
 *
 * Minimal client for lakshya-backend (Express, /api/v1).
 *  - Responses are { success: true, data, meta? } or { success: false, error: { code, message, details? } }.
 *  - Staff / alumni / students log in and get a 15-minute access token (kept in memory here) plus an
 *    httpOnly refresh cookie scoped to /api/v1/auth. A 401 triggers one silent refresh + retry.
 *  - In development both apps proxy /api to the backend, so the cookie is same-origin.
 */

/** visitor = one-time token from an emailed code (campus-visit booking); it has no refresh cookie. */
export type Audience = 'staff' | 'alumni' | 'student' | 'visitor';

let BASE = '/api/v1';

/** Call once at start-up with the app's env value (VITE_API_URL / NEXT_PUBLIC_API_URL), e.g. https://api.school.in/api/v1 */
export function configureBackend(baseUrl?: string | null) {
  if (baseUrl) BASE = baseUrl.replace(/\/$/, '');
}

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;
  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
  /** Field-level validation messages, e.g. { email: 'Enter a valid email' }. */
  get fieldErrors(): Record<string, string> {
    const out: Record<string, string> = {};
    // Backend sends [{ field: 'body.email', message }]; key by the plain field name.
    const d = this.details as { field?: string; message?: string }[] | undefined;
    if (Array.isArray(d)) for (const x of d) if (x?.message) out[String(x.field ?? '_').replace(/^(body|query|params)\./, '')] ??= x.message;
    return out;
  }
}

export interface Page<T> {
  items: T[];
  meta?: { page: number; limit: number; total: number; totalPages: number };
}

// ── Access tokens (memory only; the refresh cookie survives reloads) ──
const tokens: Partial<Record<Audience, string>> = {};
type Listener = (aud: Audience, signedIn: boolean) => void;
const listeners = new Set<Listener>();

export function onAuthChange(fn: Listener) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setToken(aud: Audience, token: string | null) {
  if (token) tokens[aud] = token;
  else delete tokens[aud];
  listeners.forEach((l) => l(aud, Boolean(token)));
}

export const hasToken = (aud: Audience) => Boolean(tokens[aud]);

let refreshing: Promise<boolean> | null = null;

/** Exchange the refresh cookie for a new access token. Resolves false when there is no valid session. */
export function refreshSession(aud: Audience): Promise<boolean> {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    try {
      const res = await fetch(`${BASE}/auth/refresh`, { method: 'POST', credentials: 'include' });
      if (!res.ok) {
        setToken(aud, null);
        return false;
      }
      const body = await res.json();
      setToken(aud, body?.data?.accessToken ?? null);
      return Boolean(body?.data?.accessToken);
    } catch {
      return false;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

type Query = Record<string, string | number | boolean | undefined | null>;

export interface RequestOptions {
  body?: unknown;
  query?: Query;
  /** Send this audience's access token (and refresh once on 401). A FormData body is sent as multipart. */
  auth?: Audience;
  signal?: AbortSignal;
}

function url(path: string, query?: Query) {
  const qs = query
    ? Object.entries(query)
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join('&')
    : '';
  return `${BASE}${path}${qs ? `?${qs}` : ''}`;
}

async function send(method: string, path: string, opts: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const isForm = typeof FormData !== 'undefined' && opts.body instanceof FormData;
  if (opts.body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  const token = opts.auth ? tokens[opts.auth] : undefined;
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(url(path, opts.query), {
    method,
    headers,
    body: opts.body === undefined ? undefined : isForm ? (opts.body as FormData) : JSON.stringify(opts.body),
    credentials: 'include',
    signal: opts.signal,
  });
}

/** Low-level request returning `{ data, meta }` from the backend envelope. */
export async function request<T>(method: string, path: string, opts: RequestOptions = {}): Promise<{ data: T; meta?: Page<unknown>['meta'] }> {
  let res: Response;
  try {
    res = await send(method, path, opts);
    if (res.status === 401 && opts.auth && opts.auth !== 'visitor' && (await refreshSession(opts.auth))) res = await send(method, path, opts);
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
    throw new ApiError(0, 'NETWORK', 'Cannot reach the school server. Check your connection and try again.');
  }
  const body = await res.json().catch(() => null);
  if (!res.ok || body?.success === false) {
    const e = body?.error ?? {};
    if (res.status === 401 && opts.auth) setToken(opts.auth, null);
    const fallback = res.status >= 500 ? 'The school server had a problem. Please try again.' : `Request failed (${res.status})`;
    throw new ApiError(res.status, e.code ?? 'HTTP_ERROR', e.message ?? fallback, e.details);
  }
  return { data: body?.data as T, meta: body?.meta };
}

export const api = {
  get: <T>(path: string, opts?: RequestOptions) => request<T>('GET', path, opts).then((r) => r.data),
  post: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>('POST', path, { ...opts, body }).then((r) => r.data),
  patch: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>('PATCH', path, { ...opts, body }).then((r) => r.data),
  del: <T>(path: string, opts?: RequestOptions) => request<T>('DELETE', path, opts).then((r) => r.data),
  page: async <T>(path: string, opts?: RequestOptions): Promise<Page<T>> => {
    const r = await request<T[]>('GET', path, opts);
    return { items: r.data ?? [], meta: r.meta };
  },
};

/** Download a protected file (e.g. an Excel export) using the staff token. */
export async function downloadFile(path: string, filename: string, query?: Query, aud: Audience = 'staff') {
  const go = () => fetch(url(path, query), { headers: tokens[aud] ? { Authorization: `Bearer ${tokens[aud]}` } : {}, credentials: 'include' });
  let res = await go();
  if (res.status === 401 && (await refreshSession(aud))) res = await go();
  if (!res.ok) throw new ApiError(res.status, 'DOWNLOAD_FAILED', 'Download failed. Please try again.');
  const href = URL.createObjectURL(await res.blob());
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
