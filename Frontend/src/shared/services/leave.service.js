import api from "@/services/api";

class LeaveService {
  // Apply for a leave
  async applyLeave(formData) {
    const response = await api.post("/leaves", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  }

  // Review a leave request (ADMIN and HR only)
  async reviewLeave(id, reviewData) {
    const response = await api.patch(`/leaves/${id}/review`, reviewData);
    return response.data;
  }

  // Get a single leave request by ID
  async getLeaveRequestById(id) {
    const response = await api.get(`/leaves/${id}`);
    return response.data;
  }

  // Get leave requests with filters
  async getLeaveRequests(filters = {}) {
    const response = await api.get("/leaves", {
      params: filters,
    });
    return response.data;
  }

  // Get leave stats
  async getStats() {
    const response = await api.get("/leaves/stats");
    return response.data;
  }

  // Download attachment
  async downloadAttachment(id) {
    const response = await api.get(`/leaves/${id}/download`, {
      responseType: "blob",
    });
    return response.data;
  }

  // Download file helper for saving to disk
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

export default new LeaveService();
