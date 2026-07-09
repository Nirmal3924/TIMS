import api from "@/services/api";

class FeeService {
  // Stats & Dashboard
  async getStats() {
    const response = await api.get("/fees/stats");
    return response.data;
  }

  // Structures
  async getAllStructures() {
    const response = await api.get("/fees/structures");
    return response.data;
  }

  async createStructure(data) {
    const response = await api.post("/fees/structures", data);
    return response.data;
  }

  async updateStructure(id, data) {
    const response = await api.put(`/fees/structures/${id}`, data);
    return response.data;
  }

  async deleteStructure(id) {
    const response = await api.delete(`/fees/structures/${id}`);
    return response.data;
  }

  // Student Fees
  async getStudentFees(params = {}) {
    const response = await api.get("/fees", { params });
    return response.data;
  }

  async createStudentFee(data) {
    const response = await api.post("/fees", data);
    return response.data;
  }

  async applyDiscount(id, data) {
    const response = await api.patch(`/fees/${id}/discount`, data);
    return response.data;
  }

  // Payments
  async recordPayment(data) {
    const response = await api.post("/fees/payments", data);
    return response.data;
  }

  async getPayments(params = {}) {
    const response = await api.get("/fees/payments", { params });
    return response.data;
  }

  async getPaymentsByStudentId(studentId) {
    const response = await api.get(`/fees/payments/student/${studentId}`);
    return response.data;
  }

  // Refunds
  async getRefundRequests() {
    const response = await api.get("/fees/refunds");
    return response.data;
  }

  async createRefundRequest(data) {
    const response = await api.post("/fees/refunds", data);
    return response.data;
  }

  async approveRefund(id) {
    const response = await api.patch(`/fees/refunds/${id}/approve`);
    return response.data;
  }

  async rejectRefund(id) {
    const response = await api.patch(`/fees/refunds/${id}/reject`);
    return response.data;
  }

  // File Downloads
  async downloadReceipt(id) {
    const response = await api.get(`/fees/payments/${id}/download-receipt`, {
      responseType: "blob",
    });
    return response.data;
  }

  async downloadReport(type = "all") {
    const response = await api.get(`/fees/reports/download`, {
      params: { type },
      responseType: "blob",
    });
    return response.data;
  }

  // Helper utility for file saving
  downloadBlob(blob, filename) {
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

export default new FeeService();
