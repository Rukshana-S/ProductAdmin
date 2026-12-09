import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from './AuthContext';
import { setUnauthorizedHandler } from '../services/api';
import {
  changePassword as changePasswordApi,
  fetchCurrentAdmin,
  getCurrentUser,
  getToken,
  login as loginApi,
  logout as logoutApi,
  register as registerApi,
  updateProfile as updateProfileApi,
} from '../services/auth';
import { clearAuthSession } from '../utils/tokenStorage';

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [token, setToken] = useState(() => getToken());
  const [user, setUser] = useState(() => getCurrentUser());
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  const handleUnauthorized = useCallback(() => {
    clearAuthSession();
    setToken(null);
    setUser(null);

    if (location.pathname !== '/login' && location.pathname !== '/register') {
      navigate('/login', {
        replace: true,
        state: {
          from: location,
          sessionExpired: true,
        },
      });
    }
  }, [location, navigate]);

  useEffect(() => {
    setUnauthorizedHandler(handleUnauthorized);
    return () => setUnauthorizedHandler(null);
  }, [handleUnauthorized]);

  useEffect(() => {
    const existingToken = getToken();
    if (!existingToken) {
      return undefined;
    }

    const controller = new AbortController();

    (async () => {
      try {
        const verifiedUser = await fetchCurrentAdmin(controller.signal);
        if (!controller.signal.aborted) {
          setUser(verifiedUser);
          setToken(getToken());
        }
      } catch (err) {
        if (err?.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        // Only clear session on invalid/expired credentials (401/403), never on network outage.
        if (err?.status === 401 || err?.status === 403) {
          clearAuthSession();
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    })();

    return () => controller.abort();
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginApi(credentials);
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    return registerApi(payload);
  }, []);

  const logout = useCallback(() => {
    logoutApi();
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const verifiedUser = await fetchCurrentAdmin();
    setUser(verifiedUser);
    return verifiedUser;
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const updatedUser = await updateProfileApi(payload);
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const changePassword = useCallback(async (payload) => {
    return changePasswordApi(payload);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
      refreshUser,
      updateProfile,
      changePassword,
    }),
    [user, token, loading, login, register, logout, refreshUser, updateProfile, changePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

