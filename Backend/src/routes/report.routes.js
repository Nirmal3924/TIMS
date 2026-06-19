const express = require('express');
const Joi = require('joi');

const router = express.Router();
const reportController = require('../controllers/report.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// ============================================
// COMPILED JOI SCHEMAS (query / params)
// Dashboard filters are normalized in the repository layer.
// ============================================

const optionalTrimmedString = (max = 200) =>
  Joi.string().trim().max(max).allow('', null).empty('').default('');

const optionalUuid = () =>
  Joi.string().trim().uuid({ version: 'uuidv4' }).allow('', null).empty('').default('');

const optionalDate = () =>
  Joi.alternatives()
    .try(
      Joi.date().iso(),
      Joi.string().pattern(/^\d{4}-\d{2}-\d{2}(T[\d:.]+Z?)?$/)
    )
    .allow('', null)
    .empty('')
    .default(null);

const reportFilterSchema = Joi.object({
  search: optionalTrimmedString(200),
  status: optionalTrimmedString(50),
  course: optionalTrimmedString(120),
  batch: optionalTrimmedString(120),
  trainerId: optionalUuid(),
  studentId: optionalTrimmedString(64),
  feeType: optionalTrimmedString(80),
  courseId: optionalUuid(),
  startDate: optionalDate(),
  endDate: optionalDate(),
  from: optionalDate(),
  to: optionalDate(),
}).unknown(false);

const reportTrendSchema = reportFilterSchema.keys({
  months: Joi.number().integer().min(1).max(60).default(12),
});

const reportLimitSchema = reportFilterSchema.keys({
  limit: Joi.number().integer().min(1).max(100).default(10),
});

const certificateAnalyticsSchema = reportFilterSchema.keys({
  status: Joi.string()
    .valid('All', 'PENDING', 'ISSUED', 'REVOKED', 'pending', 'issued', 'revoked')
    .insensitive()
    .default('All'),
});

const monthsOnlySchema = Joi.object({
  months: Joi.number().integer().min(1).max(60).default(12),
  startDate: optionalDate(),
  endDate: optionalDate(),
  from: optionalDate(),
  to: optionalDate(),
}).unknown(false);

// Response-shape contracts (for frontend pipeline / OpenAPI-style docs)
const dashboardSummaryResponseSchema = Joi.object({
  generatedAt: Joi.string().isoDate().required(),
  filters: Joi.object().unknown(true).required(),
  students: Joi.object().unknown(true).required(),
  fees: Joi.object().unknown(true).required(),
  attendance: Joi.object().unknown(true).required(),
  projects: Joi.object().unknown(true).required(),
  certificates: Joi.object().unknown(true).required(),
}).unknown(true);

const analyticsEnvelopeSchema = Joi.object({
  success: Joi.boolean().valid(true).required(),
  message: Joi.string().required(),
  data: Joi.alternatives().try(Joi.object(), Joi.array()).required(),
  meta: Joi.object({
    filters: Joi.object().unknown(true),
    generatedAt: Joi.string().isoDate(),
  }).unknown(true),
}).unknown(false);

const reportSchemas = {
  reportFilterSchema,
  reportTrendSchema,
  reportLimitSchema,
  certificateAnalyticsSchema,
  monthsOnlySchema,
  dashboardSummaryResponseSchema,
  analyticsEnvelopeSchema,
};

// ============================================
// VALIDATION MIDDLEWARE
// ============================================

const validate =
  (schema, source = 'query') =>
  (req, res, next) => {
    const target = source === 'params' ? req.params : source === 'body' ? req.body : req.query;

    const { error, value } = schema.validate(target, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report request parameters',
        errors: error.details.map((detail) => ({
          field: detail.path.join('.'),
          message: detail.message,
        })),
      });
    }

    if (source === 'params') {
      req.params = value;
    } else if (source === 'body') {
      req.body = value;
    } else {
      req.query = value;
    }

    return next();
  };

// ============================================
// PUBLIC ROUTES (No Authentication Required)
// ============================================
// Analytics and certificate reports require authentication.

// ============================================
// AUTHENTICATED ROUTES
// ============================================
router.use(authenticate);

// ============================================
// DASHBOARD & OPERATIONAL REPORTS
// ============================================

// GET /api/v1/reports/dashboard - Aggregated dashboard metrics
router.get(
  '/dashboard',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate(reportFilterSchema),
  reportController.getDashboardSummary
);

// GET /api/v1/reports/operational - Dashboard + revenue trend + batch performance
router.get(
  '/operational',
  authorize('ADMIN', 'HR'),
  validate(reportFilterSchema),
  reportController.getOperationalSummary
);

// ============================================
// STUDENT ANALYTICS
// ============================================

// GET /api/v1/reports/analytics/students - Student enrollment & status analytics
router.get(
  '/analytics/students',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate(reportFilterSchema),
  reportController.getStudentAnalytics
);

// GET /api/v1/reports/analytics/students/trend - Monthly admission trend
router.get(
  '/analytics/students/trend',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate(reportTrendSchema),
  reportController.getStudentAdmissionTrend
);

// ============================================
// FEE & REVENUE ANALYTICS
// ============================================

