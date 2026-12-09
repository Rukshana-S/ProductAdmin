/**
 * Token & User Session Persistence Helpers
 *
 * Local development note:
 * Stores only the JWT token and non-sensitive user metadata (id, name, email, role)
 * in localStorage—never passwords or password hashes.
 * For production deployments, HttpOnly + Secure + SameSite cookies managed by the
 * backend are preferable to mitigate XSS access to bearer tokens.
 */

const TOKEN_STORAGE_KEY = 'productadmin_jwt_token';
const USER_STORAGE_KEY = 'productadmin_admin_user';

/**
 * Decode JWT payload safely to inspect expiration (`exp`) on the client.
 * Server-side Spring Security still performs authoritative signature & expiry verification.
 */
export function isTokenExpired(token) {
  if (!token || typeof token !== 'string') {
    return true;
  }

  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return true;
    }
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded));
    if (!payload.exp) {
      return false;
    }
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

export function getStoredToken() {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) {
    return null;
  }
  if (isTokenExpired(token)) {
    clearAuthSession();
    return null;
  }
  return token;
}

export function getStoredUser() {
  const token = getStoredToken();
  if (!token) {
    return null;
  }
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuthSession(token, user) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
  if (user) {
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt ?? null,
    };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(safeUser));
  }
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

