/**
 * Lumine Centralized API Client
 * Manages JWT authentication propagation, error handling, JSON requests, and SSE streaming.
 */

export class ApiError extends Error {
  status: number;
  data: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export const SESSION_CREDS_KEY = 'lumine_session_provider_creds';

export interface SessionProviderCredentials {
  google?: string;
  openai?: string;
  anthropic?: string;
  xai?: string;
  compatible_base_url?: string;
  compatible_api_key?: string;
  compatible_model?: string;
  tavily?: string;
  serper?: string;
  brave?: string;
}

export function getSessionCredentials(): SessionProviderCredentials {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(SESSION_CREDS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function setSessionCredentials(creds: SessionProviderCredentials): void {
  if (typeof window === 'undefined') return;
  const cleaned: Record<string, string> = {};
  for (const [k, v] of Object.entries(creds)) {
    if (typeof v === 'string' && v.trim()) {
      cleaned[k] = v.trim();
    }
  }
  if (Object.keys(cleaned).length === 0) {
    window.sessionStorage.removeItem(SESSION_CREDS_KEY);
  } else {
    window.sessionStorage.setItem(SESSION_CREDS_KEY, JSON.stringify(cleaned));
  }
}

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('lumine_jwt');
}

export function setAuthToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem('lumine_jwt', token);
  } else {
    localStorage.removeItem('lumine_jwt');
  }
}

function buildHeaders(customHeaders?: HeadersInit, isJson = true): Headers {
  const headers = new Headers(customHeaders);
  const token = getAuthToken();

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const sessionCreds = getSessionCredentials();
  if (Object.keys(sessionCreds).length > 0 && !headers.has('X-Lumine-Provider-Credentials')) {
    headers.set('X-Lumine-Provider-Credentials', JSON.stringify(sessionCreds));
  }

  if (isJson && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    // Notify application of expired or invalid session
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('lumine:session_expired'));
    }
  }

  if (!res.ok) {
    let errorDetail = res.statusText;
    let errorData = null;
    try {
      errorData = await res.json();
      errorDetail = errorData.detail || errorData.message || JSON.stringify(errorData);
    } catch {
      // Body not JSON
    }
    throw new ApiError(errorDetail || `Request failed with status ${res.status}`, res.status, errorData);
  }

  if (res.status === 204) {
    return {} as T;
  }

  return (await res.json()) as T;
}

export const api = {
  async get<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, {
      ...init,
      method: 'GET',
      headers: buildHeaders(init?.headers, false),
    });
    return handleResponse<T>(res);
  },

  async post<T>(url: string, body?: any, init?: RequestInit): Promise<T> {
    const res = await fetch(url, {
      ...init,
      method: 'POST',
      headers: buildHeaders(init?.headers, true),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(res);
  },

  async put<T>(url: string, body?: any, init?: RequestInit): Promise<T> {
    const res = await fetch(url, {
      ...init,
      method: 'PUT',
      headers: buildHeaders(init?.headers, true),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(res);
  },

  async patch<T>(url: string, body?: any, init?: RequestInit): Promise<T> {
    const res = await fetch(url, {
      ...init,
      method: 'PATCH',
      headers: buildHeaders(init?.headers, true),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(res);
  },

  async delete<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, {
      ...init,
      method: 'DELETE',
      headers: buildHeaders(init?.headers, false),
    });
    return handleResponse<T>(res);
  },

  async postFormData<T>(url: string, formData: FormData, init?: RequestInit): Promise<T> {
    const headers = buildHeaders(init?.headers, false);
    // Let browser set Content-Type with boundary for FormData
    headers.delete('Content-Type');

    const res = await fetch(url, {
      ...init,
      method: 'POST',
      headers,
      body: formData,
    });
    return handleResponse<T>(res);
  },

  async downloadBlob(url: string, body?: any, init?: RequestInit): Promise<Blob> {
    const res = await fetch(url, {
      ...init,
      method: 'POST',
      headers: buildHeaders(init?.headers, true),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (res.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('lumine:session_expired'));
    }

    if (!res.ok) {
      let detail = res.statusText;
      try {
        const errJson = await res.json();
        detail = errJson.detail || detail;
      } catch {}
      throw new ApiError(detail, res.status);
    }

    return await res.blob();
  },

  /**
   * Natural Server-Sent Events (SSE) Stream Reader with Auth & Event Dispatch
   */
  async streamSse(
    url: string,
    body: any,
    onEvent: (event: string, data: any) => void,
    signal?: AbortSignal
  ): Promise<void> {
    const res = await fetch(url, {
      method: 'POST',
      headers: buildHeaders({
        'Accept': 'text/event-stream',
        'Content-Type': 'application/json',
      }),
      body: JSON.stringify(body),
      signal,
    });

    if (res.status === 401) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('lumine:session_expired'));
      }
    }

    if (!res.ok) {
      let detail = res.statusText;
      try {
        const errJson = await res.json();
        detail = errJson.detail || detail;
      } catch {}
      throw new ApiError(detail, res.status);
    }

    if (!res.body) {
      throw new Error('ReadableStream not supported on this response');
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let currentEvent = 'message';

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) {
            currentEvent = 'message';
            continue;
          }

          if (trimmed.startsWith('event:')) {
            currentEvent = trimmed.replace('event:', '').trim();
          } else if (trimmed.startsWith('data:')) {
            const rawData = trimmed.replace('data:', '').trim();
            if (!rawData) continue;
            try {
              const parsed = JSON.parse(rawData);
              onEvent(currentEvent, parsed);
            } catch {
              onEvent(currentEvent, { text: rawData });
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  },
};
