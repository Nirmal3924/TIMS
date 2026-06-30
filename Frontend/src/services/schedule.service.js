import api from "./api";

const BASE_PATH = "/schedules";

const scheduleService = {
  create: async (payload) => {
    const response = await api.post(BASE_PATH, payload);
    return response.data;
  },

  getAll: async (params = {}) => {
    const response = await api.get(BASE_PATH, { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data?.data;
  },

  update: async (id, payload) => {
    const response = await api.put(`${BASE_PATH}/${id}`, payload);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },

  // ============================================
  // ATTENDANCE ENDPOINTS
  // ============================================
  saveBulkAttendance: async (payload) => {
    const response = await api.post(`${BASE_PATH}/attendance/bulk`, payload);
    return response.data;
  },

  getAttendanceList: async (scheduleId) => {
    const response = await api.get(`${BASE_PATH}/attendance/${scheduleId}`);
    return response.data?.data || [];
  },

  // ============================================
  // SESSION NOTES ENDPOINTS
  // ============================================
  saveNote: async (payload) => {
    const response = await api.post(`${BASE_PATH}/notes`, payload);
    return response.data;
  },

  getNote: async (scheduleId) => {
    const response = await api.get(`${BASE_PATH}/notes/${scheduleId}`);
    return response.data?.data;
  },

  // Overview metrics
  getTrainerSummary: async () => {
    const response = await api.get(`${BASE_PATH}/trainer/summary`);
    return response.data?.data;
  }
};

export default scheduleService;
