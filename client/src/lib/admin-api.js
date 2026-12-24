'use client';

/**
 * Admin API client.
 * Goes through the Next.js `/api/v1` proxy so the httpOnly auth cookies stay first-party.
 * On 401 it refreshes the session once (single-flight: the backend rotates refresh tokens
 * and treats a reused token as theft, so parallel refreshes must never happen), then retries.
 */
const BASE = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

let refreshing = null;
const refreshSession = () => {
  if (!refreshing) {
    refreshing = fetch(`${BASE}/auth/refresh`, { method: 'POST', credentials: 'include' })
      .then((r) => r.ok)
      .catch(() => false)
      .finally(() => {
        // Allow a later refresh once this one settles
        setTimeout(() => (refreshing = null), 0);
      });
  }
  return refreshing;
};

const goToLogin = () => {
  if (typeof window === 'undefined') return;
  if (!window.location.pathname.startsWith('/admin/login')) {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/admin/login?next=${next}`;
  }
};

async function request(path, { method = 'GET', body, query, form, retry = true } = {}) {
  const qs = query
    ? '?' +
      new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString()
    : '';
  const init = { method, credentials: 'include', headers: {} };
  if (form) init.body = form;
  else if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }

  const res = await fetch(`${BASE}${path}${qs}`, init);

  if (res.status === 401 && retry && !/^\/auth\/(login|refresh|logout)/.test(path)) {
    if (await refreshSession()) return request(path, { method, body, query, form, retry: false });
    goToLogin();
    throw new ApiError('Session expired, please log in again', 401);
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok || json?.success === false) {
    // Validation errors arrive as errors: [{ field, message }]
    const details = json?.errors || null;
    const first = Array.isArray(details) ? details[0] : null;
    const msg = first?.message ? `${first.field ? `${first.field}: ` : ''}${first.message}` : json?.message;
    throw new ApiError(msg || `Request failed (${res.status})`, res.status, details);
  }
  return json?.data ?? null;
}

export const api = {
  get: (path, query) => request(path, { query }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  del: (path) => request(path, { method: 'DELETE' }),
};

export const auth = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password }, retry: false }),
  logout: () => request('/auth/logout', { method: 'POST', retry: false }),
  me: () => request('/auth/me'),
  changePassword: (body) => request('/auth/change-password', { method: 'POST', body }),
};

/** Uploads files to the media library; returns image objects ready for a model field.
 * With describe, Gemini writes the alt text (aiAlt); onNotice receives the reason if it could not. */
export async function uploadImages(files, { folder = 'general', alt = '', describe = false, onNotice } = {}) {
  const form = new FormData();
  [...files].forEach((f) => form.append('files', f));
  form.append('folder', folder);
  if (alt) form.append('alt', alt);
  if (describe) form.append('describe', 'true');
  const data = await request('/admin/media', { method: 'POST', form });
  if (data?.aiError) onNotice?.(data.aiError);
  return (data?.items || []).map((m) => ({
    url: m.url,
    alt: m.aiAlt || m.alt || alt || m.filename || 'Image',
    publicId: m.publicId,
    width: m.width,
    height: m.height,
    aiAlt: m.aiAlt || '',
  }));
}
