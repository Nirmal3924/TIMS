import api from "./api";

const BASE_PATH = "/marks";

const marksService = {
  // ============================================
  // ASSESSMENT ENDPOINTS
  // ============================================
  createAssessment: async (payload) => {
    const response = await api.post(`${BASE_PATH}/assessments`, payload);
    return response.data;
  },

  getAssessments: async (params = {}) => {
    const response = await api.get(`${BASE_PATH}/assessments`, { params });
    return response.data;
  },

  getAssessmentById: async (id) => {
    const response = await api.get(`${BASE_PATH}/assessments/${id}`);
    return response.data?.data;
  },

  updateAssessment: async (id, payload) => {
    const response = await api.put(`${BASE_PATH}/assessments/${id}`, payload);
    return response.data;
  },

  deleteAssessment: async (id) => {
    const response = await api.delete(`${BASE_PATH}/assessments/${id}`);
    return response.data;
  },

  // ============================================
  // MARKS ENTRY ENDPOINTS
  // ============================================
  createMark: async (payload) => {
    const response = await api.post(BASE_PATH, payload);
    return response.data;
  },

  bulkUpload: async (payload) => {
    const response = await api.post(`${BASE_PATH}/bulk-upload`, payload);
    return response.data;
  },

  getMarksList: async (assessmentId) => {
    const response = await api.get(BASE_PATH, { params: { assessmentId } });
    return response.data?.data || [];
  },

  updateMark: async (id, payload) => {
    const response = await api.put(`${BASE_PATH}/${id}`, payload);
    return response.data;
  },

  deleteMark: async (id) => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },

  // Publishing
  publishResult: async (assessmentId) => {
    const response = await api.patch(`${BASE_PATH}/${assessmentId}/publish`);
    return response.data;
  },

  unpublishResult: async (assessmentId) => {
    const response = await api.patch(`${BASE_PATH}/${assessmentId}/unpublish`);
    return response.data;
  },

  // Analytics & Reports
  getAnalytics: async (assessmentId) => {
    const response = await api.get(`${BASE_PATH}/${assessmentId}/analytics`);
    return response.data?.data;
  },

  getReport: async (assessmentId) => {
    const response = await api.get(`${BASE_PATH}/${assessmentId}/report`);
    return response.data?.data;
  },

  // ============================================
  // STUDENT ENDPOINTS
  // ============================================
  getStudentResults: async () => {
    const response = await api.get(`${BASE_PATH}/student/my-results`);
    return response.data?.data || [];
  }
};

export default marksService;
