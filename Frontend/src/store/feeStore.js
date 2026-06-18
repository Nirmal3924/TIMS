import { create } from "zustand";
import api from "@/services/api";

// ============================================
// HELPERS
// ============================================

const roundAmount = (value) => Number(Number(value || 0).toFixed(2));

const calculateCollectionRate = (paidAmount, totalAmount) => {
  if (!totalAmount || totalAmount <= 0) {
    return 0;
  }

  return roundAmount((paidAmount / totalAmount) * 100);
};

const calculateFeeStatusCounts = (fees = []) =>
  fees.reduce(
    (accumulator, fee) => {
      const status = fee.status || "PENDING";
      if (accumulator[status] !== undefined) {
        accumulator[status] += 1;
      }
      return accumulator;
    },
    {
      PENDING: 0,
      PAID: 0,
      OVERDUE: 0,
      PARTIAL: 0,
    },
  );

const calculateFeeSummary = (fees = []) => {
  const summary = fees.reduce(
    (accumulator, fee) => {
      const amount = roundAmount(fee.amount);
      const paidAmount = roundAmount(fee.paidAmount);
      const remainingAmount = roundAmount(
        fee.remainingAmount ?? amount - paidAmount,
      );

      accumulator.totalAmount += amount;
      accumulator.totalPaidAmount += paidAmount;
      accumulator.totalRemainingAmount += remainingAmount;

      if (fee.status === "PAID") {
        accumulator.paid += 1;
      } else if (fee.status === "PARTIAL") {
        accumulator.partial += 1;
      } else if (fee.status === "OVERDUE") {
        accumulator.overdue += 1;
      } else {
        accumulator.pending += 1;
      }

      return accumulator;
    },
    {
      totalAmount: 0,
      totalPaidAmount: 0,
      totalRemainingAmount: 0,
      paid: 0,
      partial: 0,
      overdue: 0,
      pending: 0,
    },
  );

  return {
    ...summary,
    totalFees: fees.length,
    collectionRate: calculateCollectionRate(
      summary.totalPaidAmount,
      summary.totalAmount,
    ),
    outstandingAmount: roundAmount(summary.totalRemainingAmount),
  };
};

const buildFeeSnapshot = (fees = []) => {
  const stats = calculateFeeSummary(fees);
  const statusCounts = calculateFeeStatusCounts(fees);

  return {
    fees,
    stats: {
      totalFees: stats.totalFees,
      totalAmount: stats.totalAmount,
      totalPaidAmount: stats.totalPaidAmount,
      totalRemainingAmount: stats.totalRemainingAmount,
      collectionRate: stats.collectionRate,
      outstandingAmount: stats.outstandingAmount,
      totalPendingFees: statusCounts.PENDING,
      totalPaidFees: statusCounts.PAID,
      totalOverdueFees: statusCounts.OVERDUE,
      totalPartialFees: statusCounts.PARTIAL,
    },
  };
};

// ============================================
// INITIAL STATE
// ============================================

const initialState = {
  fees: [],
  selectedFee: null,
  viewingFee: null,

  isLoading: false,
  isSubmitting: false,
  isDeleting: false,

  error: null,
  submitError: null,

  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  },

  filters: {
    search: "",
    status: "All",
    studentId: "",
    feeType: "",
    dueFrom: "",
    dueTo: "",
  },

  stats: {
    totalFees: 0,
    totalPendingFees: 0,
    totalPaidFees: 0,
    totalOverdueFees: 0,
    totalPartialFees: 0,
    totalAmount: 0,
    totalPaidAmount: 0,
    totalRemainingAmount: 0,
    collectionRate: 0,
    outstandingAmount: 0,
  },

  paymentDraft: {
    amount: 0,
    paymentMethod: "",
    transactionId: "",
    receiptNumber: "",
    remarks: "",
    paidAt: "",
  },

  selectedFees: [],
  isSelectAll: false,

  isAddModalOpen: false,
  isEditModalOpen: false,
  isViewModalOpen: false,
  isDeleteModalOpen: false,
  isPaymentModalOpen: false,
};

