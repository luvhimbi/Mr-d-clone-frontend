/* ============================================================
   TOKEN STORAGE SERVICE
   Manages JWT token persistence in localStorage.
   Single source of truth for auth token read/write/clear.
   ============================================================ */

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

/** Store the JWT token */
export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

/** Retrieve the JWT token */
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

/** Remove the JWT token */
export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

/** Check if a token exists */
export function hasToken(): boolean {
  return !!localStorage.getItem(TOKEN_KEY);
}

/** Store user data */
export function setStoredUser(user: unknown): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/** Retrieve stored user data */
export function getStoredUser<T>(): T | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/** Remove stored user data */
export function removeStoredUser(): void {
  localStorage.removeItem(USER_KEY);
}

/** Clear all auth data (logout) */
export function clearAuthStorage(): void {
  removeToken();
  removeStoredUser();
}
