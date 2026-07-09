import axios from "axios";

// ============================================
// AXIOS INSTANCE CONFIGURATION
// ============================================

// Base API URL from environment or default
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15000, // 15 seconds timeout
  withCredentials: true, // Include cookies in requests
});

// ============================================
// REQUEST INTERCEPTOR
// ============================================

api.interceptors.request.use(
  (config) => {
    // Add authentication token
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      if (process.env.NODE_ENV === "development") {
        console.log(`🔑 [API Interceptor] Injected Authorization token for ${config.url}`);
      }
    } else {
      if (process.env.NODE_ENV === "development") {
        console.log(`⚠️ [API Interceptor] No Authorization token found in localStorage for ${config.url}`);
      }
    }

    // Add request timestamp for debugging
    config.metadata = { startTime: new Date() };

    // Log request in development mode
    if (process.env.NODE_ENV === "development") {
      console.log(
        `🚀 [API Request] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`,
      );
    }

    return config;
  },
  (error) => {
    console.error("❌ [Request Error]", error.message);
    return Promise.reject(error);
  },
);

// ============================================
// RESPONSE INTERCEPTOR
// ============================================

api.interceptors.response.use(
  (response) => {
    // Log response time in development mode
    if (process.env.NODE_ENV === "development" && response.config.metadata) {
      const endTime = new Date();
      const startTime = response.config.metadata.startTime;
      const responseTime = endTime - startTime;
      console.log(
        `✅ [API Response] ${response.config.method?.toUpperCase()} ${response.config.url} - ${responseTime}ms`,
      );
    }

    // Return only the data property for cleaner usage
    return response;
  },
  (error) => {
    // Handle network errors
    if (!error.response) {
      console.error(
        "❌ [Network Error]",
        "No internet connection or server is down",
      );
      return Promise.reject({
        message: "Network error. Please check your connection.",
        type: "NETWORK_ERROR",
      });
    }

    // Handle HTTP errors
    const { status, data } = error.response;

    switch (status) {
      case 400:
        // Bad Request - Validation errors
        console.error("❌ [400] Bad Request:", data?.message || data);
        return Promise.reject({
          message: data?.message || "Invalid request",
          type: "VALIDATION_ERROR",
          data: data,
        });

      case 401:
        // Check if the request is to a public auth endpoint
        const isPublicAuth =
          error.config?.url &&
          (error.config.url.includes("/auth/login") ||
            error.config.url.includes("/auth/register") ||
            error.config.url.includes("/auth/forgot-password") ||
            error.config.url.includes("/auth/reset-password"));

        if (isPublicAuth) {
          const isLogin = error.config.url.includes("/auth/login");
          console.error(`❌ [401] Authentication Failed (${isLogin ? "Login" : "Auth"}):`, data?.message || "Unauthorized");
          return Promise.reject({
            message: data?.message || (isLogin ? "Invalid email or password" : "Invalid credentials"),
            type: isLogin ? "LOGIN_ERROR" : "AUTH_ERROR",
            data: data,
          });
        }

        // Unauthorized - Token expired or invalid
        console.error("❌ [401] Unauthorized / Session expired. URL:", error.config?.url);

        if (typeof window !== "undefined") {
          console.warn("⚠️ Clearing auth storage and redirecting to login page");
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          // Only redirect if not already on login page
          if (!window.location.pathname.includes("/auth/login")) {
            window.location.href =
              "/auth/login?redirect=" +
              encodeURIComponent(window.location.pathname);
          }
        }

        return Promise.reject({
          message: data?.message || "Session expired. Please login again.",
          type: "AUTH_ERROR",
        });

      case 403:
        // Forbidden - Insufficient permissions
        console.error("❌ [403] Forbidden:", "Access denied");
        return Promise.reject({
          message: "You do not have permission to perform this action.",
          type: "FORBIDDEN_ERROR",
        });

      case 404:
        // Not Found
        console.error("❌ [404] Not Found:", error.config?.url);
        return Promise.reject({
          message: "Resource not found.",
          type: "NOT_FOUND_ERROR",
        });

      case 409:
        // Conflict - Duplicate entry
        console.error("❌ [409] Conflict:", data?.message);
        return Promise.reject({
          message: data?.message || "Conflict occurred.",
          type: "CONFLICT_ERROR",
        });

      case 422:
        // Unprocessable Entity - Validation failed
        console.error("❌ [422] Validation Error:", data);
        return Promise.reject({
          message: data?.message || "Validation failed.",
          type: "VALIDATION_ERROR",
          errors: data?.errors,
        });

      case 429:
        // Too Many Requests - Rate limited
        console.error("❌ [429] Rate Limit:", "Too many requests");
        return Promise.reject({
          message: "Too many requests. Please try again later.",
          type: "RATE_LIMIT_ERROR",
        });

      case 500:
        // Internal Server Error
        console.error(
          "❌ [500] Server Error:",
          data?.message || "Internal server error",
        );
        return Promise.reject({
          message: "Internal server error. Please try again later.",
          type: "SERVER_ERROR",
        });

      case 502:
        // Bad Gateway
        console.error("❌ [502] Bad Gateway:", "Server is unreachable");
        return Promise.reject({
          message: "Server is temporarily unavailable. Please try again later.",
          type: "SERVER_ERROR",
        });

      case 503:
        // Service Unavailable
        console.error("❌ [503] Service Unavailable:", "Server maintenance");
        return Promise.reject({
          message:
            "Service is temporarily unavailable. Please try again later.",
          type: "SERVER_ERROR",
        });

      default:
        // Unknown error
        console.error(`❌ [${status}] Error:`, data?.message || error.message);
        return Promise.reject({
          message: data?.message || "An unexpected error occurred.",
          type: "UNKNOWN_ERROR",
        });
    }
  },
);

// ============================================
// UTILITY FUNCTIONS
// ============================================

const AUTH_TOKEN_COOKIE =
  process.env.NEXT_PUBLIC_AUTH_TOKEN_COOKIE || "tims_token";
const AUTH_ROLE_COOKIE =
  process.env.NEXT_PUBLIC_AUTH_ROLE_COOKIE || "tims_role";
const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const setBrowserCookie = (name, value, maxAge = AUTH_COOKIE_MAX_AGE) => {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
};

const clearBrowserCookie = (name) => {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
};

const syncRoleCookieFromToken = (token) => {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    const role = String(payload?.role || "")
      .trim()
      .toUpperCase();
    if (role) {
      setBrowserCookie(AUTH_ROLE_COOKIE, role);
    }
  } catch {
    // Role cookie is optional; middleware can read role from JWT payload
  }
};

// Set auth token manually (localStorage + cookies for Next.js middleware)
export const setAuthToken = (token, role) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("token", token);
    setBrowserCookie("token", token);
    setBrowserCookie(AUTH_TOKEN_COOKIE, token);
    if (role) {
      setBrowserCookie(AUTH_ROLE_COOKIE, String(role).toUpperCase());
    } else {
      syncRoleCookieFromToken(token);
    }
  }
};

// Remove auth token
export const removeAuthToken = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    clearBrowserCookie("token");
    clearBrowserCookie(AUTH_TOKEN_COOKIE);
    clearBrowserCookie(AUTH_ROLE_COOKIE);
    clearBrowserCookie("user");
  }
};

// Get current token
export const getAuthToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!getAuthToken();
};

// ============================================
// EXPORT AXIOS INSTANCE
// ============================================

export default api;
