const BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'lapakgrup_token';
const USER_KEY = 'lapakgrup_user';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getCachedUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function api(path, { method = 'GET', body, auth = false, formData } = {}) {
  const headers = {};
  if (!formData) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if ((auth || method !== 'GET') && token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: formData ? formData : body !== undefined ? JSON.stringify(body) : undefined,
  });

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    throw new Error((payload && payload.message) || `Permintaan gagal (${res.status}).`);
  }
  return payload;
}

/**
 * Rakit FormData produk untuk POST/PUT (mendukung upload file atau imageUrl).
 * Field numerik dikirim apa adanya; backend melakukan konversi aman.
 */
export function buildProductFormData(payload, file) {
  const fd = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (key === 'variants') {
      fd.append('variants', JSON.stringify(Array.isArray(value) ? value : []));
    } else {
      fd.append(key, String(value));
    }
  });
  if (file) fd.append('image', file);
  return fd;
}
