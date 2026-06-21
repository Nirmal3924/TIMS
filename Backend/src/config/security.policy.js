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
    roles: ['ADMIN', 'TRAINER', 'HR', 'STUDENT'],
    description: 'Student registry — admin, hr, trainer, and student operations',
  },
  trainers: {
    roles: ['ADMIN', 'HR', 'TRAINER'],
    description: 'Trainer management — admin, hr, and trainer operations',
  },
  batches: {
    roles: ['ADMIN', 'TRAINER', 'HR'],
    description: 'Batch scheduling — admin, hr and assigned trainers',
  },
  courses: {
    roles: ['ADMIN', 'TRAINER', 'STUDENT', 'HR'],
    description: 'Course catalog — readable by all authenticated roles',
  },
  fees: {
    roles: ['ADMIN', 'HR', 'STUDENT'],
    description: 'Fee records — admins, HR collections, and students viewing own dues',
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
    roles: ['ADMIN', 'HR', 'TRAINER'],
    description: 'Analytics and operational reports',
  },
  hr: {
    roles: ['ADMIN', 'HR'],
    description: 'HR controller operations',
  },
  documents: {
    roles: ['ADMIN', 'HR', 'TRAINER', 'STUDENT'],
    description: 'Document verification operations - ADMIN, HR, TRAINER, and STUDENT access',
  },
  leaves: {
    roles: ['ADMIN', 'HR', 'TRAINER', 'STUDENT'],
    description: 'Leave management - ADMIN, HR, TRAINER, and STUDENT operations',
  },
  communication: {
    roles: ['ADMIN', 'HR', 'TRAINER', 'STUDENT'],
    description: 'Communication system - ADMIN, HR, TRAINER, and STUDENT access',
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