// GET /api/v1/reports/analytics/fees - Fee collection & status analytics
router.get(
  '/analytics/fees',
  authorize('ADMIN', 'HR'),
  validate(reportFilterSchema),
  reportController.getFeeAnalytics
);

// GET /api/v1/reports/analytics/fees/aging - Overdue fee aging buckets
router.get(
  '/analytics/fees/aging',
  authorize('ADMIN', 'HR'),
  validate(reportFilterSchema),
  reportController.getFeeAgingAnalytics
);

// GET /api/v1/reports/analytics/revenue - Monthly revenue collection trend
router.get(
  '/analytics/revenue',
  authorize('ADMIN', 'HR'),
  validate(reportTrendSchema),
  reportController.getRevenueTrend
);

// ============================================
// ATTENDANCE ANALYTICS
// ============================================

// GET /api/v1/reports/analytics/attendance - Attendance rate & status breakdown
router.get(
  '/analytics/attendance',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate(reportFilterSchema),
  reportController.getAttendanceAnalytics
);

// GET /api/v1/reports/analytics/attendance/batches - Attendance grouped by batch
router.get(
  '/analytics/attendance/batches',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate(reportFilterSchema),
  reportController.getAttendanceByBatchAnalytics
);

// ============================================
// PROJECT ANALYTICS
// ============================================

// GET /api/v1/reports/analytics/projects - Project submission analytics
router.get(
  '/analytics/projects',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate(reportFilterSchema),
  reportController.getProjectAnalytics
);

// GET /api/v1/reports/analytics/projects/evaluations - Trainer evaluation summary
router.get(
  '/analytics/projects/evaluations',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate(reportFilterSchema),
  reportController.getProjectEvaluationAnalytics
);

// ============================================
// CERTIFICATE ANALYTICS
// ============================================

// GET /api/v1/reports/analytics/certificates - Certificate issuance analytics
router.get(
  '/analytics/certificates',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate(certificateAnalyticsSchema),
  reportController.getCertificateAnalytics
);

// ============================================
// COURSE & BATCH ANALYTICS
// ============================================

// GET /api/v1/reports/analytics/courses/top - Top courses by enrollment
router.get(
  '/analytics/courses/top',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate(reportLimitSchema),
  reportController.getTopCoursesByEnrollment
);

// GET /api/v1/reports/analytics/batches/performance - Batch capacity & activity snapshot
router.get(
  '/analytics/batches/performance',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate(reportFilterSchema),
  reportController.getBatchPerformance
);

// ============================================
// ANALYTICAL TRACKING ROUTES
// ============================================

// GET /api/v1/reports/analytics/students/:studentId/performance - Student performance tracker
router.get(
  '/analytics/students/:studentId/performance',
  authorize('ADMIN', 'HR', 'TRAINER', 'STUDENT'),
  validate(reportFilterSchema),
  reportController.getStudentPerformanceTracker
);

// GET /api/v1/reports/analytics/courses/completion - Course completion analytics
router.get(
  '/analytics/courses/completion',
  authorize('ADMIN', 'HR', 'TRAINER'),
  validate(reportFilterSchema),
  reportController.getCourseCompletionAnalytics
);

// GET /api/v1/reports/analytics/trainers/efficiency - Trainer efficiency report
router.get(
  '/analytics/trainers/efficiency',
  authorize('ADMIN', 'HR'),
  validate(reportFilterSchema),
  reportController.getTrainerEfficiencyReport
);

// GET /api/v1/reports/analytics/trainers/:trainerId/efficiency - Individual trainer efficiency
router.get(
  '/analytics/trainers/:trainerId/efficiency',
  authorize('ADMIN', 'HR'),
  validate(reportFilterSchema),
  reportController.getTrainerEfficiencyReport
);

// GET /api/v1/reports/analytics/attendance/realtime - Real-time attendance tracker
router.get(
  '/analytics/attendance/realtime',
  authorize('ADMIN', 'HR', 'TRAINER'),
  reportController.getRealTimeAttendanceTracker
);

// GET /api/v1/reports/analytics/fees/forecast - Fee collection forecast
router.get(
  '/analytics/fees/forecast',
  authorize('ADMIN', 'HR'),
  validate(reportFilterSchema),
  reportController.getFeeCollectionForecast
);

// ============================================
// SCHEMA METADATA (for frontend pipeline)
// ============================================

// GET /api/v1/reports/schemas - Expose compiled filter/response contracts
router.get('/schemas', authorize('ADMIN', 'HR', 'TRAINER'), (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Report API schemas',
    data: {
      filters: reportSchemas.reportFilterSchema.describe(),
      trend: reportSchemas.reportTrendSchema.describe(),
      limit: reportSchemas.reportLimitSchema.describe(),
      certificate: reportSchemas.certificateAnalyticsSchema.describe(),
      monthsOnly: reportSchemas.monthsOnlySchema.describe(),
      responses: {
        dashboard: reportSchemas.dashboardSummaryResponseSchema.describe(),
        envelope: reportSchemas.analyticsEnvelopeSchema.describe(),
      },
    },
  });
});

module.exports = router;
module.exports.reportSchemas = reportSchemas;
module.exports.validateReportRequest = validate;
