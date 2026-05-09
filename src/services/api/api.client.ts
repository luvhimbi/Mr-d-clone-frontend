/* ============================================================
   API CLIENT
   Central HTTP client for all backend communication.
   Automatically injects JWT token from localStorage.
   ============================================================ */

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

export interface ApiError {
  status: number;
  message: string;
  errors?: Record<string, string>;
}

/** 
 * Simple In-memory Cache Configuration
 */
const CACHE_TTL = 2 * 60 * 1000; // 2 minutes
const memoryCache = new Map<string, { data: any; expiry: number }>();

/**
 * Makes an authenticated HTTP request to the backend.
 * Automatically attaches the JWT Bearer token if available.
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit & { useMemoryCache?: boolean } = {}
): Promise<T> {
  // 1. Check Cache (Only for GET requests with cache enabled)
  const isGet = !options.method || options.method === 'GET';
  const useCache = options.useMemoryCache !== false && isGet;

  if (useCache) {
    const cached = memoryCache.get(endpoint);
    if (cached && cached.expiry > Date.now()) {
      return cached.data as T;
    }
  }

  // 2. Invalidate Cache on Mutations (POST, PUT, DELETE, PATCH)
  if (!isGet) {
    memoryCache.clear();
  }

  const token = localStorage.getItem('auth_token');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  // Handle no-content responses
  if (response.status === 204) {
    return undefined as T;
  }

  // Read response as text first to avoid "Unexpected end of JSON input"
  const text = await response.text();
  let data: any = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch (e) {
      if (!response.ok) {
        throw {
          status: response.status,
          message: text || 'An unexpected error occurred',
        } as ApiError;
      }
    }
  }

  if (!response.ok) {
    const error: ApiError = {
      status: response.status,
      message: (data && (data.message || data.error)) || 'An unexpected error occurred',
      errors: data?.errors,
    };
    throw error;
  }

  // 3. Store in Cache if applicable
  if (useCache) {
    memoryCache.set(endpoint, {
      data,
      expiry: Date.now() + CACHE_TTL,
    });
  }

  return data as T;
}

/** Convenience methods */
export const api = {
  get: <T>(endpoint: string, cache = true) =>
    apiRequest<T>(endpoint, { method: 'GET', useMemoryCache: cache }),

  post: <T>(endpoint: string, body?: unknown) =>
    apiRequest<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),

  put: <T>(endpoint: string, body?: unknown) =>
    apiRequest<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),

  patch: <T>(endpoint: string, body?: unknown) =>
    apiRequest<T>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(endpoint: string) =>
    apiRequest<T>(endpoint, { method: 'DELETE' }),
  
  clearCache: () => memoryCache.clear(),
};
