import axios from 'axios';
import baseUrl from './BaseUrl';

const api = axios.create({
  baseURL: baseUrl,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sc_token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl = originalRequest?.url || '';
    const isAuthRequest = ['/auth/login', '/auth/register', '/auth/refresh'].some((path) =>
      requestUrl.includes(path)
    );

    if (error?.response?.status !== 401 || isAuthRequest || originalRequest?._retry) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem('sc_refresh_token');
    if (!refreshToken) {
      localStorage.removeItem('sc_token');
      localStorage.removeItem('sc_user');
      if (window.location.pathname !== '/login') window.location.href = '/login';
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = axios.post(
          `${baseUrl}/api/v1/auth/refresh`,
          { refresh_token: refreshToken },
          { headers: { 'Content-Type': 'application/json' } }
        ).finally(() => {
          refreshPromise = null;
        });
      }

      const response = await refreshPromise;
      const tokens = response.data?.data;
      if (!tokens?.access_token || !tokens?.refresh_token) {
        throw new Error('Invalid refresh response');
      }

      localStorage.setItem('sc_token', tokens.access_token);
      localStorage.setItem('sc_refresh_token', tokens.refresh_token);
      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${tokens.access_token}`;
      return api(originalRequest);
    } catch (refreshError) {
      localStorage.removeItem('sc_token');
      localStorage.removeItem('sc_refresh_token');
      localStorage.removeItem('sc_user');
      if (window.location.pathname !== '/login') window.location.href = '/login';
      return Promise.reject(refreshError);
    }
  }
);

export default api;
