const express = require('express');

const { authenticate, authorize } = require('./auth.middleware');
const { getModulePolicy, DEFAULT_POLICY } = require('../config/security.policy');

// ============================================
// SECURE ROUTE GATEWAY
// Mounts JWT authentication + role checks before domain routers.
// ============================================

/**
 * Wraps a domain route module with gateway-level security.
 *
 * @param {import('express').Router} routeModule
 * @param {{ label: string, path: string, module?: string }} meta
 * @returns {import('express').Router}
 */
const createSecuredModuleRouter = (routeModule, meta) => {
  const policy = getModulePolicy(meta.label);
  const secured = express.Router({ mergeParams: true });

  if (policy.publicGateway) {
    secured.use(routeModule);
    return secured;
  }

  secured.use(authenticate);

  if (Array.isArray(policy.roles) && policy.roles.length > 0) {
    secured.use(authorize(...policy.roles));
  }

  secured.use(routeModule);

  return secured;
};

/**
 * Mounts all registry entries on the parent router with authorization checks.
 *
 * @param {import('express').Router} parentRouter
 * @param {Array<{ path: string, label: string, routes: import('express').Router, module?: string }>} registry
 */
const mountSecuredRoutes = (parentRouter, registry) => {
  registry.forEach((entry) => {
    const secured = createSecuredModuleRouter(entry.routes, entry);
    parentRouter.use(entry.path, secured);
  });
};

/**
 * Snapshot of mounted policies for /api/v1/status diagnostics.
 */
const buildSecurityManifest = (registry) =>
  registry.map(({ path, label, module }) => {
    const policy = getModulePolicy(label);

    return {
      path,
      label,
      module,
      mount: path,
      publicGateway: Boolean(policy.publicGateway),
      roles: policy.publicGateway ? [] : policy.roles || DEFAULT_POLICY.roles,
      description: policy.description || DEFAULT_POLICY.description,
    };
  });

module.exports = {
  createSecuredModuleRouter,
  mountSecuredRoutes,
  buildSecurityManifest,
};
