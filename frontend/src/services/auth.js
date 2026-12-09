import { request } from './api';
import {
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  setAuthSession,
} from '../utils/tokenStorage';

/**
 * Authenticate an administrator against POST /auth/login.
 * Persists only the JWT token and non-sensitive user profile (never passwords).
 *
 * Production security note: HttpOnly + Secure cookies set by the backend are
 * preferable over localStorage to protect JWTs from XSS access.
 */
export async function login({ email, password }) {
  const data = await request('/auth/login', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({
      email: String(email || '').trim().toLowerCase(),
      password: String(password || ''),
    }),
  });

  if (!data?.token || !data?.user) {
    throw new Error('Invalid authentication response received from server.');
  }

  setAuthSession(data.token, data.user);
  return data;
}

/**
 * Register the initial administrator account against POST /auth/register.
 */
export async function register({ name, email, password, confirmPassword }) {
  return request('/auth/register', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({
      name: String(name || '').trim(),
      email: String(email || '').trim().toLowerCase(),
      password: String(password || ''),
      confirmPassword: String(confirmPassword || ''),
    }),
  });
}

/**
 * Check whether initial admin registration is still open.
 */
export async function getRegistrationStatus(signal) {
  return request('/auth/registration-status', {
    method: 'GET',
    auth: false,
    signal,
  });
}

/**
 * Fetch the currently authenticated administrator from GET /auth/me.
 */
export async function fetchCurrentAdmin(signal) {
  const user = await request('/auth/me', {
    method: 'GET',
    auth: true,
    signal,
  });

  const token = getStoredToken();
  if (token && user) {
    setAuthSession(token, user);
  }
  return user;
}

/**
 * Update the authenticated administrator's name and email via PUT /auth/profile.
 */
export async function updateProfile({ name, email }) {
  const updatedUser = await request('/auth/profile', {
    method: 'PUT',
    auth: true,
    body: JSON.stringify({
      name: String(name || '').trim(),
      email: String(email || '').trim().toLowerCase(),
    }),
  });

  const token = getStoredToken();
  if (token && updatedUser) {
    setAuthSession(token, updatedUser);
  }
  return updatedUser;
}

/**
 * Change the authenticated administrator's password via PUT /auth/change-password.
 */
export async function changePassword({ currentPassword, newPassword, confirmPassword }) {
  return request('/auth/change-password', {
    method: 'PUT',
    auth: true,
    body: JSON.stringify({
      currentPassword: String(currentPassword || ''),
      newPassword: String(newPassword || ''),
      confirmPassword: String(confirmPassword || ''),
    }),
  });
}

export function logout() {
  clearAuthSession();
}

export function getCurrentUser() {
  return getStoredUser();
}

export function getToken() {
  return getStoredToken();
}
