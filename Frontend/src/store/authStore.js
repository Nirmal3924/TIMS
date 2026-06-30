import { create } from "zustand";
import authService, {
  clearAuthSession,
  getRoleHomePath,
  getStoredUser,
  ROLE_HOME_PATHS,
} from "@/services/auth.service";
import { getAuthToken } from "@/services/api";

// ============================================
// HELPERS
// ============================================

const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toUpperCase();

const normalizeUser = (user) => {
  if (!user || typeof user !== "object") {
    return null;
  }

  const role = normalizeRole(user.role);

  return {
    ...user,
    role,
  };
};

const readSessionFromStorage = () => {
  if (typeof window === "undefined") {
    return {
      user: null,
      token: null,
      role: null,
      isAuthenticated: false,
    };
  }

  const token = getAuthToken();
  const user = normalizeUser(getStoredUser());
  const role = user?.role || null;

  console.log("=== AUTH STORE: readSessionFromStorage ===");
  console.log("Loaded User:", user);
  console.log("Loaded Role:", role);
  console.log("Is Authenticated:", Boolean(token));

  return {
    user,
    token,
    role,
    isAuthenticated: Boolean(token),
  };
};

// ============================================
// INITIAL STATE
// ============================================

const initialState = {
  user: null,
  token: null,
  role: null,
  isAuthenticated: false,
  isInitialized: false,
  isLoading: false,
  isSubmitting: false,
  error: null,
  lastMessage: null,
  redirectTo: null,
};

// ============================================
// ZUSTAND AUTH STORE
// ============================================

