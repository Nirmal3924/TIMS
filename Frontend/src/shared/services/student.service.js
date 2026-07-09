import api from "@/services/api";

// ============================================
// STUDENT API SERVICE
// ============================================

class StudentService {
  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get overall student statistics
  async getStudentStats() {
    try {
      const response = await api.get("/students/stats");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get students by course statistics
  async getStudentsByCourseStats() {
    try {
      const response = await api.get("/students/stats/courses");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get students by batch statistics
  async getStudentsByBatchStats() {
    try {
      const response = await api.get("/students/stats/batches");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get students by college statistics
  async getStudentsByCollegeStats() {
    try {
      const response = await api.get("/students/stats/colleges");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get enrollment trend (monthly)
  async getEnrollmentTrend(months = 12) {
    try {
      const response = await api.get("/students/stats/enrollment-trend", {
        params: { months },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get all students with pagination, search, and filters
  async getAllStudents(
    page = 1,
    limit = 10,
    search = "",
    status = "",
    course = "",
    batch = "",
  ) {
    try {
      const response = await api.get("/students", {
        params: { page, limit, search, status, course, batch },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Advanced search with multiple criteria
  async advancedSearch(filters) {
    try {
      const response = await api.get("/students/search", {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get student by ID (detailed with relations)
  async getStudentById(id) {
    try {
      const response = await api.get(`/students/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get student by email
  async getStudentByEmail(email) {
    try {
      const response = await api.get(`/students/email/${email}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get student by student ID
  async getStudentByStudentId(studentId) {
    try {
      const response = await api.get(`/students/student-id/${studentId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get students by batch
  async getStudentsByBatch(batch) {
    try {
      const response = await api.get(`/students/batch/${batch}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get students by course
  async getStudentsByCourse(course) {
    try {
      const response = await api.get(`/students/course/${course}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get students by college
  async getStudentsByCollege(college) {
    try {
      const response = await api.get(`/students/college/${college}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get active students only
  async getActiveStudents() {
    try {
      const response = await api.get("/students/active");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get students with pending fees
  async getStudentsWithPendingFees() {
    try {
      const response = await api.get("/students/pending-fees");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get students by date range
  async getStudentsByDateRange(startDate, endDate) {
    try {
      const response = await api.get("/students/date-range", {
        params: { startDate, endDate },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get next student ID
  async getNextStudentId() {
    try {
      const response = await api.get("/students/next-id");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new student
  async createStudent(studentData) {
    try {
      const response = await api.post("/students", studentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Bulk create students
  async bulkCreateStudents(studentsData) {
    try {
      const response = await api.post("/students/bulk", {
        students: studentsData,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Import students from file (CSV/Excel)
  async importStudents(formData) {
    try {
      const response = await api.post("/students/import", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update student (complete update)
  async updateStudent(id, studentData) {
    try {
      const response = await api.put(`/students/${id}`, studentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update student partially
  async updateStudentPartial(id, studentData) {
    try {
      const response = await api.patch(`/students/${id}`, studentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update student status
  async updateStudentStatus(id, status) {
    try {
      const response = await api.patch(`/students/${id}/status`, { status });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update student batch
  async updateStudentBatch(id, batch) {
    try {
      const response = await api.patch(`/students/${id}/batch`, { batch });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update student course
  async updateStudentCourse(id, course) {
    try {
      const response = await api.patch(`/students/${id}/course`, { course });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Bulk update student status
  async bulkUpdateStatus(ids, status) {
    try {
      const response = await api.patch("/students/bulk/status", {
        ids,
        status,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete student (hard delete)
  async deleteStudent(id) {
    try {
      const response = await api.delete(`/students/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Bulk delete students
  async bulkDeleteStudents(ids) {
    try {
      const response = await api.delete("/students/bulk", {
        data: { ids },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Soft delete student (set Inactive)
  async softDeleteStudent(id) {
    try {
      const response = await api.delete(`/students/${id}/soft`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // ============================================
  // VALIDATION
  // ============================================

  // Validate if email exists
  async validateEmail(email) {
    try {
      const response = await api.get(`/students/validate/email/${email}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Validate if student ID exists
  async validateStudentId(studentId) {
    try {
      const response = await api.get(
        `/students/validate/student-id/${studentId}`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // ============================================
  // EXPORT OPERATIONS
  // ============================================

  // Export students as CSV
  async exportCSV(filters = {}) {
    try {
      const response = await api.get("/students/export/csv", {
        params: filters,
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Export students as Excel
  async exportExcel(filters = {}) {
    try {
      const response = await api.get("/students/export/excel", {
        params: filters,
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Export students as PDF
  async exportPDF(filters = {}) {
    try {
      const response = await api.get("/students/export/pdf", {
        params: filters,
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Download exported file
  downloadFile(blob, filename) {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  // Get logged in student's certificates
  async getCertificates() {
    try {
      const response = await api.get("/students/certificates");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Download certificate PDF by course ID
  async downloadCertificate(courseId) {
    try {
      const response = await api.get(`/students/certificates/download/${courseId}`, {
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get logged in student's enrollments with batch schedule details
  async getMyEnrollments() {
    try {
      const response = await api.get("/students/my-enrollments");
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
export default new StudentService();
