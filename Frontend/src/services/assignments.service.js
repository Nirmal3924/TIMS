import api from "./api";

const ASSIGNMENTS_BASE_PATH = "/assignments";

const assignmentsService = {
  // GET /api/v1/assignments (Admin/HR/Trainer/Student depending on user context)
  getAll: async (params = {}) => {
    const response = await api.get(ASSIGNMENTS_BASE_PATH, { params });
    return response.data;
  },

  // GET /api/v1/assignments/:id
  getById: async (id) => {
    const response = await api.get(`${ASSIGNMENTS_BASE_PATH}/${id}`);
    return response.data?.data;
  },

  // POST /api/v1/assignments
  create: async (formData) => {
    const response = await api.post(ASSIGNMENTS_BASE_PATH, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // PUT /api/v1/assignments/:id
  update: async (id, formData) => {
    const response = await api.put(`${ASSIGNMENTS_BASE_PATH}/${id}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // DELETE /api/v1/assignments/:id
  delete: async (id) => {
    const response = await api.delete(`${ASSIGNMENTS_BASE_PATH}/${id}`);
    return response.data;
  },

  // PATCH /api/v1/assignments/:id/publish
  publish: async (id) => {
    const response = await api.patch(`${ASSIGNMENTS_BASE_PATH}/${id}/publish`);
    return response.data;
  },

  // PATCH /api/v1/assignments/:id/unpublish
  unpublish: async (id) => {
    const response = await api.patch(`${ASSIGNMENTS_BASE_PATH}/${id}/unpublish`);
    return response.data;
  },

  // GET /api/v1/assignments/:id/submissions
  getSubmissions: async (assignmentId, params = {}) => {
    const response = await api.get(`${ASSIGNMENTS_BASE_PATH}/${assignmentId}/submissions`, { params });
    return response.data;
  },

  // GET /api/v1/assignments/:id/analytics
  getAnalytics: async (id) => {
    const response = await api.get(`${ASSIGNMENTS_BASE_PATH}/${id}/analytics`);
    return response.data?.data;
  },

  // ============================================
  // SUBMISSION ENDPOINTS
  // ============================================

  // GET /api/v1/assignments/submissions/:id
  getSubmissionDetail: async (submissionId) => {
    const response = await api.get(`${ASSIGNMENTS_BASE_PATH}/submissions/${submissionId}`);
    return response.data?.data;
  },

  // PATCH /api/v1/assignments/submissions/:id/evaluate
  evaluateSubmission: async (submissionId, payload) => {
    const response = await api.patch(`${ASSIGNMENTS_BASE_PATH}/submissions/${submissionId}/evaluate`, payload);
    return response.data;
  },

  // PATCH /api/v1/assignments/submissions/:id/re-evaluate
  reEvaluateSubmission: async (submissionId, payload) => {
    const response = await api.patch(`${ASSIGNMENTS_BASE_PATH}/submissions/${submissionId}/re-evaluate`, payload);
    return response.data;
  },

  // ============================================
  // STUDENT SPECIFIC ENDPOINTS
  // ============================================

  // GET /api/v1/assignments/student/my-assignments
  getStudentAssignments: async (params = {}) => {
    const response = await api.get(`${ASSIGNMENTS_BASE_PATH}/student/my-assignments`, { params });
    return response.data;
  },

  // GET /api/v1/assignments/student/:id
  getStudentAssignment: async (id) => {
    const response = await api.get(`${ASSIGNMENTS_BASE_PATH}/student/${id}`);
    return response.data?.data;
  },

  // POST /api/v1/assignments/student/:id/submit
  submitAssignment: async (assignmentId, formData) => {
    const response = await api.post(`${ASSIGNMENTS_BASE_PATH}/student/${assignmentId}/submit`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // PUT /api/v1/assignments/student/submissions/:id
  updateSubmission: async (submissionId, formData) => {
    const response = await api.put(`${ASSIGNMENTS_BASE_PATH}/student/submissions/${submissionId}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // DELETE /api/v1/assignments/student/submissions/:id
  deleteSubmission: async (submissionId) => {
    const response = await api.delete(`${ASSIGNMENTS_BASE_PATH}/student/submissions/${submissionId}`);
    return response.data;
  },

  // DOWNLOAD FILE HELPERS (directly using the static base URL or api client helper)
  getDownloadUrl: (fileId) => {
    const baseURL = api.defaults.baseURL || "http://localhost:5000/api/v1";
    return `${baseURL}${ASSIGNMENTS_BASE_PATH}/files/${fileId}/download`;
  }
};

export default assignmentsService;