const useAuthStore = create((set, get) => ({
  ...initialState,

  // ============================================
  // SESSION HYDRATION (navigation / router bootstrap)
  // ============================================

  /**
   * Sync store from localStorage/cookies without an API call.
   * Call on client mount before rendering protected UI.
   */
  hydrateFromStorage: () => {
    const session = readSessionFromStorage();
    console.log("=== AUTH STORE: hydrateFromStorage ===");
    console.log("Session:", session);
    console.log("Redirect Path:", session.user ? getRoleHomePath(session.user.role) : null);
    set({
      ...session,
      isInitialized: true,
      error: null,
    });
    return session;
  },

  /**
   * Validates session with GET /auth/me when a token exists.
   */
  initializeAuth: async () => {
    const session = get().hydrateFromStorage();

    if (!session.isAuthenticated) {
      set({ isInitialized: true, isLoading: false });
      return null;
    }

    set({ isLoading: true, error: null });

    try {
      const user = normalizeUser(await authService.getCurrentUser());

      if (!user) {
        throw new Error("Unable to load user profile.");
      }

      set({
        user,
        token: getAuthToken(),
        role: user.role,
        isAuthenticated: true,
        isInitialized: true,
        isLoading: false,
        error: null,
      });

      return user;
    } catch (error) {
      clearAuthSession();

      set({
        ...initialState,
        isInitialized: true,
        isLoading: false,
        error: error?.message || "Session expired. Please login again.",
      });

      return null;
    }
  },

  // ============================================
  // AUTH ACTIONS
  // ============================================

  login: async (credentials = {}) => {
    set({ isSubmitting: true, error: null, lastMessage: null });

    try {
      const result = await authService.login(credentials);
      const user = normalizeUser(result.user);

      set({
        user,
        token: result.token,
        role: user?.role || null,
        isAuthenticated: true,
        isInitialized: true,
        isSubmitting: false,
        error: null,
        lastMessage: result.message || "Login successful",
        redirectTo: result.redirectTo || getRoleHomePath(user?.role),
      });

      return result;
    } catch (error) {
      set({
        isSubmitting: false,
        error: error?.message || "Login failed. Please try again.",
      });
      throw error;
    }
  },

  loginUser: async (credentials = {}) => {
    return get().login(credentials);
  },

  register: async (payload = {}) => {
    set({ isSubmitting: true, error: null, lastMessage: null });

    try {
      const result = await authService.register(payload);
      const user = normalizeUser(result.user);

      if (result.token) {
        set({
          user,
          token: result.token,
          role: user?.role || null,
          isAuthenticated: true,
          isInitialized: true,
          redirectTo: result.redirectTo || getRoleHomePath(user?.role),
        });
      }

      set({
        isSubmitting: false,
        lastMessage: result.message || "Registration successful",
        error: null,
      });

      return result;
    } catch (error) {
      set({
        isSubmitting: false,
        error: error?.message || "Registration failed. Please try again.",
      });
      throw error;
    }
  },

  signupUser: async (payload = {}) => {
    return get().register(payload);
  },

  logout: async () => {
    set({ isSubmitting: true, error: null });

    try {
      await authService.logout();
    } finally {
      set({
        ...initialState,
        isInitialized: true,
        isSubmitting: false,
        lastMessage: "Logged out successfully",
        redirectTo: "/auth/login",
      });
      if (typeof window !== "undefined") {
        window.location.href = "/auth/login";
      }
    }
  },

  fetchCurrentUser: async () => {
    set({ isLoading: true, error: null });

    try {
      const user = normalizeUser(await authService.getCurrentUser());

      set({
        user,
        token: getAuthToken(),
        role: user?.role || null,
        isAuthenticated: Boolean(user && getAuthToken()),
        isLoading: false,
        error: null,
      });

      return user;
    } catch (error) {
      set({
        isLoading: false,
        error: error?.message || "Failed to load user profile.",
      });
      throw error;
    }
  },

  updateProfile: async (updates = {}) => {
    set({ isSubmitting: true, error: null });

    try {
      const user = normalizeUser(await authService.updateProfile(updates));

      set({
        user,
        role: user?.role || get().role,
        isSubmitting: false,
        lastMessage: "Profile updated successfully",
        error: null,
      });

      return user;
    } catch (error) {
      set({
        isSubmitting: false,
        error: error?.message || "Failed to update profile.",
      });
      throw error;
    }
  },

  forgotPassword: async ({ email }) => {
    set({ isSubmitting: true, error: null });

    try {
      const result = await authService.forgotPassword({ email });
      set({
        isSubmitting: false,
        lastMessage: result.message || "Password reset instructions sent.",
        error: null,
      });
      return result;
    } catch (error) {
      set({
        isSubmitting: false,
        error: error?.message || "Failed to send reset email.",
      });
      throw error;
    }
  },

  resetPassword: async (payload) => {
    set({ isSubmitting: true, error: null });

    try {
      const result = await authService.resetPassword(payload);
      set({
        isSubmitting: false,
        lastMessage: result.message || "Password reset successful.",
        error: null,
      });
      return result;
    } catch (error) {
      set({
        isSubmitting: false,
        error: error?.message || "Password reset failed.",
      });
      throw error;
    }
  },

  changePassword: async (payload) => {
    set({ isSubmitting: true, error: null });

    try {
      const result = await authService.changePassword(payload);
      set({
        isSubmitting: false,
        lastMessage: result.message || "Password changed successfully.",
        error: null,
      });
      return result;
    } catch (error) {
      set({
        isSubmitting: false,
        error: error?.message || "Failed to change password.",
      });
      throw error;
    }
  },

  clearError: () => set({ error: null }),

  clearRedirect: () => set({ redirectTo: null }),

  // ============================================
  // AUTHORIZATION HELPERS (routers / hooks)
  // ============================================

  getHomePath: () => getRoleHomePath(get().role),

  hasRole: (...roles) => {
    const current = get().role;
    if (!current) return false;

    return roles.map(normalizeRole).includes(current);
  },

  isAdmin: () => get().role === "ADMIN",

  isTrainer: () => get().role === "TRAINER",

  isStudent: () => get().role === "STUDENT",

  isHR: () => get().role === "HR",

  canAccessPath: (pathname = "") => {
    if (!get().isAuthenticated) {
      return false;
    }

    const path = String(pathname);

    if (path.startsWith("/admin")) {
      return get().role === "ADMIN";
    }

    if (path.startsWith("/trainer")) {
      return get().role === "TRAINER";
    }

    if (path.startsWith("/student")) {
      return get().role === "STUDENT";
    }

    if (path.startsWith("/hr")) {
      return get().role === "HR";
    }

    return true;
  },
}));

// ============================================
// SELECTORS (for navigation hooks)
// ============================================

export const selectAuthUser = (state) => state.user;
export const selectAuthToken = (state) => state.token;
export const selectAuthRole = (state) => state.role;
export const selectIsAuthenticated = (state) => state.isAuthenticated;
export const selectIsAuthInitialized = (state) => state.isInitialized;
export const selectAuthLoading = (state) => state.isLoading;
export const selectAuthSubmitting = (state) => state.isSubmitting;
export const selectAuthError = (state) => state.error;

export { ROLE_HOME_PATHS, getRoleHomePath };

export default useAuthStore;
