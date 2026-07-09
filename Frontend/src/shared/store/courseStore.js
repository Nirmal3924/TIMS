import { create } from "zustand";
import api from "@/services/api";

const useCourseStore = create((set, get) => ({
  // ============================================
  // DATA STATE
  // ============================================
  courses: [],
  selectedCourse: null,
  viewingCourse: null,
  stats: { total: 0, active: 0, inactive: 0 },

  // ============================================
  // LOADING STATES
  // ============================================
  isLoading: false,
  isSubmitting: false,
  isDeleting: false,

  // ============================================
  // ERROR STATES
  // ============================================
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
    showFilters: false,
  },

  // ============================================
  // SELECTION
  // ============================================
  selectedCourses: [],
  isSelectAll: false,

  // ============================================
  // MODAL STATES
  // ============================================
  isAddModalOpen: false,
  isEditModalOpen: false,
  isViewModalOpen: false,
  isDeleteModalOpen: false,

  // ============================================
  // API ACTIONS
  // ============================================
  fetchCourses: async (page = 1) => {
    set({ isLoading: true, error: null });
    try {
      const { filters } = get();
      const params = {
        page,
        limit: get().pagination.limit,
        search: filters.search,
        status: filters.status === "All" ? "" : filters.status,
      };
      const response = await api.get("/courses", { params });
      const responseData = response.data;
      if (responseData?.success) {
        set({
          courses: responseData.data || [],
          pagination: {
            page: responseData.pagination?.page || 1,
            limit: responseData.pagination?.limit || 10,
            total: responseData.pagination?.total || 0,
            totalPages: responseData.pagination?.totalPages || 0,
          },
          isLoading: false,
        });
      }
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to fetch courses",
        isLoading: false,
      });
    }
  },

  fetchStats: async () => {
    try {
      const response = await api.get("/courses/stats");
      const responseData = response.data;
      if (responseData?.success) {
        set({ stats: responseData.data });
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  },

  createCourse: async (courseData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await api.post("/courses", courseData);
      const responseData = response.data;
      if (responseData?.success) {
        set({ isSubmitting: false, isAddModalOpen: false });
        get().refreshData();
        return responseData;
      }
    } catch (error) {
      set({
        submitError: error.response?.data?.message || "Failed to create course",
        isSubmitting: false,
      });
      throw error;
    }
  },

  updateCourse: async (id, courseData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const response = await api.put(`/courses/${id}`, courseData);
      const responseData = response.data;
      if (responseData?.success) {
        set({ isSubmitting: false, isEditModalOpen: false });
        get().refreshData();
        return responseData;
      }
    } catch (error) {
      set({
        submitError: error.response?.data?.message || "Failed to update course",
        isSubmitting: false,
      });
      throw error;
    }
  },

  deleteCourse: async (id) => {
    set({ isDeleting: true });
    try {
      await api.delete(`/courses/${id}`);
      set({ isDeleting: false });
      get().refreshData();
    } catch (error) {
      set({ isDeleting: false });
      throw error;
    }
  },

  bulkDeleteCourses: async (ids) => {
    set({ isDeleting: true });
    try {
      await Promise.all(ids.map((id) => api.delete(`/courses/${id}`)));
      set({ isDeleting: false, selectedCourses: [] });
      get().refreshData();
    } catch (error) {
      set({ isDeleting: false });
      throw error;
    }
  },

  // ============================================
  // FILTER ACTIONS
  // ============================================
  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
  },

  resetFilters: () => {
    set({
      filters: {
        search: "",
        status: "All",
        showFilters: false,
      },
    });
    get().fetchCourses(1);
  },

  applyFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
    get().fetchCourses(1);
  },

  // ============================================
  // SELECTION ACTIONS
  // ============================================
  toggleCourseSelection: (courseId) => {
    set((state) => {
      const isSelected = state.selectedCourses.includes(courseId);
      const newSelected = isSelected
        ? state.selectedCourses.filter((id) => id !== courseId)
        : [...state.selectedCourses, courseId];
      return {
        selectedCourses: newSelected,
        isSelectAll:
          newSelected.length === state.courses.length &&
          state.courses.length > 0,
      };
    });
  },

  toggleSelectAll: () => {
    set((state) => {
      const newSelectAll = !state.isSelectAll;
      return {
        isSelectAll: newSelectAll,
        selectedCourses: newSelectAll
          ? state.courses.map((course) => course.id)
          : [],
      };
    });
  },

  clearSelection: () => {
    set({ selectedCourses: [], isSelectAll: false });
  },

  // ============================================
  // MODAL ACTIONS
  // ============================================
  openAddModal: () => set({ isAddModalOpen: true }),
  closeAddModal: () => set({ isAddModalOpen: false, submitError: null }),
  openEditModal: (course) =>
    set({ isEditModalOpen: true, selectedCourse: course }),
  closeEditModal: () =>
    set({ isEditModalOpen: false, submitError: null, selectedCourse: null }),
  openViewModal: () => set({ isViewMockOpen: true, isViewModalOpen: true }),
  closeViewModal: () => set({ isViewModalOpen: false, viewingCourse: null }),
  setViewingCourse: (course) => set({ viewingCourse: course }),
  openDeleteModal: (course) =>
    set({ isDeleteModalOpen: true, selectedCourse: course }),
  closeDeleteModal: () =>
    set({ isDeleteModalOpen: false, selectedCourse: null }),

  // ============================================
  // UTILITY ACTIONS
  // ============================================
  clearError: () => set({ error: null, submitError: null }),
  refreshData: () => {
    const { pagination } = get();
    get().fetchCourses(pagination.page);
    get().fetchStats();
  },

  nextPage: () => {
    const { pagination } = get();
    if (pagination.page < pagination.totalPages) {
      get().fetchCourses(pagination.page + 1);
    }
  },

  prevPage: () => {
    const { pagination } = get();
    if (pagination.page > 1) {
      get().fetchCourses(pagination.page - 1);
    }
  },
}));

export default useCourseStore;