// ============================================
// ZUSTAND STORE
// ============================================

const useFeeStore = create((set, get) => ({
  ...initialState,

  // ============================================
  // DATA HYDRATION
  // ============================================

  setFees: (fees = []) => {
    const snapshot = buildFeeSnapshot(fees);

    set({
      fees,
      stats: snapshot.stats,
      pagination: {
        ...get().pagination,
        total: fees.length,
        totalPages: Math.max(
          1,
          Math.ceil(fees.length / get().pagination.limit),
        ),
      },
    });
  },

  setFeePageData: (payload = {}) => {
    const fees = payload.fees ?? [];
    const statsFromPayload = payload.stats ?? null;
    const snapshot = buildFeeSnapshot(fees);

    set({
      fees,
      stats: statsFromPayload
        ? {
            ...snapshot.stats,
            ...statsFromPayload,
          }
        : snapshot.stats,
      pagination: {
        total: payload.total ?? fees.length,
        page: payload.page ?? get().pagination.page,
        limit: payload.limit ?? get().pagination.limit,
        totalPages:
          payload.totalPages ??
          Math.max(
            1,
            Math.ceil(
              (payload.total ?? fees.length) /
                (payload.limit ?? get().pagination.limit),
            ),
          ),
      },
      isLoading: false,
      error: null,
    });
  },

  setStats: (stats = {}) => {
    set({
      stats: {
        ...get().stats,
        ...stats,
        collectionRate: calculateCollectionRate(
          stats.totalPaidAmount ?? get().stats.totalPaidAmount,
          stats.totalAmount ?? get().stats.totalAmount,
        ),
        outstandingAmount: roundAmount(
          stats.totalRemainingAmount ?? get().stats.totalRemainingAmount,
        ),
      },
    });
  },

  // ============================================
  // FILTERS
  // ============================================

  setFilters: (filters = {}) =>
    set({
      filters: {
        ...get().filters,
        ...filters,
      },
    }),

  updateFilter: (key, value) =>
    set({
      filters: {
        ...get().filters,
        [key]: value,
      },
    }),

  resetFilters: () =>
    set({
      filters: initialState.filters,
      pagination: {
        ...get().pagination,
        page: 1,
      },
    }),

  // ============================================
  // SELECTION
  // ============================================

  setSelectedFee: (fee) => set({ selectedFee: fee }),
  setViewingFee: (fee) => set({ viewingFee: fee }),

  toggleFeeSelection: (feeId) =>
    set((state) => {
      const isSelected = state.selectedFees.includes(feeId);

      return {
        selectedFees: isSelected
          ? state.selectedFees.filter((selectedId) => selectedId !== feeId)
          : [...state.selectedFees, feeId],
        isSelectAll: false,
      };
    }),

  selectAllFees: () =>
    set((state) => ({
      selectedFees: state.fees.map((fee) => fee.id),
      isSelectAll: true,
    })),

  clearSelectedFees: () =>
    set({
      selectedFees: [],
      isSelectAll: false,
    }),

  // ============================================
  // PAYMENT CALCULATIONS
  // ============================================

  setPaymentDraft: (paymentDraft = {}) =>
    set({
      paymentDraft: {
        ...get().paymentDraft,
        ...paymentDraft,
        amount:
          paymentDraft.amount !== undefined
            ? roundAmount(paymentDraft.amount)
            : get().paymentDraft.amount,
      },
    }),

  resetPaymentDraft: () =>
    set({
      paymentDraft: initialState.paymentDraft,
    }),

  calculateRemainingAmount: (amount, paidAmount = 0) =>
    roundAmount(amount - paidAmount),

  calculatePaidAmount: (amount, remainingAmount = 0) =>
    roundAmount(amount - remainingAmount),

  calculatePaymentPreview: (amount, paidAmount = 0) => {
    const totalAmount = roundAmount(amount);
    const currentPaidAmount = roundAmount(paidAmount);
    const remainingAmount = roundAmount(totalAmount - currentPaidAmount);
    const collectionRate = calculateCollectionRate(
      currentPaidAmount,
      totalAmount,
    );

    return {
      totalAmount,
      paidAmount: currentPaidAmount,
      remainingAmount,
      collectionRate,
      status:
        remainingAmount <= 0
          ? "PAID"
          : currentPaidAmount > 0
            ? "PARTIAL"
            : "PENDING",
    };
  },

  // ============================================
  // LIST MUTATIONS
  // ============================================

  addFee: (fee) => {
    const fees = [fee, ...get().fees];
    get().setFees(fees);
  },

  updateFeeInStore: (feeId, updates) => {
    const fees = get().fees.map((fee) =>
      fee.id === feeId
        ? {
            ...fee,
            ...updates,
            amount:
              updates.amount !== undefined
                ? roundAmount(updates.amount)
                : roundAmount(fee.amount),
            paidAmount:
              updates.paidAmount !== undefined
                ? roundAmount(updates.paidAmount)
                : roundAmount(fee.paidAmount),
            remainingAmount:
              updates.remainingAmount !== undefined
                ? roundAmount(updates.remainingAmount)
                : roundAmount(
                    fee.remainingAmount ?? fee.amount - fee.paidAmount,
                  ),
          }
        : fee,
    );

    get().setFees(fees);
  },

  removeFeeFromStore: (feeId) => {
    const fees = get().fees.filter((fee) => fee.id !== feeId);
    get().setFees(fees);
    set({
      selectedFee: get().selectedFee?.id === feeId ? null : get().selectedFee,
    });
  },

  recordPaymentInStore: (feeId, paymentAmount) => {
    const normalizedPayment = roundAmount(paymentAmount);

    const fees = get().fees.map((fee) => {
      if (fee.id !== feeId) {
        return fee;
      }

      const nextPaidAmount = roundAmount(fee.paidAmount + normalizedPayment);
      const nextRemainingAmount = roundAmount(
        (fee.remainingAmount ?? fee.amount - fee.paidAmount) -
          normalizedPayment,
      );

      return {
        ...fee,
        paidAmount: nextPaidAmount,
        remainingAmount: nextRemainingAmount,
        status:
          nextRemainingAmount <= 0
            ? "PAID"
            : nextPaidAmount > 0
              ? "PARTIAL"
              : "PENDING",
      };
    });

    get().setFees(fees);
  },

  applyPaymentToSelection: (paymentAmount) => {
    const selectedFees = get().selectedFees;
    if (!selectedFees.length) {
      return;
    }

    const paymentPerFee = roundAmount(paymentAmount / selectedFees.length);
    const fees = get().fees.map((fee) => {
      if (!selectedFees.includes(fee.id)) {
        return fee;
      }

      const nextPaidAmount = roundAmount(fee.paidAmount + paymentPerFee);
      const nextRemainingAmount = roundAmount(
        (fee.remainingAmount ?? fee.amount - fee.paidAmount) - paymentPerFee,
      );

      return {
        ...fee,
        paidAmount: nextPaidAmount,
        remainingAmount: nextRemainingAmount,
        status:
          nextRemainingAmount <= 0
            ? "PAID"
            : nextPaidAmount > 0
              ? "PARTIAL"
              : "PENDING",
      };
    });

    get().setFees(fees);
  },

  // ============================================
  // DERIVED LOOKUPS
  // ============================================

  getFeeById: (feeId) => get().fees.find((fee) => fee.id === feeId) || null,

  getPendingFees: () =>
    get().fees.filter((fee) =>
      ["PENDING", "PARTIAL", "OVERDUE"].includes(fee.status),
    ),

  getOverdueFees: () => get().fees.filter((fee) => fee.status === "OVERDUE"),

  getCollectedAmount: () =>
    roundAmount(
      get().fees.reduce((total, fee) => total + roundAmount(fee.paidAmount), 0),
    ),

  getOutstandingAmount: () =>
    roundAmount(
      get().fees.reduce(
        (total, fee) =>
          total +
          roundAmount(fee.remainingAmount ?? fee.amount - fee.paidAmount),
        0,
      ),
    ),

  getCollectionRate: () =>
    calculateCollectionRate(
      get().getCollectedAmount(),
      get().stats.totalAmount || get().getTotalAmount(),
    ),

  getTotalAmount: () =>
    roundAmount(
      get().fees.reduce((total, fee) => total + roundAmount(fee.amount), 0),
    ),

  // ============================================
  // MODALS & UI STATE
  // ============================================

  openAddModal: () => set({ isAddModalOpen: true, submitError: null }),
  closeAddModal: () => set({ isAddModalOpen: false, submitError: null }),

  openEditModal: (fee = null) =>
    set({ isEditModalOpen: true, selectedFee: fee, submitError: null }),
  closeEditModal: () =>
    set({ isEditModalOpen: false, selectedFee: null, submitError: null }),

  openViewModal: (fee = null) =>
    set({ isViewModalOpen: true, viewingFee: fee }),
  closeViewModal: () => set({ isViewModalOpen: false, viewingFee: null }),

  openDeleteModal: (fee = null) =>
    set({ isDeleteModalOpen: true, selectedFee: fee, error: null }),
  closeDeleteModal: () => set({ isDeleteModalOpen: false, selectedFee: null }),

  openPaymentModal: (fee = null) =>
    set({ isPaymentModalOpen: true, selectedFee: fee, submitError: null }),
  closePaymentModal: () =>
    set({ isPaymentModalOpen: false, selectedFee: null, submitError: null }),

  // ============================================
  // GENERIC STATE HELPERS
  // ============================================

  setLoading: (isLoading) => set({ isLoading }),
  setSubmitting: (isSubmitting) => set({ isSubmitting }),
  setDeleting: (isDeleting) => set({ isDeleting }),
  setError: (error) => set({ error }),
  setSubmitError: (submitError) => set({ submitError }),
  clearError: () => set({ error: null, submitError: null }),

  // ============================================
  // API INTEGRATIONS
  // ============================================

  fetchFees: async (page = 1) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/fees?page=${page}&limit=${get().pagination.limit}`);
      const data = response.data?.data || {};
      get().setFeePageData({
        fees: data.rows || [],
        total: data.count || 0,
        page,
      });
    } catch (err) {
      set({ error: err.message || "Failed to load fee records", isLoading: false });
    }
  },

  fetchStats: async () => {
    try {
      const response = await api.get("/fees/stats");
      const stats = response.data?.data || {};
      get().setStats(stats);
    } catch (err) {
      console.error("Failed to load fee statistics", err);
    }
  },

  createFee: async (payload) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await api.post("/fees", payload);
      const newFee = response.data?.data;
      get().addFee(newFee);
      set({ isSubmitting: false });
      return newFee;
    } catch (err) {
      set({ submitError: err.message || "Failed to create fee record", isSubmitting: false });
      throw err;
    }
  },

  recordPayment: async (feeId, paymentDraft) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await api.post(`/fees/${feeId}/payment`, paymentDraft);
      const updatedFee = response.data?.data;
      get().updateFeeInStore(feeId, updatedFee);
      set({ isSubmitting: false });
      return updatedFee;
    } catch (err) {
      set({ submitError: err.message || "Failed to record payment", isSubmitting: false });
      throw err;
    }
  },

  updateFee: async (feeId, payload) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await api.put(`/fees/${feeId}`, payload);
      const updatedFee = response.data?.data;
      get().updateFeeInStore(feeId, updatedFee);
      set({ isSubmitting: false });
      return updatedFee;
    } catch (err) {
      set({ submitError: err.message || "Failed to update fee record", isSubmitting: false });
      throw err;
    }
  },

  deleteFee: async (feeId) => {
    set({ isDeleting: true, error: null });
    try {
      await api.delete(`/fees/${feeId}`);
      get().removeFeeFromStore(feeId);
      set({ isDeleting: false });
    } catch (err) {
      set({ error: err.message || "Failed to delete fee record", isDeleting: false });
      throw err;
    }
  },

  reset: () => set(initialState),
}));

export default useFeeStore;
