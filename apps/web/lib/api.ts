const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...((options.headers as Record<string, string>) || {}),
  };

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(error);
  }

  return res.json();
}

export const auth = {
  register: (data: { email: string; password: string; username?: string }) =>
    apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  login: (data: { email: string; password: string }) =>
    apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

export const records = {
  list: () => apiFetch('/api/records'),
  create: (data: any) =>
    apiFetch('/api/records', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  get: (id: string) => apiFetch(`/api/records/${id}`),
  update: (id: string, data: any) =>
    apiFetch(`/api/records/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    apiFetch(`/api/records/${id}`, {
      method: 'DELETE',
    }),
  getStats: () => apiFetch('/api/records/stats/overview'),
};

export const share = {
  getByToken: (token: string) => apiFetch(`/api/share/${token}`),
};
