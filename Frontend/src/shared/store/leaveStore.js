import { create } from "zustand";
import leaveService from "@/services/leave.service";

const useLeaveStore = create((set, get) => ({
  // ============================================
  // DATA STATE
  // ============================================
  leaves: [],
  selectedLeave: null,
  stats: {
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
  },

  // ============================================
  // LOADING & ERROR STATES
  // ============================================
  isLoading: false,
  isSubmitting: false,
  error: null,
  submitError: null,

  // ============================================
  // PAGINATION & FILTERS
  // ============================================
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },
  filters: {
    search: "",
    status: "All",
    leaveType: "All",
    role: "All",
    batchId: "",
    startDate: "",
    endDate: "",
    showFilters: false,
  },

  // ============================================
  // MUTATION ACTIONS
  // ============================================
  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
  },

  clearFilters: () => {
    set({
      filters: {
        search: "",
        status: "All",
        leaveType: "All",
        role: "All",
        batchId: "",
        startDate: "",
        endDate: "",
        showFilters: false,
      },
    });
  },

  // ============================================
  // API ACTIONS
  // ============================================
  fetchLeaves: async (page = 1) => {
    set({ isLoading: true, error: null });
    try {
      const { filters } = get();
      const params = {
        page,
        limit: get().pagination.limit,
        search: filters.search,
        status: filters.status === "All" ? "" : filters.status,
        leaveType: filters.leaveType === "All" ? "" : filters.leaveType,
        role: filters.role === "All" ? "" : filters.role,
        batchId: filters.batchId,
        startDate: filters.startDate,
        endDate: filters.endDate,
      };

      const response = await leaveService.getLeaveRequests(params);
      if (response?.success) {
        set({
          leaves: response.data || [],
          pagination: {
            page: response.pagination?.page || 1,
            limit: response.pagination?.limit || 10,
            total: response.pagination?.total || 0,
            totalPages: response.pagination?.totalPages || 0,
          },
          isLoading: false,
        });
      }
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to fetch leave requests",
        isLoading: false,
      });
    }
  },

  fetchStats: async () => {
    try {
      const response = await leaveService.getStats();
      if (response?.success) {
        set({ stats: response.data });
      }
    } catch (error) {
      console.error("Failed to fetch leave stats:", error);
    }
  },

  fetchLeaveById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await leaveService.getLeaveRequestById(id);
      if (response?.success) {
        set({
          selectedLeave: response.data || null,
          isLoading: false,
        });
      }
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to fetch leave details",
        isLoading: false,
      });
    }
  },

  applyLeave: async (formData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await leaveService.applyLeave(formData);
      if (response?.success) {
        set({ isSubmitting: false });
        get().refreshData();
        return response;
      }
    } catch (error) {
      set({
        submitError: error.response?.data?.message || "Failed to submit leave request",
        isSubmitting: false,
      });
      throw error;
    }
  },

  reviewLeave: async (id, reviewData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await leaveService.reviewLeave(id, reviewData);
      if (response?.success) {
        set({ isSubmitting: false });
        get().refreshData();
        return response;
      }
    } catch (error) {
      set({
        submitError: error.response?.data?.message || "Failed to review leave request",
        isSubmitting: false,
      });
      throw error;
    }
  },

  downloadAttachment: async (id, filename) => {
    try {
      const blob = await leaveService.downloadAttachment(id);
      leaveService.downloadFile(blob, filename || `leave_attachment_${id}`);
    } catch (error) {
      console.error("Failed to download attachment:", error);
      throw error;
    }
  },

  refreshData: () => {
    get().fetchLeaves(get().pagination.page);
    get().fetchStats();
  },
}));

export default useLeaveStore;
