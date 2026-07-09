import api from "@/services/api";

// ============================================
// ADMIN API — ENDPOINT CONFIGURATION MAP
// ============================================

export const ADMIN_BASE_PATH = "/admin";

export const ADMIN_ENDPOINTS = {
  getStats: {
    key: "getStats",
    method: "GET",
    path: `${ADMIN_BASE_PATH}/stats`,
    description: "Get user approval statistics",
  },
  getUsers: {
    key: "getUsers",
    method: "GET",
    path: `${ADMIN_BASE_PATH}/users`,
    description: "Get all users",
  },
  getUsersByStatus: {
    key: "getUsersByStatus",
    method: "GET",
    path: `${ADMIN_BASE_PATH}/users/status/:status`,
    description: "Get users by status (PENDING, APPROVED, REJECTED)",
  },
  approveUser: {
    key: "approveUser",
    method: "PUT",
    path: `${ADMIN_BASE_PATH}/users/:userId/approve`,
    description: "Approve a pending user",
  },
  rejectUser: {
    key: "rejectUser",
    method: "PUT",
    path: `${ADMIN_BASE_PATH}/users/:userId/reject`,
    description: "Reject a pending user",
  },
};

// ============================================
// RESPONSE HELPERS
// ============================================

export const unwrapAdminResponse = (response) => {
  const body = response?.data;

  if (!body || typeof body !== "object") {
    return {
      data: null,
      message: "",
      raw: body,
    };
  }

  const data = body.data && typeof body.data === "object" ? body.data : body;

  return {
    data,
    message: body.message || "",
    success: body.success !== false,
    raw: body,
  };
};

// ============================================
// ADMIN DEDICATED SERVICE
// ============================================

class AdminService {
  getEndpointMap() {
    return { ...ADMIN_ENDPOINTS };
  }

  /**
   * GET /api/v1/admin/stats
   */
  async getStats() {
    const response = await api.get(ADMIN_ENDPOINTS.getStats.path);
    return unwrapAdminResponse(response);
  }

  /**
   * GET /api/v1/admin/users
   */
  async getUsers() {
    const response = await api.get(ADMIN_ENDPOINTS.getUsers.path);
    return unwrapAdminResponse(response);
  }

  /**
   * GET /api/v1/admin/users/status/:status
   * @param {string} status - PENDING, APPROVED, REJECTED
   */
  async getUsersByStatus(status) {
    const path = ADMIN_ENDPOINTS.getUsersByStatus.path.replace(":status", status);
    const response = await api.get(path);
    return unwrapAdminResponse(response);
  }

  /**
   * PUT /api/v1/admin/users/:userId/approve
   */
  async approveUser(userId) {
    const path = ADMIN_ENDPOINTS.approveUser.path.replace(":userId", userId);
    const response = await api.put(path);
    return unwrapAdminResponse(response);
  }

  /**
   * PUT /api/v1/admin/users/:userId/reject
   */
  async rejectUser(userId, rejectionReason) {
    const path = ADMIN_ENDPOINTS.rejectUser.path.replace(":userId", userId);
    const response = await api.put(path, { rejectionReason });
    return unwrapAdminResponse(response);
  }
}

const adminService = new AdminService();

export default adminService;
