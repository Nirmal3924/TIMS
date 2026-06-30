import { create } from "zustand";
import batchService from "@/services/batch.service";

// ============================================
// INITIAL STATE
// ============================================

const initialState = {
  // Data
  batches: [],
  selectedBatch: null,
  viewingBatch: null,
  // Loading States
  isLoading: false,
  isSubmitting: false,
  isDeleting: false,
  // Error States
  error: null,
  submitError: null,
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
    showFilters: false,
  },
  // Statistics
  stats: {
    total: 0,
    active: 0,
    completed: 0,
    upcoming: 0,
  },
  // Selection
  selectedBatches: [],
  isSelectAll: false,
  // Modals
  isAddModalOpen: false,
  isEditModalOpen: false,
  isViewModalOpen: false,
  isDeleteModalOpen: false,
};

// ============================================
// ZUSTAND STORE
// ============================================

const useBatchStore = create((set, get) => ({
  ...initialState,

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Fetch overall statistics
  fetchStats: async () => {
    try {
      const result = await batchService.getBatchStats();
      set({ stats: result.data });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  },

  // Fetch course distribution
  fetchCourseStats: async () => {
    try {
      const result = await batchService.getBatchesByCourseStats();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch course stats:", error);
      return [];
    }
  },

  // Fetch enrollment trend
  fetchEnrollmentTrend: async (months = 12) => {
    try {
      const result = await batchService.getEnrollmentTrend(months);
      return result.data;
    } catch (error) {
      console.error("Failed to fetch enrollment trend:", error);
      return {};
    }
  },

  // Fetch average students per batch
  fetchAverageSize: async () => {
    try {
      const result = await batchService.getAverageStudentsPerBatch();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch average size:", error);
      return 0;
    }
  },

  // Fetch capacity utilization
  fetchCapacityUtilization: async () => {
    try {
      const result = await batchService.getCapacityUtilization();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch capacity:", error);
      return 0;
    }
  },

  // ============================================
  // READ OPERATIONS
  // ============================================

  // Fetch all batches with pagination and filters
  fetchBatches: async (page = 1, filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const currentFilters = { ...get().filters, ...filters };
      const result = await batchService.getAllBatches(
        page,
        get().pagination.limit,
        currentFilters.search,
        currentFilters.status,
        currentFilters.courseId,
      );
      set({
        batches: result.data,
        pagination: result.pagination,
        isLoading: false,
        filters: currentFilters,
      });
    } catch (error) {
      set({
        error: error.message || "Failed to fetch batches",
        isLoading: false,
      });
    }
  },

  // Advanced search
  advancedSearch: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const result = await batchService.advancedSearch(filters);
      set({
        batches: result.data,
        isLoading: false,
      });
      return result.data;
    } catch (error) {
      set({
        error: error.message || "Search failed",
        isLoading: false,
      });
      throw error;
    }
  },

  // Fetch single batch by ID
  fetchBatchById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const result = await batchService.getBatchById(id);
      set({
        selectedBatch: result.data,
        isLoading: false,
      });
      return result.data;
    } catch (error) {
      set({
        error: error.message || "Failed to fetch batch",
        isLoading: false,
      });
      throw error;
    }
  },

  // Fetch batch by code
  fetchBatchByCode: async (batchCode) => {
    try {
      const result = await batchService.getBatchByCode(batchCode);
      return result.data;
    } catch (error) {
      throw error;
    }
  },

  // Get active batches
  fetchActiveBatches: async () => {
    try {
      const result = await batchService.getActiveBatches();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch active batches:", error);
      return [];
    }
  },

  // Get upcoming batches
  fetchUpcomingBatches: async (days = 30) => {
    try {
      const result = await batchService.getUpcomingBatches(days);
      return result.data;
    } catch (error) {
      console.error("Failed to fetch upcoming batches:", error);
      return [];
    }
  },

  // Get ongoing batches
  fetchOngoingBatches: async () => {
    try {
      const result = await batchService.getOngoingBatches();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch ongoing batches:", error);
      return [];
    }
  },

  // Get batches with available seats
  fetchBatchesWithAvailableSeats: async () => {
    try {
      const result = await batchService.getBatchesWithAvailableSeats();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch available batches:", error);
      return [];
    }
  },

  // Get batches by course
  fetchBatchesByCourse: async (courseId) => {
    try {
      const result = await batchService.getBatchesByCourse(courseId);
      return result.data;
    } catch (error) {
      console.error("Failed to fetch batches by course:", error);
      return [];
    }
  },

  // Get batches by trainer
  fetchBatchesByTrainer: async (trainerId) => {
    set({ isLoading: true, error: null });
    try {
      const result = await batchService.getBatchesByTrainer(trainerId);
      const batchesData = result.data || result;
      set({
        batches: Array.isArray(batchesData) ? batchesData : [],
        isLoading: false,
      });
      return batchesData;
    } catch (error) {
      console.error("Failed to fetch batches by trainer:", error);
      set({ isLoading: false });
      return [];
    }
  },

  // Get batches by date range
  async getBatchesByDateRange(startDate, endDate) {
    const response = await batchService.getBatchesByDateRange(
      startDate,
      endDate,
    );
    return response;
  },

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new batch
  createBatch: async (batchData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await batchService.createBatch(batchData);
      // Refresh the list and stats
      await Promise.all([
        get().fetchBatches(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({
        isSubmitting: false,
        isAddModalOpen: false,
      });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to create batch",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Bulk create batches
  bulkCreateBatches: async (batchesData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await batchService.bulkCreateBatches(batchesData);
      // Refresh the list and stats
      await Promise.all([
        get().fetchBatches(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to bulk create batches",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update batch (complete)
  updateBatch: async (id, batchData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await batchService.updateBatch(id, batchData);
      // Refresh the list
      await get().fetchBatches(get().pagination.page, get().filters);
      set({
        isSubmitting: false,
        isEditModalOpen: false,
        selectedBatch: null,
      });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to update batch",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Update batch partially
  updateBatchPartial: async (id, batchData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await batchService.updateBatchPartial(id, batchData);
      // Refresh the list
      await get().fetchBatches(get().pagination.page, get().filters);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to update batch",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Update batch status
  updateBatchStatus: async (id, status) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await batchService.updateBatchStatus(id, status);
      // Refresh the list and stats
      await Promise.all([
        get().fetchBatches(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to update status",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Update batch trainer
  updateBatchTrainer: async (id, trainerId) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await batchService.updateBatchTrainer(id, trainerId);
      // Refresh the list
      await get().fetchBatches(get().pagination.page, get().filters);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to update trainer",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Increment student count
  incrementStudentCount: async (id, count = 1) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await batchService.incrementStudentCount(id, count);
      // Refresh the list
      await get().fetchBatches(get().pagination.page, get().filters);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to increment students",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Decrement student count
  decrementStudentCount: async (id, count = 1) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await batchService.decrementStudentCount(id, count);
      // Refresh the list
      await get().fetchBatches(get().pagination.page, get().filters);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to decrement students",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Bulk update status
  bulkUpdateStatus: async (ids, status) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await batchService.bulkUpdateStatus(ids, status);
      // Refresh the list and stats
      await Promise.all([
        get().fetchBatches(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({
        isSubmitting: false,
        selectedBatches: [],
        isSelectAll: false,
      });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to bulk update status",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete batch
  deleteBatch: async (id) => {
    set({ isDeleting: true, error: null });
    try {
      await batchService.deleteBatch(id);
      // Refresh the list and stats
      await Promise.all([
        get().fetchBatches(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({
        isDeleting: false,
        isDeleteModalOpen: false,
        selectedBatch: null,
      });
    } catch (error) {
      set({
        error: error.message || "Failed to delete batch",
        isDeleting: false,
      });
      throw error;
    }
  },

  // Bulk delete batches
  bulkDeleteBatches: async (ids) => {
    set({ isDeleting: true, error: null });
    try {
      await batchService.bulkDeleteBatches(ids);
      // Refresh the list and stats
      await Promise.all([
        get().fetchBatches(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({
        isDeleting: false,
        selectedBatches: [],
        isSelectAll: false,
      });
    } catch (error) {
      set({
        error: error.message || "Failed to bulk delete batches",
        isDeleting: false,
      });
      throw error;
    }
  },

  // Soft delete batch
  softDeleteBatch: async (id) => {
    set({ isDeleting: true, error: null });
    try {
      await batchService.softDeleteBatch(id);
      // Refresh the list and stats
      await Promise.all([
        get().fetchBatches(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({ isDeleting: false });
    } catch (error) {
      set({
        error: error.message || "Failed to soft delete batch",
        isDeleting: false,
      });
      throw error;
    }
  },

  // ============================================
  // VALIDATION
  // ============================================

  // Validate batch code
  validateBatchCode: async (batchCode) => {
    try {
      const result = await batchService.validateBatchCode(batchCode);
      return result.data;
    } catch (error) {
      throw error;
    }
  },

  // Check if batch is full
  checkIfBatchIsFull: async (id) => {
    try {
      const result = await batchService.checkIfBatchIsFull(id);
      return result.data;
    } catch (error) {
      throw error;
    }
  },

  // Get available seats
  getAvailableSeats: async (id) => {
    try {
      const result = await batchService.getAvailableSeatsCount(id);
      return result.data;
    } catch (error) {
      throw error;
    }
  },

  // Get next batch code
  getNextBatchCode: async () => {
    try {
      const result = await batchService.getNextBatchCode();
      return result.data;
    } catch (error) {
      console.error("Failed to get next batch code:", error);
      return null;
    }
  },

  // ============================================
  // EXPORT OPERATIONS
  // ============================================

  // Export as CSV
  exportCSV: async (filters = {}) => {
    try {
      const blob = await batchService.exportCSV(filters);
      batchService.downloadFile(blob, "batches.csv");
    } catch (error) {
      set({ error: error.message || "Export failed" });
      throw error;
    }
  },

  // Export as Excel
  exportExcel: async (filters = {}) => {
    try {
      const blob = await batchService.exportExcel(filters);
      batchService.downloadFile(blob, "batches.xlsx");
    } catch (error) {
      set({ error: error.message || "Export failed" });
      throw error;
    }
  },

  // Export as PDF
  exportPDF: async (filters = {}) => {
    try {
      const blob = await batchService.exportPDF(filters);
      batchService.downloadFile(blob, "batches.pdf");
    } catch (error) {
      set({ error: error.message || "Export failed" });
      throw error;
    }
  },

  // ============================================
  // FILTER & SEARCH METHODS
  // ============================================

  // Update filters
  setFilters: (filters) => {
    set((state) => ({
      filters: { ...state.filters, ...filters },
    }));
  },

  // Reset filters
  resetFilters: () => {
    set({
      filters: initialState.filters,
    });
  },

  // Apply filters and fetch
  applyFilters: async (filters) => {
    set({ filters: { ...get().filters, ...filters } });
    await get().fetchBatches(1, filters);
  },

  // ============================================
  // SELECTION METHODS
  // ============================================

  // Toggle batch selection
  toggleBatchSelection: (id) => {
    set((state) => {
      const isSelected = state.selectedBatches.includes(id);
      const newSelected = isSelected
        ? state.selectedBatches.filter((sid) => sid !== id)
        : [...state.selectedBatches, id];
      return {
        selectedBatches: newSelected,
        isSelectAll: newSelected.length === state.batches.length,
      };
    });
  },

  // Select all batches
  toggleSelectAll: () => {
    set((state) => {
      const isSelectingAll = !state.isSelectAll;
      return {
        selectedBatches: isSelectingAll ? state.batches.map((b) => b.id) : [],
        isSelectAll: isSelectingAll,
      };
    });
  },

  // Clear selection
  clearSelection: () => {
    set({
      selectedBatches: [],
      isSelectAll: false,
    });
  },

  // Select a batch (for viewing/editing)
  selectBatch: (batch) => {
    set({ selectedBatch: batch });
  },

  // Clear selected batch
  clearSelectedBatch: () => {
    set({ selectedBatch: null });
  },

  // Set viewing batch
  setViewingBatch: (batch) => {
    set({ viewingBatch: batch });
  },

  // ============================================
  // MODAL CONTROLS
  // ============================================

  // Add modal
  openAddModal: () => set({ isAddModalOpen: true, submitError: null }),
  closeAddModal: () => set({ isAddModalOpen: false, submitError: null }),

  // Edit modal
  openEditModal: () => set({ isEditModalOpen: true, submitError: null }),
  closeEditModal: () => set({ isEditModalOpen: false, submitError: null }),

  // View modal
  openViewModal: () => set({ isViewModalOpen: true }),
  closeViewModal: () => set({ isViewModalOpen: false, viewingBatch: null }),

  // Delete modal
  openDeleteModal: () => set({ isDeleteModalOpen: true, error: null }),
  closeDeleteModal: () =>
    set({ isDeleteModalOpen: false, selectedBatch: null }),

  // ============================================
  // UTILITY METHODS
  // ============================================

  // Set loading state
  setLoading: (isLoading) => set({ isLoading }),

  // Set submitting state
  setSubmitting: (isSubmitting) => set({ isSubmitting }),

  // Set error state
  setError: (error) => set({ error }),

  // Clear error
  clearError: () => set({ error: null, submitError: null }),

  assignStudents: async (id, studentIds) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await batchService.assignStudents(id, studentIds);
      await get().fetchBatchById(id);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({ submitError: error.message || "Failed to assign students", isSubmitting: false });
      throw error;
    }
  },

  removeStudent: async (id, studentId) => {
    set({ isSubmitting: true, error: null });
    try {
      const result = await batchService.removeStudent(id, studentId);
      await get().fetchBatchById(id);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({ error: error.message || "Failed to remove student", isSubmitting: false });
      throw error;
    }
  },

  // Reset entire store
  reset: () => set(initialState),

  // Refresh all data
  refreshData: async () => {
    await Promise.all([
      get().fetchBatches(get().pagination.page, get().filters),
      get().fetchStats(),
    ]);
  },

  // Go to next page
  nextPage: async () => {
    const { pagination } = get();
    if (pagination.page < pagination.totalPages) {
      await get().fetchBatches(pagination.page + 1, get().filters);
    }
  },

  // Go to previous page
  prevPage: async () => {
    const { pagination } = get();
    if (pagination.page > 1) {
      await get().fetchBatches(pagination.page - 1, get().filters);
    }
  },

  // Go to specific page
  goToPage: async (page) => {
    await get().fetchBatches(page, get().filters);
  },
}));

export default useBatchStore;
