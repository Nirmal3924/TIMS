import { create } from "zustand";
import documentService from "@/services/document.service";

const useDocumentStore = create((set, get) => ({
  // ============================================
  // DATA STATE
  // ============================================
  documents: [],
  selectedDocument: null,
  history: [],
  stats: {
    total: 0,
    verified: 0,
    pending: 0,
    rejected: 0,
    underReview: 0,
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
    documentType: "All",
    userType: "All",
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
        documentType: "All",
        userType: "All",
        showFilters: false,
      },
    });
  },

  // ============================================
  // API ACTIONS
  // ============================================
  fetchDocuments: async (page = 1) => {
    set({ isLoading: true, error: null });
    try {
      const { filters } = get();
      const params = {
        page,
        limit: get().pagination.limit,
        search: filters.search,
        status: filters.status === "All" ? "" : filters.status,
        documentType: filters.documentType === "All" ? "" : filters.documentType,
        userType: filters.userType === "All" ? "" : filters.userType,
      };

      const response = await documentService.getAllDocuments(params);
      if (response?.success) {
        set({
          documents: response.data || [],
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
        error: error.response?.data?.message || "Failed to fetch documents",
        isLoading: false,
      });
    }
  },

  fetchStats: async () => {
    try {
      const response = await documentService.getStats();
      if (response?.success) {
        set({ stats: response.data });
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  },

  fetchHistory: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await documentService.getDocumentHistory(id);
      if (response?.success) {
        set({
          history: response.data || [],
          isLoading: false,
        });
      }
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to fetch document history",
        isLoading: false,
      });
    }
  },

  uploadDocument: async (formData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await documentService.uploadDocument(formData);
      if (response?.success) {
        set({ isSubmitting: false });
        get().refreshData();
        return response;
      }
    } catch (error) {
      set({
        submitError: error.response?.data?.message || "Failed to upload document",
        isSubmitting: false,
      });
      throw error;
    }
  },

  reuploadDocument: async (id, formData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await documentService.reuploadDocument(id, formData);
      if (response?.success) {
        set({ isSubmitting: false });
        get().refreshData();
        return response;
      }
    } catch (error) {
      set({
        submitError: error.response?.data?.message || "Failed to re-upload document",
        isSubmitting: false,
      });
      throw error;
    }
  },

  verifyDocument: async (id, remarks) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await documentService.verifyDocument(id, remarks);
      if (response?.success) {
        set({ isSubmitting: false });
        get().refreshData();
        return response;
      }
    } catch (error) {
      set({
        submitError: error.response?.data?.message || "Failed to verify document",
        isSubmitting: false,
      });
      throw error;
    }
  },

  rejectDocument: async (id, remarks) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await documentService.rejectDocument(id, remarks);
      if (response?.success) {
        set({ isSubmitting: false });
        get().refreshData();
        return response;
      }
    } catch (error) {
      set({
        submitError: error.response?.data?.message || "Failed to reject document",
        isSubmitting: false,
      });
      throw error;
    }
  },

  requestReupload: async (id, remarks) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await documentService.requestReupload(id, remarks);
      if (response?.success) {
        set({ isSubmitting: false });
        get().refreshData();
        return response;
      }
    } catch (error) {
      set({
        submitError: error.response?.data?.message || "Failed to request document re-upload",
        isSubmitting: false,
      });
      throw error;
    }
  },

  refreshData: () => {
    get().fetchDocuments(get().pagination.page);
    get().fetchStats();
  },
}));

export default useDocumentStore;
