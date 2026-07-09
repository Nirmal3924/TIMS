import api from "@/services/api";

const ASSIGNMENTS_BASE_PATH = "/assignments";

const assignmentsService = {
  // GET /api/v1/assignments
  getAll: async () => {
    const response = await api.get(ASSIGNMENTS_BASE_PATH);
    return response.data?.data || [];
  },

  // GET /api/v1/assignments/:id/submissions
  getSubmissions: async (assignmentId) => {
    const response = await api.get(`${ASSIGNMENTS_BASE_PATH}/${assignmentId}/submissions`);
    return response.data?.data || [];
  },

  // POST /api/v1/assignments
  create: async (payload) => {
    const response = await api.post(ASSIGNMENTS_BASE_PATH, payload);
    return response.data?.data;
  },

  // PATCH /api/v1/assignments/submissions/:id/grade
  gradeSubmission: async (submissionId, marks, feedback) => {
    const response = await api.patch(`${ASSIGNMENTS_BASE_PATH}/submissions/${submissionId}/grade`, {
      marks,
      feedback
    });
    return response.data?.data;
  },

  // DELETE /api/v1/assignments/:id
  delete: async (id) => {
    const response = await api.delete(`${ASSIGNMENTS_BASE_PATH}/${id}`);
    return response.data;
  },

  // POST /api/v1/assignments/:id/submit
  submitWork: async (assignmentId, submissionUrl, marks = null, status = 'Submitted', feedback = '') => {
    const response = await api.post(`${ASSIGNMENTS_BASE_PATH}/${assignmentId}/submit`, { 
      submissionUrl,
      marks,
      status,
      feedback
    });
    return response.data?.data;
  }
};

export default assignmentsService;
