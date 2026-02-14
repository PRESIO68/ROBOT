type Json = Record<string, any>;

const API_URL = import.meta.env.VITE_API_URL as string | undefined;

export class ApiError extends Error {
  status: number;
  body?: any;
  constructor(message: string, status: number, body?: any) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

async function parseBody(res: Response) {
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return res.text();
}

export const apiClient = {
  isConfigured: () => Boolean(API_URL),

  url: (path: string) => {
    if (!API_URL) throw new Error('VITE_API_URL is not set');
    return `${API_URL.replace(/\/$/, '')}${path.startsWith('/') ? '' : '/'}${path}`;
  },

  get: async <T = any>(path: string): Promise<T> => {
    const res = await fetch(apiClient.url(path), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const body = await parseBody(res);
    if (!res.ok) throw new ApiError(`GET ${path} failed`, res.status, body);
    return body as T;
  },

  post: async <T = any>(path: string, json?: Json): Promise<T> => {
    const res = await fetch(apiClient.url(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: json ? JSON.stringify(json) : undefined,
    });
    const body = await parseBody(res);
    if (!res.ok) throw new ApiError(`POST ${path} failed`, res.status, body);
    return body as T;
  },

  del: async <T = any>(path: string): Promise<T> => {
    const res = await fetch(apiClient.url(path), {
      method: 'DELETE',
      headers: { Accept: 'application/json' },
    });
    const body = await parseBody(res);
    if (!res.ok) throw new ApiError(`DELETE ${path} failed`, res.status, body);
    return body as T;
  },
};
