import api from "@/services/api";

class DocumentService {
  // Upload a new document
  async uploadDocument(formData) {
    const response = await api.post("/documents/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  }

  // Re-upload/resubmit a rejected document
  async reuploadDocument(id, formData) {
    const response = await api.post(`/documents/reupload/${id}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  }

  // Verify document
  async verifyDocument(id, remarks) {
    const response = await api.patch(`/documents/${id}/verify`, { remarks });
    return response.data;
  }

  // Reject document
  async rejectDocument(id, remarks) {
    const response = await api.patch(`/documents/${id}/reject`, { remarks });
    return response.data;
  }

  // Request document re-upload
  async requestReupload(id, remarks) {
    const response = await api.patch(`/documents/${id}/request-reupload`, { remarks });
    return response.data;
  }

  // Get a single document by ID
  async getDocumentById(id) {
    const response = await api.get(`/documents/${id}`);
    return response.data;
  }

  // Get all documents with filters
  async getAllDocuments(filters = {}) {
    const response = await api.get("/documents", {
      params: filters,
    });
    return response.data;
  }

  // Get verification history for a document
  async getDocumentHistory(id) {
    const response = await api.get(`/documents/${id}/history`);
    return response.data;
  }

  // Get overall stats
  async getStats() {
    const response = await api.get("/documents/stats");
    return response.data;
  }

  // Download document
  async downloadDocument(id) {
    const response = await api.get(`/documents/${id}/download`, {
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

export default new DocumentService();
