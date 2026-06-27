/**
 * Central authorization matrix for TIMS API modules.
 * Used by secureGateway.middleware when mounting domain routers.
 */

const MODULE_POLICIES = Object.freeze({
  auth: {
    publicGateway: true,
    description: 'Public credential routes; protected routes use auth.routes internal guard',
  },
  admin: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'HR'],
    description: 'Admin endpoints for stats, user management and approvals',
  },
  students: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'TRAINER', 'HR', 'STUDENT'],
    description: 'Student registry — admin, hr, trainer, and student operations',
  },
  trainers: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'HR'],
    description: 'Trainer management — admin and hr operations',
  },
  batches: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'TRAINER', 'HR'],
    description: 'Batch scheduling — admin, hr and assigned trainers',
  },
  courses: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'TRAINER', 'STUDENT', 'HR'],
    description: 'Course catalog — readable by all authenticated roles',
  },
  fees: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'HR', 'STUDENT'],
    description: 'Fee records — admins, HR collections, and students viewing own dues',
  },
  attendance: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'TRAINER', 'STUDENT', 'HR'],
    description: 'Attendance — trainers mark; students view own records',
  },
  projects: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'TRAINER', 'STUDENT', 'HR'],
    description: 'Projects — submissions and evaluations',
  },
  assignments: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'TRAINER', 'STUDENT', 'HR'],
    description: 'Assignments — published tasks & evaluations',
  },
  settings: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'HR'],
    description: 'Settings — administration variables and database configurations',
  },
  certificates: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'TRAINER'],
    description: 'Certificate issuance and audit',
  },
  reports: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER'],
    description: 'Analytics and operational reports',
  },
  hr: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'HR'],
    description: 'HR controller operations',
  },
  documents: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER', 'STUDENT'],
    description: 'Document verification operations - ADMIN, HR, TRAINER, and STUDENT access',
  },
  leaves: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER', 'STUDENT'],
    description: 'Leave management - ADMIN, HR, TRAINER, and STUDENT operations',
  },
  communication: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER', 'STUDENT'],
    description: 'Communication system - ADMIN, HR, TRAINER, and STUDENT access',
  },
  dashboard: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER', 'STUDENT'],
    description: 'Overview dashboard metrics for all logged-in users',
  },
  notifications: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER', 'STUDENT'],
    description: 'In-app notification read states & fetch',
  },
  search: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER', 'STUDENT'],
    description: 'Global unified search with RBAC constraints',
  },
  audit: {
    roles: ['SUPER_ADMIN', 'ADMIN', 'HR'],
    description: 'Audit logs audit trailing - SUPER_ADMIN/ADMIN/HR only',
  },
});

const DEFAULT_POLICY = Object.freeze({
  roles: ['ADMIN', 'TRAINER', 'STUDENT'],
  description: 'Default authenticated access',
});

const getModulePolicy = (label) => MODULE_POLICIES[label] || DEFAULT_POLICY;

module.exports = {
  MODULE_POLICIES,
  DEFAULT_POLICY,
  getModulePolicy,
};
