const express = require('express');
const router = express.Router();

const { syncDatabase, getDatabaseStatus, disconnectDatabase } = require('../config/db');
const {
  mountSecuredRoutes,
  buildSecurityManifest,
} = require('../middleware/secureGateway.middleware');

// ============================================
// ROUTE MODULE IMPORTS
// ============================================
const authRoutes = require('./auth.routes');
const adminRoutes = require('./admin.routes');
const studentRoutes = require('./student.routes');
// const studentPortalRoutes = require('./studentPortal.routes'); // Not used
const trainerRoutes = require('./trainer.routes');
const batchRoutes = require('./batch.routes');
const courseRoutes = require('./course.routes');
const feeRoutes = require('./fee.routes');
const attendanceRoutes = require('./attendance.routes');
const sessionRoutes = require('./session.routes');
const projectRoutes = require('./project.routes');
const hrRoutes = require('./hr.routes');
const assignmentRoutes = require('./assignment.routes');
const settingRoutes = require('./setting.routes');
const documentRoutes = require('./document.routes');
const leaveRoutes = require('./leave.routes');
const reportRoutes = require('./report.routes');
const communicationRoutes = require('./communication.routes');
const dashboardRoutes = require('./dashboard.routes');
const notificationRoutes = require('./notification.routes');
const searchRoutes = require('./search.routes');
const auditRoutes = require('./audit.routes');
// const certificateRoutes = require('./certificate.routes'); // Not implemented yet
// const reportRoutes = require('./report.routes'); // Not implemented yet
const paymentRoutes = require('./payment.routes');
const studyMaterialRoutes = require('./studyMaterial.routes');

// ============================================
// CENTRAL ROUTER CONFIGURATION
// ============================================
const API_VERSION = process.env.API_VERSION || '1.0.0';
const API_BASE_PATH = '/api/v1';

const REPORT_ANALYTICS_ENDPOINTS = [
  { method: 'GET', path: '/dashboard', description: 'Aggregated dashboard metrics' },
  { method: 'GET', path: '/operational', description: 'Operational report (admin)' },
  { method: 'GET', path: '/analytics/students', description: 'Student analytics' },
  { method: 'GET', path: '/analytics/students/trend', description: 'Admission trend' },
  { method: 'GET', path: '/analytics/fees', description: 'Fee analytics' },
  { method: 'GET', path: '/analytics/fees/aging', description: 'Fee aging buckets' },
  { method: 'GET', path: '/analytics/revenue', description: 'Revenue trend' },
  { method: 'GET', path: '/analytics/attendance', description: 'Attendance analytics' },
  { method: 'GET', path: '/analytics/attendance/batches', description: 'Attendance by batch' },
  { method: 'GET', path: '/analytics/projects', description: 'Project analytics' },
  { method: 'GET', path: '/analytics/projects/evaluations', description: 'Evaluation summary' },
  { method: 'GET', path: '/analytics/certificates', description: 'Certificate issuance analytics' },
  { method: 'GET', path: '/analytics/courses/top', description: 'Top courses by enrollment' },
  { method: 'GET', path: '/analytics/batches/performance', description: 'Batch performance snapshot' },
  { method: 'GET', path: '/schemas', description: 'Compiled Joi schemas for frontend pipeline' },
];

const centralRouteRegistry = [
  {
    path: '/auth',
    label: 'auth',
    module: 'Authentication',
    routes: authRoutes,
  },
  {
    path: '/admin',
    label: 'admin',
    module: 'Admin Management',
    routes: adminRoutes,
  },
  {
    path: '/students',
    label: 'students',
    module: 'Student Management',
    routes: studentRoutes,
  },
  {
    path: '/trainers',
    label: 'trainers',
    module: 'Trainer Management',
    routes: trainerRoutes,
  },
  {
    path: '/batches',
    label: 'batches',
    module: 'Batch Management',
    routes: batchRoutes,
  },
  {
    path: '/courses',
    label: 'courses',
    module: 'Course Catalog',
    routes: courseRoutes,
  },
  {
    path: '/fees',
    label: 'fees',
    module: 'Fee Management',
    routes: feeRoutes,
  },
  {
    path: '/attendance',
    label: 'attendance',
    module: 'Attendance Tracking',
    routes: attendanceRoutes,
  },
  {
    path: '/sessions',
    label: 'sessions',
    module: 'Session Tracking',
    routes: sessionRoutes,
  },
  {
    path: '/projects',
    label: 'projects',
    module: 'Project Management',
    routes: projectRoutes,
  },
  {
    path: '/hr',
    label: 'hr',
    module: 'HR Controller',
    routes: hrRoutes,
  },
  {
    path: '/assignments',
    label: 'assignments',
    module: 'Assignment Management',
    routes: assignmentRoutes,
  },
  {
    path: '/settings',
    label: 'settings',
    module: 'System Settings',
    routes: settingRoutes,
  },
  {
    path: '/documents',
    label: 'documents',
    module: 'Document Verification',
    routes: documentRoutes,
  },
  {
    path: '/leaves',
    label: 'leaves',
    module: 'Leave Requests',
    routes: leaveRoutes,
  },
  {
    path: '/study-materials',
    label: 'study-materials',
    module: 'Study Materials',
    routes: studyMaterialRoutes,
  },
  // {
  //   path: '/certificates',
  //   label: 'certificates',
  //   module: 'Certificate Management',
  //   routes: certificateRoutes,
  // },
  {
    path: '/reports',
    label: 'reports',
    module: 'Reports & Analytics',
    routes: reportRoutes,
    analytics: REPORT_ANALYTICS_ENDPOINTS,
  },
  {
    path: '/communication',
    label: 'communication',
    module: 'Communication System',
    routes: communicationRoutes,
  },
  {
    path: '/dashboard',
    label: 'dashboard',
    module: 'Dashboard Analytics',
    routes: dashboardRoutes,
  },
  {
    path: '/notifications',
    label: 'notifications',
    module: 'In-app Notifications',
    routes: notificationRoutes,
  },
  {
    path: '/search',
    label: 'search',
    module: 'Global Search',
    routes: searchRoutes,
  },
  {
    path: '/audit-logs',
    label: 'audit',
    module: 'Audit logs tracking',
    routes: auditRoutes,
  },
  {
    path: '/payments',
    label: 'payments',
    module: 'Razorpay Payments',
    routes: paymentRoutes,
  },
];

