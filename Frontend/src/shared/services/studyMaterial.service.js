import api from "@/services/api";

const STUDY_MATERIALS_BASE_PATH = "/study-materials";

const studyMaterialService = {
  // GET /api/v1/study-materials
  getAll: async () => {
    const response = await api.get(STUDY_MATERIALS_BASE_PATH);
    return response.data?.data || [];
  },

  // POST /api/v1/study-materials
  upload: async (formData) => {
    const response = await api.post(STUDY_MATERIALS_BASE_PATH, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data?.data;
  },

  // DELETE /api/v1/study-materials/:id
  delete: async (id) => {
    const response = await api.delete(`${STUDY_MATERIALS_BASE_PATH}/${id}`);
    return response.data;
  },
};

export default studyMaterialService;
