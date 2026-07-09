import api from "@/services/api";

// ============================================
// REPORTS API — ENDPOINT CONFIGURATION MAP
// Mirrors Backend/src/routes/report.routes.js for safe frontend pipeline wiring
// ============================================

export const REPORT_BASE_PATH = "/reports";

export const REPORT_ENDPOINTS = {
  dashboard: {
    key: "dashboard",
    method: "GET",
    path: `${REPORT_BASE_PATH}/dashboard`,
    description: "Aggregated dashboard metrics",
  },
  operational: {
    key: "operational",
    method: "GET",
    path: `${REPORT_BASE_PATH}/operational`,
    description: "Operational report (admin)",
  },
  studentAnalytics: {
    key: "studentAnalytics",
    method: "GET",
    path: `${REPORT_BASE_PATH}/analytics/students`,
    description: "Student enrollment and status analytics",
  },
  studentTrend: {
    key: "studentTrend",
    method: "GET",
    path: `${REPORT_BASE_PATH}/analytics/students/trend`,
    description: "Monthly admission trend",
  },
  feeAnalytics: {
    key: "feeAnalytics",
    method: "GET",
    path: `${REPORT_BASE_PATH}/analytics/fees`,
    description: "Fee collection and status analytics",
  },
  feeAging: {
    key: "feeAging",
    method: "GET",
    path: `${REPORT_BASE_PATH}/analytics/fees/aging`,
    description: "Overdue fee aging buckets",
  },
  revenueTrend: {
    key: "revenueTrend",
    method: "GET",
    path: `${REPORT_BASE_PATH}/analytics/revenue`,
    description: "Monthly revenue collection trend",
  },
  attendanceAnalytics: {
    key: "attendanceAnalytics",
    method: "GET",
    path: `${REPORT_BASE_PATH}/analytics/attendance`,
    description: "Attendance rate and status breakdown",
  },
  attendanceByBatch: {
    key: "attendanceByBatch",
    method: "GET",
    path: `${REPORT_BASE_PATH}/analytics/attendance/batches`,
    description: "Attendance grouped by batch",
  },
  projectAnalytics: {
    key: "projectAnalytics",
    method: "GET",
    path: `${REPORT_BASE_PATH}/analytics/projects`,
    description: "Project submission analytics",
  },
  projectEvaluations: {
    key: "projectEvaluations",
    method: "GET",
    path: `${REPORT_BASE_PATH}/analytics/projects/evaluations`,
    description: "Trainer evaluation summary",
  },
  certificateAnalytics: {
    key: "certificateAnalytics",
    method: "GET",
    path: `${REPORT_BASE_PATH}/analytics/certificates`,
    description: "Certificate issuance analytics",
  },
  topCourses: {
    key: "topCourses",
    method: "GET",
    path: `${REPORT_BASE_PATH}/analytics/courses/top`,
    description: "Top courses by enrollment",
  },
  batchPerformance: {
    key: "batchPerformance",
    method: "GET",
    path: `${REPORT_BASE_PATH}/analytics/batches/performance`,
    description: "Batch capacity and activity snapshot",
  },
  schemas: {
    key: "schemas",
    method: "GET",
    path: `${REPORT_BASE_PATH}/schemas`,
    description: "Compiled Joi schemas for frontend validation",
  },
};

// ============================================
// FILTER / QUERY HELPERS
// ============================================

/**
 * Normalizes dashboard filter props into API query params.
 * Aligns with backend reportFilterSchema / report.repository.normalizeFilters.
 */
