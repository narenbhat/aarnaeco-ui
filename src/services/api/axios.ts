import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { eraseCookie } from "../../lib/utils";
import { setToken, logout } from "../../app/store/authSlice";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Module-level reference to the Redux store, injected by `src/app/store/index.ts`
 * after the store is created. This avoids circular dependency issues while still
 * allowing the interceptors to read state.auth.token (in-memory access_token).
 *
 * The access_token is stored in Redux state ONLY (never in localStorage) so that
 * XSS attacks cannot exfiltrate it across page loads. See authSlice.ts for the
 * full token storage strategy.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _store: any = null;

export const injectStore = (store: unknown) => {
  _store = store;
};

// Read access_token from Redux state (in-memory, not localStorage)
const getAccessToken = (): string | null => {
  if (_store) {
    return _store.getState().auth.token as string | null;
  }
  return null;
};

// refresh_token lives in localStorage as a fallback until the backend
// issues HttpOnly cookies. See authSlice.ts for the full strategy comment.
const getRefreshToken = () => localStorage.getItem("refresh_token");

const setNewAccessToken = (accessToken: string, refreshToken: string) => {
  if (_store) {
    // Dispatch setToken to update Redux state with new access_token (in-memory)
    _store.dispatch(setToken(accessToken));
  }
  // TODO(backend): once backend sets HttpOnly cookie, remove this localStorage write
  localStorage.setItem("refresh_token", refreshToken);
};

const clearTokens = () => {
  if (_store) {
    _store.dispatch(logout());
  } else {
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
  }
  eraseCookie("user");
};

// Request Interceptor: Attach bearer token from Redux state (in-memory)
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Flag to track refresh state
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Response Interceptor: Handle token refresh on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    
    if (!originalRequest) {
      return Promise.reject(error);
    }

    // Handle 401 Unauthorized (Access token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        clearTokens();
        // Redirect to login if not in node/test environment
        if (typeof window !== "undefined") {
          window.location.href = "/login?expired=true";
        }
        return Promise.reject(error);
      }

      try {
        // Run refresh call without bearer auth (uses body refresh_token)
        const refreshResponse = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refresh_token: refreshToken,
        });

        const { access_token, refresh_token } = refreshResponse.data.data;
        setNewAccessToken(access_token, refresh_token);

        processQueue(null, access_token);
        isRefreshing = false;

        // Retry the original request with the new access_token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        clearTokens();
        if (typeof window !== "undefined") {
          window.location.href = "/login?expired=true";
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
