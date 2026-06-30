import api, {
  setAuthToken,
  removeAuthToken,
  getAuthToken,
  isAuthenticated,
} from "./api";

// ============================================
// AUTH API — ENDPOINT CONFIGURATION MAP
// Mirrors Backend/src/routes/auth.routes.js
// ============================================

export const AUTH_BASE_PATH = "/auth";

export const AUTH_ENDPOINTS = {
  register: {
    key: "register",
    method: "POST",
    path: `${AUTH_BASE_PATH}/register`,
    description: "Create a new user account",
  },
  login: {
    key: "login",
    method: "POST",
    path: `${AUTH_BASE_PATH}/login`,
    description: "Authenticate and issue access token",
  },
  forgotPassword: {
    key: "forgotPassword",
    method: "POST",
    path: `${AUTH_BASE_PATH}/forgot-password`,
    description: "Request password reset email",
  },
  resetPassword: {
    key: "resetPassword",
    method: "POST",
    path: `${AUTH_BASE_PATH}/reset-password`,
    description: "Complete password reset with token",
  },
  refreshToken: {
    key: "refreshToken",
    method: "POST",
    path: `${AUTH_BASE_PATH}/refresh-token`,
    description: "Rotate access token",
  },
  me: {
    key: "me",
    method: "GET",
    path: `${AUTH_BASE_PATH}/me`,
    description: "Current authenticated user profile",
  },
  updateProfile: {
    key: "updateProfile",
    method: "PATCH",
    path: `${AUTH_BASE_PATH}/me`,
    description: "Update profile fields",
  },
  logout: {
    key: "logout",
    method: "POST",
    path: `${AUTH_BASE_PATH}/logout`,
    description: "End session",
  },
  changePassword: {
    key: "changePassword",
    method: "POST",
    path: `${AUTH_BASE_PATH}/change-password`,
    description: "Change password while logged in",
  },
};

export const ROLE_HOME_PATHS = {
  ADMIN: "/admin",
  HR: "/hr",
  TRAINER: "/trainer",
  STUDENT: "/student",
  HR: "/hr",
};

// ============================================
// RESPONSE HELPERS
// ============================================

/**
 * Normalizes auth API envelopes into { token, user, message, raw }.
 */
export const unwrapAuthResponse = (response) => {
  const body = response?.data;

  if (!body || typeof body !== "object") {
    return {
      token: null,
      user: null,
      message: "",
      raw: body,
    };
  }

  const payload = body.data && typeof body.data === "object" ? body.data : body;

  const token =
    payload.token ||
    payload.accessToken ||
    payload.access_token ||
    body.token ||
    body.accessToken ||
    null;

  const user = payload.user || body.user || null;

  return {
    token,
    user,
    message: body.message || "",
    success: body.success !== false,
    raw: body,
  };
};

export const getRoleHomePath = (role) => {
  const normalized = String(role || "")
    .trim()
    .toUpperCase();
  return ROLE_HOME_PATHS[normalized] || ROLE_HOME_PATHS.ADMIN;
};

const persistUserProfile = (user) => {
  if (typeof window === "undefined" || !user) return;
  localStorage.setItem("user", JSON.stringify(user));
};

