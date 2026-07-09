import api from "@/services/api";

class ProjectService {
  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get overall project statistics
  async getProjectStats() {
    const response = await api.get("/projects/stats");
    return response.data;
  }

  // Get projects by course stats
  async getProjectsByCourseStats() {
    const response = await api.get("/projects/stats/courses");
    return response.data;
  }

  // Get submission trend
  async getSubmissionTrend(months = 12) {
    const response = await api.get("/projects/stats/submission-trend", {
      params: { months },
    });
    return response.data;
  }

  // Get average marks by course
  async getAverageMarksByCourse() {
    const response = await api.get("/projects/stats/average-marks");
    return response.data;
  }

  // Get top performing students
  async getTopPerformingStudents(limit = 10) {
    const response = await api.get("/projects/stats/top-students", {
      params: { limit },
    });
    return response.data;
  }

  // Get student project stats
  async getStudentProjectStats(studentId) {
    const response = await api.get(`/projects/stats/student/${studentId}`);
    return response.data;
  }

  // Get projects requiring evaluation
  async getProjectsRequiringEvaluation() {
    const response = await api.get("/projects/pending-evaluation");
    return response.data;
  }

  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get all projects with pagination and filters
  async getAllProjects(
    page = 1,
    limit = 10,
    search = "",
    status = "",
    courseId = "",
    studentId = "",
  ) {
    const response = await api.get("/projects", {
      params: { page, limit, search, status, courseId, studentId },
    });
    return response.data;
  }

  // Advanced search
  async advancedSearch(filters) {
    const response = await api.get("/projects/search", {
      params: filters,
    });
    return response.data;
  }

  // Get project by ID
  async getProjectById(id) {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  }

  // Get projects by student
  async getProjectsByStudent(studentId) {
    const response = await api.get(`/projects/student/${studentId}`);
    return response.data;
  }

  // Get projects by course
  async getProjectsByCourse(courseId) {
    const response = await api.get(`/projects/course/${courseId}`);
    return response.data;
  }

  // Get pending projects
  async getPendingProjects() {
    const response = await api.get("/projects/pending");
    return response.data;
  }

  // Get evaluated projects
  async getEvaluatedProjects() {
    const response = await api.get("/projects/evaluated");
    return response.data;
  }

  // Get projects by status
  async getProjectsByStatus(status) {
    const response = await api.get(`/projects/status/${status}`);
    return response.data;
  }

  // Get projects by date range
  async getProjectsByDateRange(startDate, endDate) {
    const response = await api.get("/projects/date-range", {
      params: { startDate, endDate },
    });
    return response.data;
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new project
  async createProject(projectData) {
    const response = await api.post("/projects", projectData);
    return response.data;
  }

  // Bulk create projects
  async bulkCreateProjects(projectsData) {
    const response = await api.post("/projects/bulk", projectsData);
    return response.data;
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update project (complete)
  async updateProject(id, projectData) {
    const response = await api.put(`/projects/${id}`, projectData);
    return response.data;
  }

  // Update project partially
  async updateProjectPartial(id, projectData) {
    const response = await api.patch(`/projects/${id}`, projectData);
    return response.data;
  }

  // Update project status
  async updateProjectStatus(id, status) {
    const response = await api.patch(`/projects/${id}/status`, { status });
    return response.data;
  }

  // Evaluate project
  async evaluateProject(id, marks, feedback, evaluatedBy) {
    const response = await api.patch(`/projects/${id}/evaluate`, {
      marks,
      feedback,
      evaluatedBy,
    });
    return response.data;
  }

  // Update project URLs
  async updateProjectUrls(id, githubUrl, liveUrl) {
    const response = await api.patch(`/projects/${id}/urls`, {
      githubUrl,
      liveUrl,
    });
    return response.data;
  }

  // Bulk update status
  async bulkUpdateStatus(ids, status) {
    const response = await api.patch("/projects/bulk/status", { ids, status });
    return response.data;
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete project
  async deleteProject(id) {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  }

  // Bulk delete projects
  async bulkDeleteProjects(ids) {
    const response = await api.delete("/projects/bulk", {
      data: { ids },
    });
    return response.data;
  }

  // ============================================
  // VALIDATION
  // ============================================

  // Validate project title
  async validateProjectTitle(title, studentId) {
    const response = await api.get(`/projects/validate/title/${title}`, {
      params: { studentId },
    });
    return response.data;
  }

  // ============================================
  // EXPORT OPERATIONS
  // ============================================

  // Export as CSV
  async exportCSV(filters = {}) {
    const response = await api.get("/projects/export/csv", {
      params: filters,
      responseType: "blob",
    });
    return response.data;
  }

  // Export as Excel
  async exportExcel(filters = {}) {
    const response = await api.get("/projects/export/excel", {
      params: filters,
      responseType: "blob",
    });
    return response.data;
  }

  // Export as PDF
  async exportPDF(filters = {}) {
    const response = await api.get("/projects/export/pdf", {
      params: filters,
      responseType: "blob",
    });
    return response.data;
  }

  // Download file helper
  downloadFile(blob, filename) {
    const url = window.URL.createObjectURL(new Blob([blob]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }
}

export default new ProjectService();
