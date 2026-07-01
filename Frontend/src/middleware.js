import { NextResponse } from "next/server";

// ============================================
// AUTH COOKIE & ROUTE CONFIGURATION
// ============================================

const AUTH_TOKEN_COOKIE =
  process.env.NEXT_PUBLIC_AUTH_TOKEN_COOKIE || "tims_token";
const AUTH_ROLE_COOKIE =
  process.env.NEXT_PUBLIC_AUTH_ROLE_COOKIE || "tims_role";
const LEGACY_TOKEN_COOKIE = "token";

const LOGIN_PATH = "/auth/login";

const VALID_ROLES = ["ADMIN", "TRAINER", "STUDENT", "HR"];

const ROLE_HOME = {
  ADMIN: "/admin",
  TRAINER: "/trainer",
  STUDENT: "/student",
  HR: "/hr",
};

const PROTECTED_PREFIXES = ["/admin", "/trainer", "/student", "/hr"];

const PUBLIC_AUTH_PREFIX = "/auth";

// ============================================
// JWT PAYLOAD HELPERS (Edge-safe, no secret verify)
// ============================================

const decodeJwtPayload = (token) => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null;
    }

    const segment = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = segment + "=".repeat((4 - (segment.length % 4)) % 4);
    const json = atob(padded);

    return JSON.parse(json);
  } catch {
    return null;
  }
};

const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toUpperCase();

const getTokenFromRequest = (request) =>
  request.cookies.get(AUTH_TOKEN_COOKIE)?.value ||
  request.cookies.get(LEGACY_TOKEN_COOKIE)?.value ||
  null;

const resolveAuthSession = (request) => {
  const token = getTokenFromRequest(request);

  if (!token || token.length < 10) {
    return { authenticated: false, reason: "missing_token", role: undefined };
  }

  const payload = decodeJwtPayload(token);

  if (!payload) {
    return { authenticated: false, reason: "invalid_token", role: undefined };
  }

  if (payload.exp && payload.exp * 1000 <= Date.now()) {
    return { authenticated: false, reason: "expired_token", role: undefined };
  }

  const roleFromCookie = request.cookies.get(AUTH_ROLE_COOKIE)?.value;
  const role = normalizeRole(payload.role || roleFromCookie);

  if (!VALID_ROLES.includes(role)) {
    return { authenticated: false, reason: "invalid_role", role: undefined };
  }

  return {
    authenticated: true,
    role,
    token,
    userId: payload.sub || payload.userId || payload.id || null,
  };
};

// ============================================
// RESPONSE HELPERS
// ============================================

const clearAuthCookies = (response) => {
  const cookieOptions = { path: "/", maxAge: 0 };

  response.cookies.set(AUTH_TOKEN_COOKIE, "", cookieOptions);
  response.cookies.set(LEGACY_TOKEN_COOKIE, "", cookieOptions);
  response.cookies.set(AUTH_ROLE_COOKIE, "", cookieOptions);
  response.cookies.set("user", "", cookieOptions);

  return response;
};

const redirectToLogin = (request, pathname, reason = "unauthorized") => {
  const loginUrl = new URL(LOGIN_PATH, request.url);

  if (pathname && pathname !== LOGIN_PATH) {
    loginUrl.searchParams.set("redirect", pathname);
  }

  loginUrl.searchParams.set("reason", reason);

  const response = NextResponse.redirect(loginUrl);
  return clearAuthCookies(response);
};

const matchesPrefix = (pathname, prefix) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

// ============================================
// MIDDLEWARE — CLIENT ROUTE PROTECTION GATEWAY
// ============================================

export function middleware(request) {
  const { pathname } = request.nextUrl;

  const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) =>
    matchesPrefix(pathname, prefix),
  );

  const isAuthRoute =
    pathname === PUBLIC_AUTH_PREFIX ||
    pathname.startsWith(`${PUBLIC_AUTH_PREFIX}/`);

  // Always let auth routes through
  if (isAuthRoute) {
    return NextResponse.next();
  }

  const session = resolveAuthSession(request);

  console.log("=== MIDDLEWARE ===");
  console.log("Path:", pathname);
  console.log("Is Protected Route:", isProtectedRoute);
  console.log("Authenticated:", session.authenticated);
  console.log("Role:", session.role);

  // Root path - show home page instead of redirecting
  if (pathname === "/") {
    console.log("Middleware: Allowing root path '/' without redirect.");
    return NextResponse.next();
  }

  // Non-protected routes
  if (!isProtectedRoute) {
    console.log("Middleware: Allowing non-protected route:", pathname);
    return NextResponse.next();
  }

  // Protected routes
  if (!session.authenticated) {
    const reason = session.reason || "unauthorized";
    console.log("Middleware: User not authenticated. Reason:", reason, "- Redirecting to login");
    console.log("Navigating to: /auth/login");
    return redirectToLogin(request, pathname, reason);
  }

  // Role-scoped route enforcement
  const requiredPrefix = PROTECTED_PREFIXES.find((prefix) =>
    matchesPrefix(pathname, prefix),
  );

  if (requiredPrefix) {
    const allowedRole = Object.entries(ROLE_HOME).find(
      ([, home]) => home === requiredPrefix,
    )?.[0];

    console.log("Allowed Role for path:", allowedRole);

    if (allowedRole && session.role !== allowedRole) {
      const destination = ROLE_HOME[session.role] || LOGIN_PATH;
      console.log("Middleware: Role mismatch. User is", session.role, "but route requires", allowedRole, "- Redirecting user to:", destination);
      console.log("Navigating to:", destination);
      return NextResponse.redirect(
        new URL(destination, request.url),
      );
    }
  }

  console.log("Middleware: Access granted to route:", pathname);
  return NextResponse.next();
}

// ============================================
// MATCHER — run on navigations, skip static assets
// ============================================

export const config = {
  matcher: ["/", "/admin/:path*", "/trainer/:path*", "/student/:path*", "/hr/:path*"],
};
