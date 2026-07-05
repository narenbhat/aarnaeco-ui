/**
 * Token Storage Strategy:
 * ─────────────────────────────────────────────────────────────────
 * • access_token  → Redux state ONLY (in-memory). Never persisted to
 *                   localStorage or cookies. This limits XSS exposure:
 *                   an attacker cannot exfiltrate it across page loads.
 *
 * • refresh_token → localStorage (temporary fallback). Once the backend
 *                   is updated to issue HttpOnly cookies, this MUST be
 *                   removed from localStorage and the cookie path used
 *                   exclusively. Track with TODO(backend): migrate to
 *                   HttpOnly cookie.
 *
 * • user          → localStorage (non-sensitive profile data only, no
 *                   secrets). Used to restore UI state across page refreshes.
 * ─────────────────────────────────────────────────────────────────
 */
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { User } from "../../types";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

const getInitialUser = (): User | null => {
  const userStr = localStorage.getItem("user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

const initialState: AuthState = {
  user: getInitialUser(),
  // access_token is NOT persisted — starts null on every page load.
  // The refresh interceptor in axios.ts will use refresh_token to
  // obtain a new access_token automatically on the first 401.
  token: null,
  isAuthenticated: !!localStorage.getItem("refresh_token"),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; access_token: string; refresh_token: string }>
    ) => {
      state.user = action.payload.user;
      // Store access_token in Redux state only (in-memory, not localStorage)
      state.token = action.payload.access_token;
      state.isAuthenticated = true;

      // TODO(backend): migrate refresh_token to HttpOnly cookie once the
      // backend auth/refresh endpoint sets Set-Cookie: refresh_token=...
      localStorage.setItem("refresh_token", action.payload.refresh_token);

      // Only user profile (non-secret) persisted to localStorage
      localStorage.setItem("user", JSON.stringify(action.payload.user));
    },
    updateUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      localStorage.setItem("user", JSON.stringify(action.payload));
    },
    setToken: (state, action: PayloadAction<string>) => {
      // Called by the axios refresh interceptor after getting a new access_token
      state.token = action.payload;
      state.isAuthenticated = true;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;

      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
    },
  },
});

export const { setCredentials, updateUser, setToken, logout } = authSlice.actions;
export default authSlice.reducer;
