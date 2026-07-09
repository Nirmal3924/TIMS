import api from "@/services/api";

// ============================================
// HR API SERVICE
// ============================================

class HRService {
  // GET /api/v1/hr/dashboard - Get HR dashboard summary KPIs
  async getHRDashboardSummary() {
    try {
      const response = await api.get("/hr/dashboard");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // GET /api/v1/hr/trainers - Retrieve all trainers with filters
  async getAllTrainers(filters = {}) {
    try {
      const response = await api.get("/hr/trainers", { params: filters });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // GET /api/v1/hr/enrollments - Retrieve all student enrollments for clearance audit
  async getAllEnrollments(filters = {}) {
    try {
      const response = await api.get("/hr/enrollments", { params: filters });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // PATCH /api/v1/hr/enrollments/:id/clearance - Update enrollment status & grade clearance
  async updateEnrollmentClearance(id, data) {
    try {
      const response = await api.patch(`/hr/enrollments/${id}/clearance`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // GET /api/v1/hr/feedback - Fetch student feedbacks
  async getAllFeedbacks(filters = {}) {
    try {
      const response = await api.get("/hr/feedback", { params: filters });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // POST /api/v1/hr/feedback/:id/reply - Post reply to a feedback comment
  async replyToFeedback(id, responseText) {
    try {
      const response = await api.post(`/hr/feedback/${id}/reply`, { response: responseText });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // GET /api/v1/hr/audit-logs - Fetch system audit transaction logs
  async getAllAuditLogs(filters = {}) {
    try {
      const response = await api.get("/hr/audit-logs", { params: filters });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new HRService();
