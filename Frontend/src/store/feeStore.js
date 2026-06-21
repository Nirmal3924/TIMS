import { create } from "zustand";
import feeService from "@/services/fee.service";

const initialState = {
  // Structures
  structures: [],
  selectedStructure: null,

  // Student Fees
  studentFees: [],
  selectedStudentFee: null,

  // Payments
  payments: [],
  selectedPayment: null,

  // Refunds
  refundRequests: [],

  // Pagination
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  },

  // Filters
  filters: {
    search: "",
    status: "All",
    courseId: "",
    batchId: "",
  },

  // Stats
  stats: {
    totalCollected: 0,
    todayCollection: 0,
    monthlyCollection: 0,
    pendingFees: 0,
    overdueFeesCount: 0,
    refundRequestsCount: 0,
    paymentMethodDistribution: [],
    courseWiseRevenue: [],
  },

  // Modals & UI loading states
  isLoading: false,
  isSubmitting: false,
  error: null,
  submitError: null,

  isStructureModalOpen: false,
  isPaymentModalOpen: false,
  isDiscountModalOpen: false,
  isRefundModalOpen: false,
};

const useFeeStore = create((set, get) => ({
  ...initialState,

  // Filters
  setFilters: (newFilters) => {
    set((state) => ({ filters: { ...state.filters, ...newFilters } }));
  },

  clearFilters: () => {
    set({ filters: initialState.filters });
  },

  // API Actions
  fetchStats: async () => {
    try {
      const response = await feeService.getStats();
      if (response?.success) {
        set({ stats: response.data });
      }
    } catch (err) {
      console.error("Failed to fetch fee statistics:", err);
    }
  },

  fetchStructures: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await feeService.getAllStructures();
      if (response?.success) {
        set({ structures: response.data, isLoading: false });
      }
    } catch (err) {
      set({ error: err.response?.data?.message || "Failed to load fee structures", isLoading: false });
    }
  },

  createStructure: async (data) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await feeService.createStructure(data);
      if (response?.success) {
        set({ isSubmitting: false, isStructureModalOpen: false });
        get().fetchStructures();
        return response.data;
      }
    } catch (err) {
      set({ submitError: err.response?.data?.message || "Failed to create fee structure", isSubmitting: false });
      throw err;
    }
  },

  updateStructure: async (id, data) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await feeService.updateStructure(id, data);
      if (response?.success) {
        set({ isSubmitting: false, isStructureModalOpen: false });
        get().fetchStructures();
        return response.data;
      }
    } catch (err) {
      set({ submitError: err.response?.data?.message || "Failed to update fee structure", isSubmitting: false });
      throw err;
    }
  },

  deleteStructure: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await feeService.deleteStructure(id);
      if (response?.success) {
        get().fetchStructures();
      }
    } catch (err) {
      set({ error: err.response?.data?.message || "Failed to delete fee structure", isLoading: false });
      throw err;
    }
  },

  fetchStudentFees: async (page = 1) => {
    set({ isLoading: true, error: null });
    try {
      const { filters } = get();
      const params = {
        page,
        limit: get().pagination.limit,
        search: filters.search,
        status: filters.status === "All" ? "" : filters.status,
        courseId: filters.courseId,
        batchId: filters.batchId,
      };

      const response = await feeService.getStudentFees(params);
      if (response?.success) {
        set({
          studentFees: response.data || [],
          pagination: {
            page: response.pagination?.page || 1,
            limit: response.pagination?.limit || 10,
            total: response.pagination?.total || 0,
            totalPages: response.pagination?.totalPages || 1,
          },
          isLoading: false,
        });
      }
    } catch (err) {
      set({ error: err.response?.data?.message || "Failed to load student fees", isLoading: false });
    }
  },

  createStudentFee: async (data) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await feeService.createStudentFee(data);
      if (response?.success) {
        set({ isSubmitting: false });
        get().refreshData();
        return response.data;
      }
    } catch (err) {
      set({ submitError: err.response?.data?.message || "Failed to create student fee record", isSubmitting: false });
      throw err;
    }
  },

  applyDiscount: async (id, data) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await feeService.applyDiscount(id, data);
      if (response?.success) {
        set({ isSubmitting: false, isDiscountModalOpen: false });
        get().refreshData();
        return response.data;
      }
    } catch (err) {
      set({ submitError: err.response?.data?.message || "Failed to apply discount/scholarship", isSubmitting: false });
      throw err;
    }
  },

  recordPayment: async (data) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await feeService.recordPayment(data);
      if (response?.success) {
        set({ isSubmitting: false, isPaymentModalOpen: false });
        get().refreshData();
        return response.data;
      }
    } catch (err) {
      set({ submitError: err.response?.data?.message || "Failed to record payment", isSubmitting: false });
      throw err;
    }
  },

  fetchPayments: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await feeService.getPayments();
      if (response?.success) {
        set({ payments: response.data || [], isLoading: false });
      }
    } catch (err) {
      set({ error: err.response?.data?.message || "Failed to load payments history", isLoading: false });
    }
  },

  fetchRefundRequests: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await feeService.getRefundRequests();
      if (response?.success) {
        set({ refundRequests: response.data || [], isLoading: false });
      }
    } catch (err) {
      set({ error: err.response?.data?.message || "Failed to load refund requests", isLoading: false });
    }
  },

  createRefundRequest: async (data) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await feeService.createRefundRequest(data);
      if (response?.success) {
        set({ isSubmitting: false, isRefundModalOpen: false });
        get().fetchRefundRequests();
        return response.data;
      }
    } catch (err) {
      set({ submitError: err.response?.data?.message || "Failed to create refund request", isSubmitting: false });
      throw err;
    }
  },

  approveRefund: async (id) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await feeService.approveRefund(id);
      if (response?.success) {
        set({ isSubmitting: false });
        get().fetchRefundRequests();
        get().refreshData();
        return response.data;
      }
    } catch (err) {
      set({ submitError: err.response?.data?.message || "Failed to approve refund", isSubmitting: false });
      throw err;
    }
  },

  rejectRefund: async (id) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await feeService.rejectRefund(id);
      if (response?.success) {
        set({ isSubmitting: false });
        get().fetchRefundRequests();
        get().refreshData();
        return response.data;
      }
    } catch (err) {
      set({ submitError: err.response?.data?.message || "Failed to reject refund", isSubmitting: false });
      throw err;
    }
  },

  refreshData: () => {
    get().fetchStudentFees(get().pagination.page);
    get().fetchStats();
  },

  clearError: () => set({ error: null, submitError: null }),

  reset: () => set(initialState),
}));

export default useFeeStore;
