const { getPrisma } = require('../config/db');
const { verifyAccessToken } = require('../helpers/token.helper');

const VALID_ROLES = Object.freeze(['SUPER_ADMIN', 'ADMIN', 'TRAINER', 'STUDENT', 'HR']);

// ============================================
// HELPERS
// ============================================

const createAuthError = (message, statusCode = 401) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const normalizeRole = (role) => String(role || '').trim().toUpperCase();

/**
 * Extracts Bearer token from Authorization header.
 */
const extractBearerToken = (req) => {
  const authHeader = req.headers.authorization || req.headers.Authorization;

  if (!authHeader) {
    return null;
  }

  const [scheme, token] = authHeader.split(' ');

  if (scheme?.toLowerCase() !== 'bearer' || !token?.trim()) {
    return null;
  }

  return token.trim();
};

/**
 * Loads active user from database when token carries a subject id.
 */
const resolveUserFromDatabase = async (userId) => {
  if (!userId) {
    return null;
  }

  const prisma = getPrisma();

  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      role: true,
      name: true,
      phone: true,
      avatar: true,
      isActive: true,
      student: { select: { id: true, studentId: true } },
      trainer: { select: { id: true, trainerId: true } },
    },
  });
};

const buildRequestUser = (decoded, dbUser) => {
  const tokenRole = normalizeRole(decoded.role);
  const role = dbUser ? normalizeRole(dbUser.role) : tokenRole;

  return {
    id: dbUser?.id || decoded.sub || decoded.userId || decoded.id,
    email: dbUser?.email || decoded.email,
    role,
    name: dbUser?.name || decoded.name || null,
    phone: dbUser?.phone || decoded.phone || null,
    avatar: dbUser?.avatar || decoded.avatar || null,
    isActive: dbUser?.isActive ?? decoded.isActive ?? true,
    studentId: dbUser?.student?.studentId || decoded.studentId || null,
    studentProfileId: dbUser?.student?.id || decoded.studentProfileId || null,
    trainerId: dbUser?.trainer?.trainerId || decoded.trainerId || null,
    trainerProfileId: dbUser?.trainer?.id || decoded.trainerProfileId || null,
  };
};

// ============================================
// AUTHENTICATE — JWT pipeline intercept
// ============================================

/**
 * Intercepts the route pipeline, extracts Bearer token, verifies JWT,
 * and attaches `req.user` for downstream handlers.
 */
const authenticate = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Provide a valid Bearer token.',
        type: 'AUTH_MISSING_TOKEN',
      });
    }

    let decoded;

    try {
      decoded = verifyAccessToken(token);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Session expired. Please login again.',
          type: 'AUTH_TOKEN_EXPIRED',
        });
      }

      return res.status(401).json({
        success: false,
        message: 'Invalid or malformed authentication token.',
        type: 'AUTH_TOKEN_INVALID',
      });
    }

    const userId = decoded.sub || decoded.userId || decoded.id;
    let dbUser = null;

    try {
      dbUser = await resolveUserFromDatabase(userId);
    } catch (dbError) {
      if (process.env.NODE_ENV === 'production') {
        return next(createAuthError('Unable to validate user session.', 503));
      }
    }

    if (userId && !dbUser && process.env.NODE_ENV === 'production') {
      return res.status(401).json({
        success: false,
        message: 'User account not found.',
        type: 'AUTH_USER_NOT_FOUND',
      });
    }

    const user = buildRequestUser(decoded, dbUser);
    const role = normalizeRole(user.role);

    if (!VALID_ROLES.includes(role)) {
      return res.status(403).json({
        success: false,
        message: 'Unsupported user role.',
        type: 'AUTH_INVALID_ROLE',
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: 'Your account is inactive. Contact an administrator.',
        type: 'AUTH_ACCOUNT_INACTIVE',
      });
    }

    req.user = { ...user, role };
    req.auth = {
      token,
      payload: decoded,
      issuedAt: decoded.iat ? new Date(decoded.iat * 1000).toISOString() : null,
      expiresAt: decoded.exp ? new Date(decoded.exp * 1000).toISOString() : null,
    };

    return next();
  } catch (error) {
    return next(error);
  }
};

// ============================================
// AUTHORIZE — role protection (ADMIN / TRAINER / STUDENT)
// ============================================

/**
 * Restricts route access to one or more roles.
 * Must run after `authenticate`.
 *
 * @example authorize('ADMIN')
 * @example authorize('ADMIN', 'TRAINER')
 */
const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required before role authorization.',
        type: 'AUTH_NOT_AUTHENTICATED',
      });
    }

    const allowedRoles = roles.map(normalizeRole).filter(Boolean);

    if (!allowedRoles.length) {
      return next();
    }

    const userRole = normalizeRole(req.user.role);

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to access this resource.',
        type: 'AUTH_FORBIDDEN',
        requiredRoles: allowedRoles,
        currentRole: userRole,
      });
    }

    return next();
  };

// ============================================
// ROLE SHORTCUTS
// ============================================

const requireAdmin = authorize('SUPER_ADMIN', 'ADMIN');
const requireTrainer = authorize('TRAINER');
const requireStudent = authorize('STUDENT');
const requireTrainerOrAdmin = authorize('TRAINER', 'SUPER_ADMIN', 'ADMIN');
const requireStudentOrTrainer = authorize('STUDENT', 'TRAINER');
const requireAnyAuthenticatedRole = authorize('SUPER_ADMIN', 'ADMIN', 'TRAINER', 'STUDENT', 'HR');

/**
 * Optional auth — attaches user when token is valid but does not block guests.
 */
const authenticateOptional = async (req, res, next) => {
  const token = extractBearerToken(req);

  if (!token) {
    req.user = null;
    req.auth = null;
    return next();
  }

  try {
    const decoded = verifyAccessToken(token);
    const userId = decoded.sub || decoded.userId || decoded.id;
    let dbUser = null;

    try {
      dbUser = await resolveUserFromDatabase(userId);
    } catch {
      dbUser = null;
    }

    const user = buildRequestUser(decoded, dbUser);
    const role = normalizeRole(user.role);

    if (!VALID_ROLES.includes(role) || user.isActive === false) {
      req.user = null;
      req.auth = null;
      return next();
    }

    req.user = { ...user, role };
    req.auth = { token, payload: decoded };
    return next();
  } catch {
    req.user = null;
    req.auth = null;
    return next();
  }
};

// ============================================
// EXPORTS
// ============================================

module.exports = {
  VALID_ROLES,
  extractBearerToken,
  verifyAccessToken,
  authenticate,
  authenticateOptional,
  authorize,
  requireAdmin,
  requireTrainer,
  requireStudent,
  requireTrainerOrAdmin,
  requireStudentOrTrainer,
  requireAnyAuthenticatedRole,
};
