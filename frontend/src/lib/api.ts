const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

let accessTokenCache: string | null = null;

export function setAccessToken(token: string | null) {
  accessTokenCache = token;
  if (typeof window !== 'undefined') {
    if (token) localStorage.setItem('fitmatch_token', token);
    else localStorage.removeItem('fitmatch_token');
  }
}

export function getAccessToken(): string | null {
  if (accessTokenCache) return accessTokenCache;
  if (typeof window !== 'undefined') {
    accessTokenCache = localStorage.getItem('fitmatch_token');
  }
  return accessTokenCache;
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const payload = await res.json().catch(() => ({ success: false, error: { message: 'Invalid response' } }));
  if (!res.ok || payload.success === false) {
    throw new Error(payload?.error?.message || `Request failed (${res.status})`);
  }
  return payload.data as T;
}
