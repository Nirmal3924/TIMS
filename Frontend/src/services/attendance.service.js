import api from "./api";

class AttendanceService {
  // ============================================
  // BULK OPERATIONS
  // ============================================

  // Bulk mark attendance (upsert)
  async bulkMarkAttendance(attendanceRecords) {
    const response = await api.post("/attendance/bulk/mark", {
      attendanceRecords,
    });
    return response.data;
  }

  // Bulk create attendance
  async bulkCreateAttendance(attendanceRecords) {
    const response = await api.post("/attendance/bulk/create", {
      attendanceRecords,
    });
    return response.data;
  }

  // Bulk update status
  async bulkUpdateStatus(ids, status, markedBy) {
    const response = await api.patch("/attendance/bulk/status", {
      ids,
      status,
      markedBy,
    });
    return response.data;
  }

  // Bulk delete attendance
  async bulkDeleteAttendance(ids) {
    const response = await api.delete("/attendance/bulk", {
      data: { ids },
    });
    return response.data;
  }

  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get all attendance with filters
  async getAllAttendance(filters = {}) {
    const response = await api.get("/attendance", {
      params: filters,
    });
    return response.data;
  }

  // Get attendance by batch and date
  async getAttendanceByDateAndBatch(batchId, date) {
    const response = await api.get(`/attendance/batch/${batchId}/date/${date}`);
    return response.data;
  }

  // Get today's attendance for batch
  async getTodayAttendance(batchId) {
    const response = await api.get(`/attendance/batch/${batchId}/today`);
    return response.data;
  }

  // Get attendance by student
  async getAttendanceByStudent(studentId, startDate, endDate) {
    const response = await api.get(`/attendance/student/${studentId}`, {
      params: { startDate, endDate },
    });
    return response.data;
  }

  // Get attendance by batch with date range
  async getAttendanceByBatch(batchId, startDate, endDate) {
    const response = await api.get(`/attendance/batch/${batchId}`, {
      params: { startDate, endDate },
    });
    return response.data;
  }

  // Get attendance by ID
  async getAttendanceById(id) {
    const response = await api.get(`/attendance/${id}`);
    return response.data;
  }

  // Check if attendance exists
  async checkAttendanceExists(studentId, date) {
    const response = await api.get(
      `/attendance/check/${studentId}/date/${date}`,
    );
    return response.data;
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create single attendance record
  async createAttendance(attendanceData) {
    const response = await api.post("/attendance", attendanceData);
    return response.data;
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update attendance (complete)
  async updateAttendance(id, attendanceData) {
    const response = await api.put(`/attendance/${id}`, attendanceData);
    return response.data;
  }

  // Update attendance partially
  async updateAttendancePartial(id, attendanceData) {
    const response = await api.patch(`/attendance/${id}`, attendanceData);
    return response.data;
  }

  // Update check-out time
  async updateCheckOutTime(id, checkOutTime, markedBy) {
    const response = await api.patch(`/attendance/${id}/checkout`, {
      checkOutTime,
      markedBy,
    });
    return response.data;
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete attendance
  async deleteAttendance(id) {
    const response = await api.delete(`/attendance/${id}`);
    return response.data;
  }

  // Delete attendance by date and batch
  async deleteAttendanceByDateAndBatch(batchId, date) {
    const response = await api.delete(
      `/attendance/batch/${batchId}/date/${date}`,
    );
    return response.data;
  }

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get student attendance stats
  async getStudentAttendanceStats(studentId, startDate, endDate) {
    const response = await api.get(`/attendance/stats/student/${studentId}`, {
      params: { startDate, endDate },
    });
    return response.data;
  }

  // Get batch attendance stats
  async getBatchAttendanceStats(batchId, startDate, endDate) {
    const response = await api.get(`/attendance/stats/batch/${batchId}`, {
      params: { startDate, endDate },
    });
    return response.data;
  }

  // Get daily attendance summary
  async getDailyAttendanceSummary(batchId, startDate, endDate) {
    const response = await api.get(`/attendance/stats/batch/${batchId}/daily`, {
      params: { startDate, endDate },
    });
    return response.data;
  }

  // Get attendance trend
  async getAttendanceTrend(batchId, days = 30) {
    const response = await api.get(`/attendance/stats/batch/${batchId}/trend`, {
      params: { days },
    });
    return response.data;
  }

  // Get students with low attendance
  async getStudentsWithLowAttendance(
    batchId,
    threshold = 75,
    startDate,
    endDate,
  ) {
    const response = await api.get(
      `/attendance/stats/batch/${batchId}/low-attendance`,
      {
        params: { threshold, startDate, endDate },
      },
    );
    return response.data;
  }

  // Get attendance leaderboard
  async getAttendanceLeaderboard(batchId, limit = 10, startDate, endDate) {
    const response = await api.get(
      `/attendance/stats/batch/${batchId}/leaderboard`,
      {
        params: { limit, startDate, endDate },
      },
    );
    return response.data;
  }

  // ============================================
  // EXPORT OPERATIONS
  // ============================================

  // Export as CSV
  async exportCSV(filters = {}) {
    const response = await api.get("/attendance/export/csv", {
      params: filters,
      responseType: "blob",
    });
    return response.data;
  }

  // Export as Excel
  async exportExcel(filters = {}) {
    const response = await api.get("/attendance/export/excel", {
      params: filters,
      responseType: "blob",
    });
    return response.data;
  }

  // Export as PDF
  async exportPDF(filters = {}) {
    const response = await api.get("/attendance/export/pdf", {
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

  // ============================================
  // SESSION OPERATIONS
  // ============================================

  async startSession(batchId, date) {
    const response = await api.post("/attendance/session/start", { batchId, date });
    return response.data;
  }

  async endSession(batchId, date) {
    const response = await api.post("/attendance/session/end", { batchId, date });
    return response.data;
  }

  async getSessionStatus(batchId, date) {
    const response = await api.get(`/attendance/session/${batchId}/date/${date}`);
    return response.data;
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  // Format date for API
  formatDateForAPI(date) {
    if (!date) return null;
    const d = new Date(date);
    return d.toISOString().split("T")[0]; // YYYY-MM-DD
  }

  // Format time for API
  formatTimeForAPI(dateTime) {
    if (!dateTime) return null;
    return new Date(dateTime).toISOString();
  }

  // Calculate attendance percentage
  calculateAttendancePercentage(stats) {
    if (!stats || stats.total === 0) return 0;
    return Math.round(((stats.present + stats.late) / stats.total) * 100);
  }

  // Get status color
  getStatusColor(status) {
    const colors = {
      PRESENT: "green",
      ABSENT: "red",
      LATE: "yellow",
      EXCUSED: "blue",
    };
    return colors[status] || "gray";
  }

  // Get status label
  getStatusLabel(status) {
    const labels = {
      PRESENT: "Present",
      ABSENT: "Absent",
      LATE: "Late",
      EXCUSED: "Excused",
    };
    return labels[status] || status;
  }
}

export default new AttendanceService();
