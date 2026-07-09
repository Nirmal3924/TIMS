import api from "@/services/api";

class BatchService {
  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get overall batch statistics
  async getBatchStats() {
    const response = await api.get("/batches/stats");
    return response.data;
  }

  // Get batches by course stats
  async getBatchesByCourseStats() {
    const response = await api.get("/batches/stats/courses");
    return response.data;
  }

  // Get enrollment trend
  async getEnrollmentTrend(months = 12) {
    const response = await api.get("/batches/stats/enrollment-trend", {
      params: { months },
    });
    return response.data;
  }

  // Get average students per batch
  async getAverageStudentsPerBatch() {
    const response = await api.get("/batches/stats/average-size");
    return response.data;
  }

  // Get capacity utilization
  async getCapacityUtilization() {
    const response = await api.get("/batches/stats/capacity");
    return response.data;
  }

  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get all batches with pagination and filters
  async getAllBatches(
    page = 1,
    limit = 10,
    search = "",
    status = "",
    courseId = "",
  ) {
    const response = await api.get("/batches", {
      params: { page, limit, search, status, courseId },
    });
    return response.data;
  }

  // Advanced search
  async advancedSearch(filters) {
    const response = await api.get("/batches/search", {
      params: filters,
    });
    return response.data;
  }

  // Get batch by ID
  async getBatchById(id) {
    const response = await api.get(`/batches/${id}`);
    return response.data;
  }

  // Get batch by code
  async getBatchByCode(batchCode) {
    const response = await api.get(`/batches/code/${batchCode}`);
    return response.data;
  }

  // Get active batches
  async getActiveBatches() {
    const response = await api.get("/batches/active");
    return response.data;
  }

  // Get upcoming batches
  async getUpcomingBatches(days = 30) {
    const response = await api.get("/batches/upcoming", {
      params: { days },
    });
    return response.data;
  }

  // Get ongoing batches
  async getOngoingBatches() {
    const response = await api.get("/batches/ongoing");
    return response.data;
  }

  // Get completed batches
  async getCompletedBatches() {
    const response = await api.get("/batches/completed");
    return response.data;
  }

  // Get batches with available seats
  async getBatchesWithAvailableSeats() {
    const response = await api.get("/batches/available-seats");
    return response.data;
  }

  // Get batches by course
  async getBatchesByCourse(courseId) {
    const response = await api.get(`/batches/course/${courseId}`);
    return response.data;
  }

  // Get batches by trainer
  async getBatchesByTrainer(trainerId) {
    const response = await api.get(`/batches/trainer/${trainerId}`);
    return response.data;
  }

  // Get batches by date range
  async getBatchesByDateRange(startDate, endDate) {
    const response = await api.get("/batches/date-range", {
      params: { startDate, endDate },
    });
    return response.data;
  }

  // Get next batch code
  async getNextBatchCode() {
    const response = await api.get("/batches/next-code");
    return response.data;
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new batch
  async createBatch(batchData) {
    const response = await api.post("/batches", batchData);
    return response.data;
  }

  // Bulk create batches
  async bulkCreateBatches(batchesData) {
    const response = await api.post("/batches/bulk", batchesData);
    return response.data;
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update batch (complete)
  async updateBatch(id, batchData) {
    const response = await api.put(`/batches/${id}`, batchData);
    return response.data;
  }

  // Update batch partially
  async updateBatchPartial(id, batchData) {
    const response = await api.patch(`/batches/${id}`, batchData);
    return response.data;
  }

  // Update batch status
  async updateBatchStatus(id, status) {
    const response = await api.patch(`/batches/${id}/status`, { status });
    return response.data;
  }

  // Update batch trainer
  async updateBatchTrainer(id, trainerId) {
    const response = await api.patch(`/batches/${id}/trainer`, { trainerId });
    return response.data;
  }

  // Increment student count
  async incrementStudentCount(id, count = 1) {
    const response = await api.patch(`/batches/${id}/increment-students`, {
      count,
    });
    return response.data;
  }

  // Decrement student count
  async decrementStudentCount(id, count = 1) {
    const response = await api.patch(`/batches/${id}/decrement-students`, {
      count,
    });
    return response.data;
  }

  // Bulk update status
  async bulkUpdateStatus(ids, status) {
    const response = await api.patch("/batches/bulk/status", { ids, status });
    return response.data;
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete batch
  async deleteBatch(id) {
    const response = await api.delete(`/batches/${id}`);
    return response.data;
  }

  // Bulk delete batches
  async bulkDeleteBatches(ids) {
    const response = await api.delete("/batches/bulk", {
      data: { ids },
    });
    return response.data;
  }

  // Soft delete batch
  async softDeleteBatch(id) {
    const response = await api.delete(`/batches/${id}/soft`);
    return response.data;
  }

  // ============================================
  // VALIDATION
  // ============================================

  // Validate batch code
  async validateBatchCode(batchCode) {
    const response = await api.get(`/batches/validate/code/${batchCode}`);
    return response.data;
  }

  // Check if batch is full
  async checkIfBatchIsFull(id) {
    const response = await api.get(`/batches/${id}/is-full`);
    return response.data;
  }

  // Get available seats count
  async getAvailableSeatsCount(id) {
    const response = await api.get(`/batches/${id}/available-seats`);
    return response.data;
  }

  // ============================================
  // EXPORT OPERATIONS
  // ============================================

  // Export as CSV
  async exportCSV(filters = {}) {
    const response = await api.get("/batches/export/csv", {
      params: filters,
      responseType: "blob",
    });
    return response.data;
  }

  // Export as Excel
  async exportExcel(filters = {}) {
    const response = await api.get("/batches/export/excel", {
      params: filters,
      responseType: "blob",
    });
    return response.data;
  }

  // Export as PDF
  async exportPDF(filters = {}) {
    const response = await api.get("/batches/export/pdf", {
      params: filters,
      responseType: "blob",
    });
    return response.data;
  }

  // Assign students to batch
  async assignStudents(id, studentIds) {
    const response = await api.post(`/batches/${id}/assign-students`, { studentIds });
    return response.data;
  }

  // Remove student from batch
  async removeStudent(id, studentId) {
    const response = await api.delete(`/batches/${id}/students/${studentId}`);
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

export default new BatchService();
