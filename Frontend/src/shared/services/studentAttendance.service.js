import api from "@/services/api";

class StudentAttendanceService {
  // Get student's personal attendance
  async getMyAttendance(studentId, year, month) {
    const params = {};
    if (year) params.year = String(year);
    if (month) params.month = String(month);
    
    const response = await api.get(`/students/my-attendance/${studentId}`, { params });
    return response.data?.data?.attendance || [];
  }

  // Get student's personal attendance stats
  async getMyAttendanceStats(studentId, year, month) {
    const params = {};
    if (year) params.year = String(year);
    if (month) params.month = String(month);
    
    const response = await api.get(`/students/my-attendance/${studentId}/stats`, { params });
    return response.data?.data || null;
  }
}

export default new StudentAttendanceService();
