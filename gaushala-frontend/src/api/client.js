/**
 * API base must include the /api prefix (e.g. https://api.example.com/api).
 * Set VITE_API_URL in .env — required for production builds.
 * In dev, if unset, defaults to "/api" (use Vite proxy — see vite.config.js).
 */
function getApiBase() {
  const raw = import.meta.env.VITE_API_URL;
  if (raw != null && String(raw).trim() !== '') {
    return String(raw).replace(/\/$/, '');
  }
  if (import.meta.env.DEV) {
    return '/api';
  }
  throw new Error(
    'VITE_API_URL is not set. Add it to .env before building (e.g. VITE_API_URL=https://your-api.com/api).'
  );
}

export function getToken() {
  return localStorage.getItem('gaushala_token');
}

export function setToken(token) {
  if (token) localStorage.setItem('gaushala_token', token);
  else localStorage.removeItem('gaushala_token');
}

/**
 * JSON fetch to the Gaushala API. Attaches JWT when present.
 * Uses import.meta.env.VITE_API_URL as the base URL.
 */
export async function api(path, options = {}) {
  const base = getApiBase();
  const headers = { ...options.headers };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
    body:
      options.body && typeof options.body === 'object' && !(options.body instanceof FormData)
        ? JSON.stringify(options.body)
        : options.body,
  });

  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text || res.statusText };
  }

  if (!res.ok) {
    const msg = data.message || data.error || res.statusText;
    const err = new Error(typeof msg === 'string' ? msg : 'Request failed');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
