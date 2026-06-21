import api from "./api";

// ============================================
// HR API — ENDPOINT CONFIGURATION MAP
// ============================================

export const HR_BASE_PATH = "/hr";

export const HR_ENDPOINTS = {
  getDashboardSummary: {
    key: "getDashboardSummary",
    method: "GET",
    path: `${HR_BASE_PATH}/dashboard`,
  },
  getTrainers: {
    key: "getTrainers",
    method: "GET",
    path: `${HR_BASE_PATH}/trainers`,
  },
  getEnrollments: {
    key: "getEnrollments",
    method: "GET",
    path: `${HR_BASE_PATH}/enrollments`,
  },
  getEnrollmentRequests: {
    key: "getEnrollmentRequests",
    method: "GET",
    path: `${HR_BASE_PATH}/enrollments/requests`,
  },
  getEnrollmentRequestById: {
    key: "getEnrollmentRequestById",
    method: "GET",
    path: `${HR_BASE_PATH}/enrollments/requests/:id`,
  },
  updateEnrollmentRequestStatus: {
    key: "updateEnrollmentRequestStatus",
    method: "PATCH",
    path: `${HR_BASE_PATH}/enrollments/requests/:id/status`,
  },
  assignBatch: {
    key: "assignBatch",
    method: "PATCH",
    path: `${HR_BASE_PATH}/enrollments/requests/:id/batch`,
  },
  verifyDocument: {
    key: "verifyDocument",
    method: "PATCH",
    path: `${HR_BASE_PATH}/documents/:docId/verify`,
  },
  requestMissingDocuments: {
    key: "requestMissingDocuments",
    method: "POST",
    path: `${HR_BASE_PATH}/enrollments/requests/:id/request-documents`,
  },
  sendReminder: {
    key: "sendReminder",
    method: "POST",
    path: `${HR_BASE_PATH}/enrollments/requests/:id/send-reminder`,
  },
  getDocumentStatsSummary: {
    key: "getDocumentStatsSummary",
    method: "GET",
    path: `${HR_BASE_PATH}/enrollments/document-summary`,
  },
};

// ============================================
// RESPONSE HELPERS
// ============================================

export const unwrapHrResponse = (response) => {
  const body = response?.data;

  if (!body || typeof body !== "object") {
    return {
      data: null,
      message: "",
      raw: body,
      success: false,
    };
  }

  const data = body.data !== undefined ? body.data : body;

  return {
    data,
    message: body.message || "",
    success: body.success !== false,
    raw: body,
  };
};

// ============================================
// HR DEDICATED SERVICE
// ============================================

class HrService {
  async getDashboardSummary() {
    const response = await api.get(HR_ENDPOINTS.getDashboardSummary.path);
    return unwrapHrResponse(response);
  }

  async getTrainers(params = {}) {
    const response = await api.get(HR_ENDPOINTS.getTrainers.path, { params });
    return unwrapHrResponse(response);
  }

  async getEnrollments(params = {}) {
    const response = await api.get(HR_ENDPOINTS.getEnrollments.path, { params });
    return unwrapHrResponse(response);
  }

  async getEnrollmentRequests(params = {}) {
    const response = await api.get(HR_ENDPOINTS.getEnrollmentRequests.path, { params });
    return unwrapHrResponse(response);
  }

  async getEnrollmentRequestById(id) {
    const path = HR_ENDPOINTS.getEnrollmentRequestById.path.replace(":id", id);
    const response = await api.get(path);
    return unwrapHrResponse(response);
  }

  async updateEnrollmentRequestStatus(id, status, remarks) {
    const path = HR_ENDPOINTS.updateEnrollmentRequestStatus.path.replace(":id", id);
    const response = await api.patch(path, { status, remarks });
    return unwrapHrResponse(response);
  }

  async assignBatch(id, batchId) {
    const path = HR_ENDPOINTS.assignBatch.path.replace(":id", id);
    const response = await api.patch(path, { batchId });
    return unwrapHrResponse(response);
  }

  async verifyDocument(docId, status, remarks) {
    const path = HR_ENDPOINTS.verifyDocument.path.replace(":docId", docId);
    const response = await api.patch(path, { status, remarks });
    return unwrapHrResponse(response);
  }

  async requestMissingDocuments(id) {
    const path = HR_ENDPOINTS.requestMissingDocuments.path.replace(":id", id);
    const response = await api.post(path);
    return unwrapHrResponse(response);
  }

  async sendReminder(id) {
    const path = HR_ENDPOINTS.sendReminder.path.replace(":id", id);
    const response = await api.post(path);
    return unwrapHrResponse(response);
  }

  async getDocumentStatsSummary() {
    const response = await api.get(HR_ENDPOINTS.getDocumentStatsSummary.path);
    return unwrapHrResponse(response);
  }
}

const hrService = new HrService();

export default hrService;
