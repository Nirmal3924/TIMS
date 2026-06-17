const express = require('express');
const rateLimit = require('express-rate-limit');
const Joi = require('joi');

const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

// ============================================
// AUTH CREDENTIAL GATEWAY — RATE LIMITING
// ============================================

const authCredentialLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
    type: 'AUTH_RATE_LIMITED',
  },
});

// ============================================
// COMPILED JOI SCHEMAS (body)
// ============================================

const emailField = Joi.string().trim().lowercase().email().max(255).required().messages({
  'string.email': 'A valid email address is required',
  'any.required': 'Email is required',
});

const passwordField = Joi.string().min(8).max(128).required().messages({
  'string.min': 'Password must be at least 8 characters',
  'any.required': 'Password is required',
});

const roleField = Joi.string()
  .valid('ADMIN', 'HR', 'TRAINER', 'STUDENT', 'admin', 'hr', 'trainer', 'student')
  .insensitive()
  .default('STUDENT');

const loginSchema = Joi.object({
  email: emailField,
  password: passwordField,
}).unknown(false);

const registerSchema = Joi.object({
  email: emailField,
  password: passwordField,
  name: Joi.string().trim().min(2).max(120).required().messages({
    'any.required': 'Name is required',
  }),
  phone: Joi.string()
    .trim()
    .pattern(/^[+]?[\d\s-]{7,20}$/)
    .allow('', null)
    .empty('')
    .default(null),
  role: roleField,
}).unknown(false);

const forgotPasswordSchema = Joi.object({
  email: emailField,
}).unknown(false);

const resetPasswordSchema = Joi.object({
  token: Joi.string().trim().min(10).max(512).required().messages({
    'any.required': 'Reset token is required',
  }),
  password: passwordField,
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Password confirmation must match password',
    'any.required': 'Password confirmation is required',
  }),
}).unknown(false);

const changePasswordSchema = Joi.object({
  currentPassword: passwordField,
  newPassword: passwordField,
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
    'any.only': 'New password confirmation must match new password',
    'any.required': 'New password confirmation is required',
  }),
}).unknown(false);

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().trim().min(10).max(2048).required().messages({
    'any.required': 'Refresh token is required',
  }),
}).unknown(false);

const updateProfileSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120),
  phone: Joi.string()
    .trim()
    .pattern(/^[+]?[\d\s-]{7,20}$/)
    .allow('', null)
    .empty('')
    .default(null),
  avatar: Joi.string().trim().uri().max(2048).allow('', null).empty('').default(null),
})
  .min(1)
  .unknown(false)
  .messages({
    'object.min': 'At least one profile field is required to update',
  });

const authSchemas = {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  refreshTokenSchema,
  updateProfileSchema,
};

// ============================================
// INPUT VALIDATION MIDDLEWARE
// ============================================

const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const target = source === 'params' ? req.params : source === 'query' ? req.query : req.body;

    const { error, value } = schema.validate(target, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Invalid authentication request payload',
        type: 'AUTH_VALIDATION_ERROR',
        errors: error.details.map((detail) => ({
          field: detail.path.join('.'),
          message: detail.message,
        })),
      });
    }

    if (source === 'params') {
      req.params = value;
    } else if (source === 'query') {
      req.query = value;
    } else {
      req.body = value;
    }

    return next();
  };

// ============================================
// PUBLIC ROUTES — Credential processing (no JWT)
// ============================================

// POST /api/v1/auth/register — Create account
router.post(
  '/register',
  authCredentialLimiter,
  validate(registerSchema),
  authController.register
);

// POST /api/v1/auth/login — Issue access token
router.post('/login', authCredentialLimiter, validate(loginSchema), authController.login);

// POST /api/v1/auth/forgot-password — Request password reset
router.post(
  '/forgot-password',
  authCredentialLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword
);

// POST /api/v1/auth/reset-password — Complete password reset
router.post(
  '/reset-password',
  authCredentialLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword
);

// POST /api/v1/auth/refresh-token — Rotate access token
router.post(
  '/refresh-token',
  authCredentialLimiter,
  validate(refreshTokenSchema),
  authController.refreshToken
);

// ============================================
// PROTECTED ROUTES — Session required
// ============================================

router.use(authenticate);

// GET /api/v1/auth/me — Current authenticated user
router.get('/me', authController.getCurrentUser);

// PATCH /api/v1/auth/me — Update profile
router.patch('/me', validate(updateProfileSchema), authController.updateProfile);

// POST /api/v1/auth/logout — Invalidate session (client-side token discard)
router.post('/logout', authController.logout);

// POST /api/v1/auth/change-password — Change password while logged in
router.post(
  '/change-password',
  authCredentialLimiter,
  validate(changePasswordSchema),
  authController.changePassword
);

module.exports = router;
module.exports.authSchemas = authSchemas;
module.exports.validateAuthRequest = validate;
module.exports.authCredentialLimiter = authCredentialLimiter;
