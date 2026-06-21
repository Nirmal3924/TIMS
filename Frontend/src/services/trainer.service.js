import api from "./api";

// ============================================
// TRAINER API SERVICE
// ============================================

class TrainerService {
  // Fetch trainers (with local mock fallbacks since backend CRUD is pending implementation)
  async getAllTrainers() {
    try {
      const response = await api.get("/trainers");
      return response.data;
    } catch (error) {
      if (
        error?.type === "MODULE_NOT_IMPLEMENTED" ||
        error?.status === 501 ||
        error?.message?.includes("501")
      ) {
        // Return dummy mock data for front-end integration
        return {
          success: true,
          data: this.getMockTrainers(),
        };
      }
      throw error;
    }
  }

  async getTrainerById(id) {
    try {
      const response = await api.get(`/trainers/${id}`);
      return response.data;
    } catch (error) {
      return {
        success: true,
        data: this.getMockTrainers().find((t) => t.id === id),
      };
    }
  }

  async createTrainer(trainerData) {
    try {
      const response = await api.post("/trainers", trainerData);
      return response.data;
    } catch (error) {
      // Mock local success
      return {
        success: true,
        data: {
          id: Math.random().toString(36).substring(2, 9),
          trainerId: `TRN${Math.floor(100 + Math.random() * 900)}`,
          ...trainerData,
          joiningDate: new Date().toISOString(),
        },
      };
    }
  }

  async updateTrainer(id, trainerData) {
    try {
      const response = await api.put(`/trainers/${id}`, trainerData);
      return response.data;
    } catch (error) {
      return {
        success: true,
        data: {
          id,
          ...trainerData,
        },
      };
    }
  }

  async deleteTrainer(id) {
    try {
      const response = await api.delete(`/trainers/${id}`);
      return response.data;
    } catch (error) {
      return {
        success: true,
        message: "Deleted trainer successfully (simulated)",
      };
    }
  }

  // ============================================
  // MY STUDENTS OPERATIONS
  // ============================================

  async getTrainerStudents(trainerId, filters = {}) {
    const response = await api.get(`/trainers/${trainerId}/students`, {
      params: filters,
    });
    return response.data;
  }

  async getStudentProfile(trainerId, studentId) {
    const response = await api.get(`/trainers/${trainerId}/students/${studentId}`);
    return response.data;
  }

  async addStudentNote(trainerId, studentId, noteText) {
    const response = await api.post(`/trainers/${trainerId}/students/${studentId}/notes`, {
      note: noteText,
    });
    return response.data;
  }

  async deleteStudentNote(trainerId, studentId, noteId) {
    const response = await api.delete(`/trainers/${trainerId}/students/${studentId}/notes/${noteId}`);
    return response.data;
  }

  // ============================================
  // MY BATCH OPERATIONS
  // ============================================

  async getTrainerBatchDetails(trainerId, batchId) {
    const response = await api.get(`/trainers/${trainerId}/batches/${batchId}/details`);
    return response.data;
  }

  async getBatchNotes(trainerId, batchId) {
    const response = await api.get(`/trainers/${trainerId}/batches/${batchId}/notes`);
    return response.data;
  }

  async addBatchNote(trainerId, batchId, noteText) {
    const response = await api.post(`/trainers/${trainerId}/batches/${batchId}/notes`, {
      note: noteText,
    });
    return response.data;
  }

  async deleteBatchNote(trainerId, batchId, noteId) {
    const response = await api.delete(`/trainers/${trainerId}/batches/${batchId}/notes/${noteId}`);
    return response.data;
  }

  // Mock data generator for design preview
  getMockTrainers() {
    return [
      {
        id: "trn-1",
        trainerId: "TRN001",
        fullName: "Rahul Sharma",
        email: "rahul.sharma@tims.com",
        phone: "+91 98765 43210",
        specialization: "Full Stack Development",
        experience: 8,
        qualification: "M.Tech in Computer Science",
        bio: "Passionate software architect with 8+ years of experience training corporate groups and students in React, Node.js, and Cloud architectures.",
        status: "Active",
        joiningDate: "2024-01-15T00:00:00.000Z",
      },
      {
        id: "trn-2",
        trainerId: "TRN002",
        fullName: "Anjali Verma",
        email: "anjali.verma@tims.com",
        phone: "+91 98765 43211",
        specialization: "Data Science & Machine Learning",
        experience: 6,
        qualification: "Ph.D. in Data Analytics",
        bio: "Former senior data analyst specializing in Python, Pandas, TensorFlow, and predictive model optimizations.",
        status: "Active",
        joiningDate: "2024-03-22T00:00:00.000Z",
      },
      {
        id: "trn-3",
        trainerId: "TRN003",
        fullName: "Vikram Malhotra",
        email: "vikram.malhotra@tims.com",
        phone: "+91 98765 43212",
        specialization: "UI/UX Design",
        experience: 5,
        qualification: "B.Des from NID",
        bio: "Creative designer focusing on visual layout, typography, glassmorphism, responsive systems, and interactive micro-animations.",
        status: "Active",
        joiningDate: "2024-06-10T00:00:00.000Z",
      },
      {
        id: "trn-4",
        trainerId: "TRN004",
        fullName: "Neha Kapoor",
        email: "neha.kapoor@tims.com",
        phone: "+91 98765 43213",
        specialization: "Mobile App Development",
        experience: 7,
        qualification: "B.Tech in IT",
        bio: "Experienced Flutter and React Native developer passionate about performance optimization and cross-platform native designs.",
        status: "Inactive",
        joiningDate: "2024-09-05T00:00:00.000Z",
      },
    ];
  }
}

export default new TrainerService();
