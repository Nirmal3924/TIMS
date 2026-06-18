/**
 * Central authorization matrix for TIMS API modules.
 * Used by secureGateway.middleware when mounting domain routers.
 */

const MODULE_POLICIES = Object.freeze({
  auth: {
    publicGateway: true,
    description: 'Public credential routes; protected routes use auth.routes internal guard',
  },
  students: {
    roles: ['ADMIN', 'TRAINER'],
    description: 'Student registry — admin and trainer operations',
  },
  trainers: {
    roles: ['ADMIN'],
    description: 'Trainer management — admin only',
  },
  batches: {
    roles: ['ADMIN', 'TRAINER'],
    description: 'Batch scheduling — admin and assigned trainers',
  },
  courses: {
    roles: ['ADMIN', 'TRAINER', 'STUDENT'],
    description: 'Course catalog — readable by all authenticated roles',
  },
  fees: {
    roles: ['ADMIN', 'TRAINER'],
    description: 'Fee records — finance staff and admins',
  },
  attendance: {
    roles: ['ADMIN', 'TRAINER', 'STUDENT'],
    description: 'Attendance — trainers mark; students view own records',
  },
  projects: {
    roles: ['ADMIN', 'TRAINER', 'STUDENT'],
    description: 'Projects — submissions and evaluations',
  },
  assignments: {
    roles: ['ADMIN', 'TRAINER', 'STUDENT'],
    description: 'Assignments — published tasks & evaluations',
  },
  settings: {
    roles: ['ADMIN'],
    description: 'Settings — administration variables and database configurations',
  },
  certificates: {
    roles: ['ADMIN', 'TRAINER'],
    description: 'Certificate issuance and audit',
  },
  reports: {
    roles: ['ADMIN', 'TRAINER'],
    description: 'Analytics and operational reports',
  },
  hr: {
    roles: ['ADMIN'],
    description: 'HR controller operations',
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
