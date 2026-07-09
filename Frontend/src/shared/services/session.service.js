import api from "@/services/api";

class SessionService {
  // Start a session for a batch today
  async startSession(batchId) {
    const response = await api.post("/sessions", { batchId });
    return response.data;
  }

  // Mark trainer attendance & auto-mark students present
  async markTrainerAttendance(sessionId) {
    const response = await api.post(`/sessions/${sessionId}/attendance`);
    return response.data;
  }

  // Get today's active session for a batch
  async getTodaySession(batchId) {
    const response = await api.get(`/sessions/batch/${batchId}/today`);
    return response.data;
  }

  // Get attendance logs for a specific session
  async getSessionAttendance(sessionId) {
    const response = await api.get(`/sessions/${sessionId}/attendance`);
    return response.data;
  }

  // Manual override for student attendance in a session
  async overrideAttendance(sessionId, attendanceId, status, remarks) {
    const response = await api.patch(`/sessions/${sessionId}/attendance/${attendanceId}`, {
      status,
      remarks
    });
    return response.data;
  }
}

export default new SessionService();
