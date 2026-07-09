import { create } from "zustand";
import studentService from "@/services/student.service";

// ============================================
// INITIAL STATE
// ============================================

const initialState = {
  // Data
  students: [],
  selectedStudent: null,
  viewingStudent: null,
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
    course: "",
    batch: "",
  },
  // Statistics
  stats: {
    total: 0,
    active: 0,
    inactive: 0,
    completed: 0,
  },
  // Selection
  selectedStudents: [],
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

const useStudentStore = create((set, get) => ({
  ...initialState,

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Fetch overall statistics
  fetchStats: async () => {
    try {
      const result = await studentService.getStudentStats();
      set({ stats: result.data || initialState.stats });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  },

  // Fetch course distribution
  fetchCourseStats: async () => {
    try {
      const result = await studentService.getStudentsByCourseStats();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch course stats:", error);
      return [];
    }
  },

  // Fetch batch distribution
  fetchBatchStats: async () => {
    try {
      const result = await studentService.getStudentsByBatchStats();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch batch stats:", error);
      return [];
    }
  },

  // Fetch enrollment trend
  fetchEnrollmentTrend: async (months = 12) => {
    try {
      const result = await studentService.getEnrollmentTrend(months);
      return result.data;
    } catch (error) {
      console.error("Failed to fetch enrollment trend:", error);
      return {};
    }
  },

  // ============================================
  // READ OPERATIONS
  // ============================================

  // Fetch all students with pagination and filters
  fetchStudents: async (page = 1, filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const currentFilters = { ...get().filters, ...filters };
      const result = await studentService.getAllStudents(
        page,
        get().pagination.limit,
        currentFilters.search,
        currentFilters.status,
        currentFilters.course,
        currentFilters.batch,
      );
      // Handle array vs object response structure
      const studentsList = Array.isArray(result.data)
        ? result.data
        : result.data?.students || [];
      const paginationData = Array.isArray(result.data)
        ? result.pagination || initialState.pagination
        : {
            total: result.data?.total ?? 0,
            page: result.data?.page ?? 1,
            limit: result.data?.limit ?? 10,
            totalPages: result.data?.totalPages ?? 1,
          };
      set({
        students: studentsList,
        pagination: paginationData,
        isLoading: false,
        filters: currentFilters,
      });
    } catch (error) {
      set({
        error: error.message || "Failed to fetch students",
        isLoading: false,
      });
    }
  },

  // Advanced search
  advancedSearch: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const result = await studentService.advancedSearch(filters);
      set({
        students: result.data,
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

  // Fetch single student by ID
  fetchStudentById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const result = await studentService.getStudentById(id);
      set({
        selectedStudent: result.data,
        isLoading: false,
      });
      return result.data;
    } catch (error) {
      set({
        error: error.message || "Failed to fetch student",
        isLoading: false,
      });
      throw error;
    }
  },

  // Fetch student by email
  fetchStudentByEmail: async (email) => {
    try {
      const result = await studentService.getStudentByEmail(email);
      return result.data;
    } catch (error) {
      throw error;
    }
  },

  // Get active students
  fetchActiveStudents: async () => {
    try {
      const result = await studentService.getActiveStudents();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch active students:", error);
      return [];
    }
  },

  // Get students with pending fees
  fetchPendingFeesStudents: async () => {
    try {
      const result = await studentService.getStudentsWithPendingFees();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch pending fees students:", error);
      return [];
    }
  },

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new student
  createStudent: async (studentData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await studentService.createStudent(studentData);
      // Refresh the list and stats
      await Promise.all([
        get().fetchStudents(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({
        isSubmitting: false,
        isAddModalOpen: false,
      });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to create student",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Bulk create students
  bulkCreateStudents: async (studentsData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await studentService.bulkCreateStudents(studentsData);
      // Refresh the list and stats
      await Promise.all([
        get().fetchStudents(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to bulk create students",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Import students from file
  importStudents: async (formData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await studentService.importStudents(formData);
      // Refresh the list and stats
      await Promise.all([
        get().fetchStudents(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to import students",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update student (complete)
  updateStudent: async (id, studentData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await studentService.updateStudent(id, studentData);
      // Refresh the list
      await get().fetchStudents(get().pagination.page, get().filters);
      set({
        isSubmitting: false,
        isEditModalOpen: false,
        selectedStudent: null,
      });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to update student",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Update student partially
  updateStudentPartial: async (id, studentData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await studentService.updateStudentPartial(id, studentData);
      // Refresh the list
      await get().fetchStudents(get().pagination.page, get().filters);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to update student",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Update student status
  updateStudentStatus: async (id, status) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await studentService.updateStudentStatus(id, status);
      // Refresh the list and stats
      await Promise.all([
        get().fetchStudents(get().pagination.page, get().filters),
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

  // Update student batch
  updateStudentBatch: async (id, batch) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await studentService.updateStudentBatch(id, batch);
      // Refresh the list
      await get().fetchStudents(get().pagination.page, get().filters);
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

  // Update student course
  updateStudentCourse: async (id, course) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await studentService.updateStudentCourse(id, course);
      // Refresh the list
      await get().fetchStudents(get().pagination.page, get().filters);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to update course",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Bulk update status
  bulkUpdateStatus: async (ids, status) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await studentService.bulkUpdateStatus(ids, status);
      // Refresh the list and stats
      await Promise.all([
        get().fetchStudents(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({
        isSubmitting: false,
        selectedStudents: [],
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

  // Delete student
  deleteStudent: async (id) => {
    set({ isDeleting: true, error: null });
    try {
      await studentService.deleteStudent(id);
      // Refresh the list and stats
      await Promise.all([
        get().fetchStudents(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({
        isDeleting: false,
        isDeleteModalOpen: false,
        selectedStudent: null,
      });
    } catch (error) {
      set({
        error: error.message || "Failed to delete student",
        isDeleting: false,
      });
      throw error;
    }
  },

  // Bulk delete students
  bulkDeleteStudents: async (ids) => {
    set({ isDeleting: true, error: null });
    try {
      await studentService.bulkDeleteStudents(ids);
      // Refresh the list and stats
      await Promise.all([
        get().fetchStudents(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({
        isDeleting: false,
        selectedStudents: [],
        isSelectAll: false,
      });
    } catch (error) {
      set({
        error: error.message || "Failed to bulk delete students",
        isDeleting: false,
      });
      throw error;
    }
  },

  // Soft delete student
  softDeleteStudent: async (id) => {
    set({ isDeleting: true, error: null });
    try {
      await studentService.softDeleteStudent(id);
      // Refresh the list and stats
      await Promise.all([
        get().fetchStudents(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({ isDeleting: false });
    } catch (error) {
      set({
        error: error.message || "Failed to soft delete student",
        isDeleting: false,
      });
      throw error;
    }
  },

  // ============================================
  // VALIDATION
  // ============================================

  // Validate email
  validateEmail: async (email) => {
    try {
      const result = await studentService.validateEmail(email);
      return result.data;
    } catch (error) {
      throw error;
    }
  },

  // Validate student ID
  validateStudentId: async (studentId) => {
    try {
      const result = await studentService.validateStudentId(studentId);
      return result.data;
    } catch (error) {
      throw error;
    }
  },

  // ============================================
  // EXPORT OPERATIONS
  // ============================================

  // Export as CSV
  exportCSV: async (filters = {}) => {
    try {
      const blob = await studentService.exportCSV(filters);
      studentService.downloadFile(blob, "students.csv");
    } catch (error) {
      set({ error: error.message || "Export failed" });
      throw error;
    }
  },

  // Export as Excel
  exportExcel: async (filters = {}) => {
    try {
      const blob = await studentService.exportExcel(filters);
      studentService.downloadFile(blob, "students.xlsx");
    } catch (error) {
      set({ error: error.message || "Export failed" });
      throw error;
    }
  },

  // Export as PDF
  exportPDF: async (filters = {}) => {
    try {
      const blob = await studentService.exportPDF(filters);
      studentService.downloadFile(blob, "students.pdf");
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
    await get().fetchStudents(1, filters);
  },

  // ============================================
  // SELECTION METHODS
  // ============================================

  // Toggle student selection
  toggleStudentSelection: (id) => {
    set((state) => {
      const isSelected = state.selectedStudents.includes(id);
      const newSelected = isSelected
        ? state.selectedStudents.filter((sid) => sid !== id)
        : [...state.selectedStudents, id];
      return {
        selectedStudents: newSelected,
        isSelectAll: newSelected.length === state.students.length,
      };
    });
  },

  // Select all students
  toggleSelectAll: () => {
    set((state) => {
      const isSelectingAll = !state.isSelectAll;
      return {
        selectedStudents: isSelectingAll ? state.students.map((s) => s.id) : [],
        isSelectAll: isSelectingAll,
      };
    });
  },

  // Clear selection
  clearSelection: () => {
    set({
      selectedStudents: [],
      isSelectAll: false,
    });
  },

  // Select a student (for viewing/editing)
  selectStudent: (student) => {
    set({ selectedStudent: student });
  },

  // Clear selected student
  clearSelectedStudent: () => {
    set({ selectedStudent: null });
  },

  // Set viewing student
  setViewingStudent: (student) => {
    set({ viewingStudent: student });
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
  closeViewModal: () => set({ isViewModalOpen: false, viewingStudent: null }),

  // Delete modal
  openDeleteModal: () => set({ isDeleteModalOpen: true, error: null }),
  closeDeleteModal: () =>
    set({ isDeleteModalOpen: false, selectedStudent: null }),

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

  // Reset entire store
  reset: () => set(initialState),

  // Refresh all data
  refreshData: async () => {
    await Promise.all([
      get().fetchStudents(get().pagination.page, get().filters),
      get().fetchStats(),
    ]);
  },

  // Go to next page
  nextPage: async () => {
    const { pagination } = get();
    if (pagination.page < pagination.totalPages) {
      await get().fetchStudents(pagination.page + 1, get().filters);
    }
  },

  // Go to previous page
  prevPage: async () => {
    const { pagination } = get();
    if (pagination.page > 1) {
      await get().fetchStudents(pagination.page - 1, get().filters);
    }
  },

  // Go to specific page
  goToPage: async (page) => {
    await get().fetchStudents(page, get().filters);
  },
}));

export default useStudentStore;
