import api from "@/services/api";

class CommunicationService {
  async sendMessage(data) {
    const response = await api.post("/communication/send", data);
    return response.data;
  }

  async getAnnouncements(batchId = "") {
    const response = await api.get(`/communication/announcements?batchId=${batchId}`);
    return response.data;
  }

  async sendBroadcast(data) {
    const response = await api.post("/communication/broadcast", data);
    return response.data;
  }

  async getConversations() {
    const response = await api.get("/communication/conversations");
    return response.data;
  }

  async getChatHistory(otherUserId) {
    const response = await api.get(`/communication/chat/${otherUserId}`);
    return response.data;
  }

  async searchUsers(query) {
    const response = await api.get(`/communication/search-users?q=${query}`);
    return response.data;
  }

  async getNotifications() {
    const response = await api.get("/communication/notifications");
    return response.data;
  }

  async markNotificationRead(id) {
    const response = await api.patch(`/communication/notifications/read/${id}`);
    return response.data;
  }

  async deleteNotification(id) {
    const response = await api.delete(`/communication/notifications/${id}`);
    return response.data;
  }

  async getStats() {
    const response = await api.get("/communication/stats");
    return response.data;
  }
}

export default new CommunicationService();
