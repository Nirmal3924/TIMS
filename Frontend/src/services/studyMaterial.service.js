import api from "./api";

const BASE_PATH = "/study-materials";

const studyMaterialService = {
  // Get list of materials (with pagination, filters, search)
  getAll: async (params = {}) => {
    const response = await api.get(BASE_PATH, { params });
    return response.data;
  },

  // Get material details by ID
  getById: async (id) => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data?.data;
  },

  // Create Study Material (handles multi-part upload)
  create: async (formData) => {
    const response = await api.post(BASE_PATH, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Update Study Material
  update: async (id, formData) => {
    const response = await api.put(`${BASE_PATH}/${id}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Delete Study Material
  delete: async (id) => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },

  // Publish material
  publish: async (id) => {
    const response = await api.patch(`${BASE_PATH}/${id}/publish`);
    return response.data;
  },

  // Unpublish material
  unpublish: async (id) => {
    const response = await api.patch(`${BASE_PATH}/${id}/unpublish`);
    return response.data;
  },

  // Get material analytics by ID
  getAnalytics: async (id) => {
    const response = await api.get(`${BASE_PATH}/${id}/analytics`);
    return response.data?.data;
  },

  // Get trainer dashboard overall statistics
  getTrainerStats: async () => {
    const response = await api.get(`${BASE_PATH}/trainer/stats`);
    return response.data?.data;
  },

  // ============================================
  // STUDENT SPECIFIC ENDPOINTS
  // ============================================

  // Get student's batch study materials
  getStudentMaterials: async (params = {}) => {
    const response = await api.get(`${BASE_PATH}/student/my-materials`, { params });
    return response.data;
  },

  // Track student viewing a material
  trackView: async (id) => {
    const response = await api.post(`${BASE_PATH}/${id}/view`);
    return response.data;
  },

  // Track student downloading a material
  trackDownload: async (id) => {
    const response = await api.post(`${BASE_PATH}/${id}/download`);
    return response.data;
  },

  // Download helper link builder
  getDownloadUrl: (fileId) => {
    const baseURL = api.defaults.baseURL || "http://localhost:5000/api/v1";
    return `${baseURL}${BASE_PATH}/files/${fileId}/download`;
  }
};

export default studyMaterialService;