// Legacy alias used by documentation and tests
const routeMappings = centralRouteRegistry.map(({ path, label, routes }) => ({
  path,
  label,
  routes,
}));

// ============================================
// GATEWAY INITIALIZATION STATE
// ============================================
let gatewayInitialized = false;
let gatewayInitResult = null;

const buildEndpointCatalog = () =>
  centralRouteRegistry.reduce((catalog, entry) => {
    const baseUrl = `${API_BASE_PATH}${entry.path}`;

    catalog[entry.label] = {
      base: baseUrl,
      module: entry.module,
    };

    if (entry.analytics?.length) {
      catalog[entry.label].analytics = entry.analytics.map((endpoint) => ({
        method: endpoint.method,
        url: `${baseUrl}${endpoint.path}`,
        description: endpoint.description,
      }));
    }

    return catalog;
  }, {});

const initializeGateway = async () => {
  if (gatewayInitialized) {
    return gatewayInitResult;
  }

  const database = await syncDatabase();

  gatewayInitResult = {
    success: true,
    apiVersion: API_VERSION,
    basePath: API_BASE_PATH,
    modules: centralRouteRegistry.length,
    database,
    security: buildSecurityManifest(centralRouteRegistry),
    initializedAt: new Date().toISOString(),
    endpoints: buildEndpointCatalog(),
  };

  gatewayInitialized = true;
  return gatewayInitResult;
};

const shutdownGateway = async () => {
  gatewayInitialized = false;
  gatewayInitResult = null;
  await disconnectDatabase();
};

// ============================================
// SYSTEM ROUTES
// ============================================

// GET /api/v1/health - Health check with database status
router.get('/health', async (req, res) => {
  const database = await getDatabaseStatus();

  res.status(database.status === 'connected' ? 200 : 503).json({
    success: database.status === 'connected',
    message: database.status === 'connected' ? 'TIMS API is running' : 'TIMS API is up but database is unavailable',
    timestamp: new Date().toISOString(),
    version: API_VERSION,
    gateway: {
      initialized: gatewayInitialized,
      modules: centralRouteRegistry.length,
    },
    database,
  });
});

// GET /api/v1/status - Gateway + route registry snapshot
router.get('/status', async (req, res) => {
  const database = await getDatabaseStatus();

  res.status(200).json({
    success: true,
    message: 'TIMS API gateway status',
    version: API_VERSION,
    basePath: API_BASE_PATH,
    gateway: {
      initialized: gatewayInitialized,
      init: gatewayInitResult,
    },
    database,
    registry: centralRouteRegistry.map(({ path, label, module, analytics }) => ({
      path,
      label,
      module,
      mount: `${API_BASE_PATH}${path}`,
      analyticsCount: analytics?.length || 0,
    })),
    security: buildSecurityManifest(centralRouteRegistry),
  });
});

// ============================================
// MOUNT DOMAIN ROUTE MODULES (JWT + ROLE GATEWAY)
// ============================================
mountSecuredRoutes(router, centralRouteRegistry);

// ============================================
// API ROOT / CATALOG
// ============================================

// GET /api/v1/ - API information & endpoint map
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to TIMS API',
    version: API_VERSION,
    basePath: API_BASE_PATH,
    documentation: `${API_BASE_PATH}/status`,
    gateway: {
      initialized: gatewayInitialized,
      modules: centralRouteRegistry.length,
      securityEnabled: true,
    },
    security: buildSecurityManifest(centralRouteRegistry),
    endpoints: buildEndpointCatalog(),
  });
});

// ============================================
// GATEWAY 404 HANDLER
// ============================================
router.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    basePath: API_BASE_PATH,
    hint: `See ${API_BASE_PATH} for the registered module catalog`,
  });
});

module.exports = router;
module.exports.API_VERSION = API_VERSION;
module.exports.API_BASE_PATH = API_BASE_PATH;
module.exports.centralRouteRegistry = centralRouteRegistry;
module.exports.routeMappings = routeMappings;
module.exports.REPORT_ANALYTICS_ENDPOINTS = REPORT_ANALYTICS_ENDPOINTS;
module.exports.buildEndpointCatalog = buildEndpointCatalog;
module.exports.initializeGateway = initializeGateway;
module.exports.shutdownGateway = shutdownGateway;
module.exports.buildSecurityManifest = buildSecurityManifest;