export const buildReportFilters = (filters = {}) => {
  const {
    search = "",
    status = "",
    course = "",
    batch = "",
    trainerId = "",
    studentId = "",
    feeType = "",
    courseId = "",
    startDate = "",
    endDate = "",
    from = "",
    to = "",
    months,
    limit,
  } = filters;

  const params = {};

  if (search) params.search = search;
  if (status) params.status = status;
  if (course) params.course = course;
  if (batch) params.batch = batch;
  if (trainerId) params.trainerId = trainerId;
  if (studentId) params.studentId = studentId;
  if (feeType) params.feeType = feeType;
  if (courseId) params.courseId = courseId;

  const rangeStart = startDate || from;
  const rangeEnd = endDate || to;
  if (rangeStart) params.startDate = rangeStart;
  if (rangeEnd) params.endDate = rangeEnd;

  if (months !== undefined && months !== null && months !== "") {
    params.months = months;
  }
  if (limit !== undefined && limit !== null && limit !== "") {
    params.limit = limit;
  }

  return params;
};

/**
 * Unwraps the standard analytics envelope from the reports API.
 */
export const unwrapReportResponse = (response) => {
  const body = response?.data;

  if (body && typeof body === "object" && "data" in body && body.success) {
    return {
      data: body.data,
      meta: body.meta || null,
      message: body.message || "",
    };
  }

  return {
    data: body,
    meta: null,
    message: "",
  };
};

// ============================================
// REPORTS DEDICATED SERVICE
// ============================================

class ReportService {
  async request(endpointKey, filters = {}, config = {}) {
    const endpoint = REPORT_ENDPOINTS[endpointKey];

    if (!endpoint) {
      throw new Error(`Unknown report endpoint: ${endpointKey}`);
    }

    const response = await api.get(endpoint.path, {
      params: buildReportFilters(filters),
      ...config,
    });

    return unwrapReportResponse(response);
  }

  // ============================================
  // DASHBOARD & OPERATIONAL
  // ============================================

  async getDashboardSummary(filters = {}) {
    return this.request("dashboard", filters);
  }

  async getOperationalSummary(filters = {}) {
    return this.request("operational", filters);
  }

  // ============================================
  // STUDENT ANALYTICS
  // ============================================

  async getStudentAnalytics(filters = {}) {
    return this.request("studentAnalytics", filters);
  }

  async getStudentAdmissionTrend(filters = {}, months = 12) {
    return this.request("studentTrend", { ...filters, months });
  }

  // ============================================
  // FEE & REVENUE ANALYTICS
  // ============================================

  async getFeeAnalytics(filters = {}) {
    return this.request("feeAnalytics", filters);
  }

  async getFeeAgingAnalytics(filters = {}) {
    return this.request("feeAging", filters);
  }

  async getRevenueTrend(filters = {}, months = 12) {
    return this.request("revenueTrend", { ...filters, months });
  }

  // ============================================
  // ATTENDANCE ANALYTICS
  // ============================================

  async getAttendanceAnalytics(filters = {}) {
    return this.request("attendanceAnalytics", filters);
  }

  async getAttendanceByBatchAnalytics(filters = {}) {
    return this.request("attendanceByBatch", filters);
  }

  // ============================================
  // PROJECT ANALYTICS
  // ============================================

  async getProjectAnalytics(filters = {}) {
    return this.request("projectAnalytics", filters);
  }

  async getProjectEvaluationAnalytics(filters = {}) {
    return this.request("projectEvaluations", filters);
  }

  // ============================================
  // CERTIFICATE ANALYTICS
  // ============================================

  async getCertificateAnalytics(filters = {}) {
    return this.request("certificateAnalytics", filters);
  }

  // ============================================
  // COURSE & BATCH ANALYTICS
  // ============================================

  async getTopCoursesByEnrollment(filters = {}, limit = 10) {
    return this.request("topCourses", { ...filters, limit });
  }

  async getBatchPerformance(filters = {}) {
    return this.request("batchPerformance", filters);
  }

  // ============================================
  // SCHEMA METADATA (frontend pipeline)
  // ============================================

  async getReportSchemas() {
    return this.request("schemas");
  }

  /**
   * Returns the endpoint configuration map for stores, hooks, and dashboards.
   */
  getEndpointMap() {
    return { ...REPORT_ENDPOINTS };
  }
}

const reportService = new ReportService();

export default reportService;