export const getStoredUser = () => {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const persistAuthSession = ({ token, user }) => {
  if (!token) {
    throw new Error("Authentication response did not include an access token.");
  }

  setAuthToken(token, user?.role);
  persistUserProfile(user);

  console.log("=== AUTH SERVICE: persistAuthSession ===");
  console.log("Stored User in Session:", user);
  console.log("Stored Role:", user?.role);
  console.log("Redirect Path:", getRoleHomePath(user?.role));

  return {
    token,
    user,
    redirectTo: getRoleHomePath(user?.role),
  };
};

export const clearAuthSession = () => {
  removeAuthToken();
};

// ============================================
// AUTH DEDICATED SERVICE
// ============================================

class AuthService {
  getEndpointMap() {
    return { ...AUTH_ENDPOINTS };
  }

  /**
   * POST /api/v1/auth/login
   * @param {{ email: string, password: string }} credentials
   */
  async login(credentials = {}) {
    const email = String(credentials.email || "")
      .trim()
      .toLowerCase();
    const password = credentials.password;

    if (!email || !password) {
      throw {
        message: "Email and password are required.",
        type: "VALIDATION_ERROR",
      };
    }

    const response = await api.post(AUTH_ENDPOINTS.login.path, {
      email,
      password,
    });

    console.log("=== AUTH SERVICE: Raw API Login Response ===");
    console.log(response);

    const parsed = unwrapAuthResponse(response);

    console.log("=== AUTH SERVICE: Parsed Login Response ===");
    console.log(parsed);

    if (!parsed.token) {
      throw {
        message: parsed.message || "Login succeeded but no token was returned.",
        type: "AUTH_ERROR",
        data: parsed.raw,
      };
    }

    const session = persistAuthSession({
      token: parsed.token,
      user: parsed.user,
    });

    return {
      ...session,
      message: parsed.message || "Login successful",
    };
  }

  /**
   * POST /api/v1/auth/register
   */
  async register(payload = {}) {
    const response = await api.post(AUTH_ENDPOINTS.register.path, {
      email: String(payload.email || "")
        .trim()
        .toLowerCase(),
      password: payload.password,
      name: String(payload.name || "").trim(),
      phone: payload.phone || null,
      role: payload.role || "STUDENT",
    });

    const parsed = unwrapAuthResponse(response);

    if (parsed.token) {
      const session = persistAuthSession({
        token: parsed.token,
        user: parsed.user,
      });

      return {
        ...session,
        message: parsed.message || "Registration successful",
      };
    }

    return {
      user: parsed.user,
      message: parsed.message || "Registration successful",
      raw: parsed.raw,
    };
  }

  /**
   * POST /api/v1/auth/forgot-password
   */
  async forgotPassword({ email }) {
    const response = await api.post(AUTH_ENDPOINTS.forgotPassword.path, {
      email: String(email || "")
        .trim()
        .toLowerCase(),
    });

    return unwrapAuthResponse(response);
  }

  /**
   * POST /api/v1/auth/reset-password
   */
  async resetPassword({ token, password, confirmPassword }) {
    const response = await api.post(AUTH_ENDPOINTS.resetPassword.path, {
      token,
      password,
      confirmPassword: confirmPassword ?? password,
    });

    return unwrapAuthResponse(response);
  }

  /**
   * POST /api/v1/auth/refresh-token
   */
  async refreshToken(refreshToken) {
    const response = await api.post(AUTH_ENDPOINTS.refreshToken.path, {
      refreshToken,
    });

    const parsed = unwrapAuthResponse(response);

    if (parsed.token) {
      return persistAuthSession({
        token: parsed.token,
        user: parsed.user || getStoredUser(),
      });
    }

    return parsed;
  }

  /**
   * GET /api/v1/auth/me
   */
  async getCurrentUser() {
    const response = await api.get(AUTH_ENDPOINTS.me.path);
    const parsed = unwrapAuthResponse(response);
    const user = parsed.user || parsed.raw?.data || parsed.raw;

    if (user && typeof user === "object") {
      persistUserProfile(user);
    }

    return user;
  }

  /**
   * PATCH /api/v1/auth/me
   */
  async updateProfile(updates = {}) {
    const response = await api.patch(
      AUTH_ENDPOINTS.updateProfile.path,
      updates,
    );
    const parsed = unwrapAuthResponse(response);
    const user = parsed.user || parsed.raw?.data || parsed.raw;

    if (user && typeof user === "object") {
      persistUserProfile(user);
    }

    return user;
  }

  /**
   * POST /api/v1/auth/logout
   */
  async logout() {
    try {
      if (getAuthToken()) {
        await api.post(AUTH_ENDPOINTS.logout.path);
      }
    } catch {
      // Always clear local session even if API logout fails
    } finally {
      clearAuthSession();
    }

    return { success: true, message: "Logged out successfully" };
  }

  /**
   * POST /api/v1/auth/change-password
   */
  async changePassword({ currentPassword, newPassword, confirmPassword }) {
    const response = await api.post(AUTH_ENDPOINTS.changePassword.path, {
      currentPassword,
      newPassword,
      confirmPassword: confirmPassword ?? newPassword,
    });

    return unwrapAuthResponse(response);
  }

  isAuthenticated() {
    return isAuthenticated();
  }

  getToken() {
    return getAuthToken();
  }
}

const authService = new AuthService();

export default authService;
