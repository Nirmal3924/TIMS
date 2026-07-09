import { create } from "zustand";
import projectService from "@/services/project.service";

// ============================================
// INITIAL STATE
// ============================================

const initialState = {
  // Data
  projects: [],
  selectedProject: null,
  viewingProject: null,
  // Loading States
  isLoading: false,
  isSubmitting: false,
  isDeleting: false,
  isEvaluating: false,
  // Error States
  error: null,
  submitError: null,
  evaluationError: null,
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
    studentId: "",
    technology: "",
    showFilters: false,
  },
  // Statistics
  stats: {
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    evaluated: 0,
    averageMarks: 0,
  },
  // Selection
  selectedProjects: [],
  isSelectAll: false,
  // Modals
  isAddModalOpen: false,
  isEditModalOpen: false,
  isViewModalOpen: false,
  isDeleteModalOpen: false,
  isEvaluateModalOpen: false,
};

// ============================================
// ZUSTAND STORE
// ============================================

const useProjectStore = create((set, get) => ({
  ...initialState,

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Fetch overall statistics
  fetchStats: async () => {
    try {
      const result = await projectService.getProjectStats();
      set({ stats: result.data });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  },

  // Fetch course distribution
  fetchCourseStats: async () => {
    try {
      const result = await projectService.getProjectsByCourseStats();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch course stats:", error);
      return [];
    }
  },

  // Fetch submission trend
  fetchSubmissionTrend: async (months = 12) => {
    try {
      const result = await projectService.getSubmissionTrend(months);
      return result.data;
    } catch (error) {
      console.error("Failed to fetch submission trend:", error);
      return {};
    }
  },

  // Fetch average marks by course
  fetchAverageMarksByCourse: async () => {
    try {
      const result = await projectService.getAverageMarksByCourse();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch average marks:", error);
      return [];
    }
  },

  // Fetch top performing students
  fetchTopStudents: async (limit = 10) => {
    try {
      const result = await projectService.getTopPerformingStudents(limit);
      return result.data;
    } catch (error) {
      console.error("Failed to fetch top students:", error);
      return [];
    }
  },

  // Fetch student project stats
  fetchStudentProjectStats: async (studentId) => {
    try {
      const result = await projectService.getStudentProjectStats(studentId);
      return result.data;
    } catch (error) {
      console.error("Failed to fetch student stats:", error);
      return null;
    }
  },

  // Fetch projects requiring evaluation
  fetchPendingEvaluation: async () => {
    try {
      const result = await projectService.getProjectsRequiringEvaluation();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch pending evaluation:", error);
      return [];
    }
  },

  // ============================================
  // READ OPERATIONS
  // ============================================

  // Fetch all projects with pagination and filters
  fetchProjects: async (page = 1, filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const currentFilters = { ...get().filters, ...filters };
      const result = await projectService.getAllProjects(
        page,
        get().pagination.limit,
        currentFilters.search,
        currentFilters.status,
        currentFilters.courseId,
        currentFilters.studentId,
      );
      set({
        projects: result.data,
        pagination: result.pagination,
        isLoading: false,
        filters: currentFilters,
      });
    } catch (error) {
      set({
        error: error.message || "Failed to fetch projects",
        isLoading: false,
      });
    }
  },

  // Advanced search
  advancedSearch: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const result = await projectService.advancedSearch(filters);
      set({
        projects: result.data,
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

  // Fetch single project by ID
  fetchProjectById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const result = await projectService.getProjectById(id);
      set({
        selectedProject: result.data,
        isLoading: false,
      });
      return result.data;
    } catch (error) {
      set({
        error: error.message || "Failed to fetch project",
        isLoading: false,
      });
      throw error;
    }
  },

  // Fetch projects by student
  fetchProjectsByStudent: async (studentId) => {
    try {
      const result = await projectService.getProjectsByStudent(studentId);
      return result.data;
    } catch (error) {
      console.error("Failed to fetch student projects:", error);
      return [];
    }
  },

  // Fetch projects by course
  fetchProjectsByCourse: async (courseId) => {
    try {
      const result = await projectService.getProjectsByCourse(courseId);
      return result.data;
    } catch (error) {
      console.error("Failed to fetch course projects:", error);
      return [];
    }
  },

  // Fetch pending projects
  fetchPendingProjects: async () => {
    try {
      const result = await projectService.getPendingProjects();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch pending projects:", error);
      return [];
    }
  },

  // Fetch evaluated projects
  fetchEvaluatedProjects: async () => {
    try {
      const result = await projectService.getEvaluatedProjects();
      return result.data;
    } catch (error) {
      console.error("Failed to fetch evaluated projects:", error);
      return [];
    }
  },

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new project
  createProject: async (projectData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await projectService.createProject(projectData);
      // Refresh the list and stats
      await Promise.all([
        get().fetchProjects(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({
        isSubmitting: false,
        isAddModalOpen: false,
      });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to create project",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Bulk create projects
  bulkCreateProjects: async (projectsData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await projectService.bulkCreateProjects(projectsData);
      // Refresh the list and stats
      await Promise.all([
        get().fetchProjects(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to bulk create projects",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update project (complete)
  updateProject: async (id, projectData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await projectService.updateProject(id, projectData);
      // Refresh the list
      await get().fetchProjects(get().pagination.page, get().filters);
      set({
        isSubmitting: false,
        isEditModalOpen: false,
        selectedProject: null,
      });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to update project",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Update project partially
  updateProjectPartial: async (id, projectData) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await projectService.updateProjectPartial(id, projectData);
      // Refresh the list
      await get().fetchProjects(get().pagination.page, get().filters);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to update project",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Update project status
  updateProjectStatus: async (id, status) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await projectService.updateProjectStatus(id, status);
      // Refresh the list and stats
      await Promise.all([
        get().fetchProjects(get().pagination.page, get().filters),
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

  // Evaluate project
  evaluateProject: async (id, marks, feedback, evaluatedBy) => {
    set({ isEvaluating: true, evaluationError: null });
    try {
      const result = await projectService.evaluateProject(
        id,
        marks,
        feedback,
        evaluatedBy,
      );
      // Refresh the list and stats
      await Promise.all([
        get().fetchProjects(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({
        isEvaluating: false,
        isEvaluateModalOpen: false,
        selectedProject: null,
      });
      return result;
    } catch (error) {
      set({
        evaluationError: error.message || "Failed to evaluate project",
        isEvaluating: false,
      });
      throw error;
    }
  },

  // Update project URLs
  updateProjectUrls: async (id, githubUrl, liveUrl) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await projectService.updateProjectUrls(
        id,
        githubUrl,
        liveUrl,
      );
      // Refresh the list
      await get().fetchProjects(get().pagination.page, get().filters);
      set({ isSubmitting: false });
      return result;
    } catch (error) {
      set({
        submitError: error.message || "Failed to update URLs",
        isSubmitting: false,
      });
      throw error;
    }
  },

  // Bulk update status
  bulkUpdateStatus: async (ids, status) => {
    set({ isSubmitting: true, submitError: null });
    try {
      const result = await projectService.bulkUpdateStatus(ids, status);
      // Refresh the list and stats
      await Promise.all([
        get().fetchProjects(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({
        isSubmitting: false,
        selectedProjects: [],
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

  // Delete project
  deleteProject: async (id) => {
    set({ isDeleting: true, error: null });
    try {
      await projectService.deleteProject(id);
      // Refresh the list and stats
      await Promise.all([
        get().fetchProjects(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({
        isDeleting: false,
        isDeleteModalOpen: false,
        selectedProject: null,
      });
    } catch (error) {
      set({
        error: error.message || "Failed to delete project",
        isDeleting: false,
      });
      throw error;
    }
  },

  // Bulk delete projects
  bulkDeleteProjects: async (ids) => {
    set({ isDeleting: true, error: null });
    try {
      await projectService.bulkDeleteProjects(ids);
      // Refresh the list and stats
      await Promise.all([
        get().fetchProjects(get().pagination.page, get().filters),
        get().fetchStats(),
      ]);
      set({
        isDeleting: false,
        selectedProjects: [],
        isSelectAll: false,
      });
    } catch (error) {
      set({
        error: error.message || "Failed to bulk delete projects",
        isDeleting: false,
      });
      throw error;
    }
  },

  // ============================================
  // VALIDATION
  // ============================================

  // Validate project title
  validateProjectTitle: async (title, studentId) => {
    try {
      const result = await projectService.validateProjectTitle(
        title,
        studentId,
      );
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
      const blob = await projectService.exportCSV(filters);
      projectService.downloadFile(blob, "projects.csv");
    } catch (error) {
      set({ error: error.message || "Export failed" });
      throw error;
    }
  },

  // Export as Excel
  exportExcel: async (filters = {}) => {
    try {
      const blob = await projectService.exportExcel(filters);
      projectService.downloadFile(blob, "projects.xlsx");
    } catch (error) {
      set({ error: error.message || "Export failed" });
      throw error;
    }
  },

  // Export as PDF
  exportPDF: async (filters = {}) => {
    try {
      const blob = await projectService.exportPDF(filters);
      projectService.downloadFile(blob, "projects.pdf");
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
    await get().fetchProjects(1, filters);
  },

  // ============================================
  // SELECTION METHODS
  // ============================================

  // Toggle project selection
  toggleProjectSelection: (id) => {
    set((state) => {
      const isSelected = state.selectedProjects.includes(id);
      const newSelected = isSelected
        ? state.selectedProjects.filter((sid) => sid !== id)
        : [...state.selectedProjects, id];
      return {
        selectedProjects: newSelected,
        isSelectAll: newSelected.length === state.projects.length,
      };
    });
  },

  // Select all projects
  toggleSelectAll: () => {
    set((state) => {
      const isSelectingAll = !state.isSelectAll;
      return {
        selectedProjects: isSelectingAll ? state.projects.map((p) => p.id) : [],
        isSelectAll: isSelectingAll,
      };
    });
  },

  // Clear selection
  clearSelection: () => {
    set({
      selectedProjects: [],
      isSelectAll: false,
    });
  },

  // Select a project (for viewing/editing)
  selectProject: (project) => {
    set({ selectedProject: project });
  },

  // Clear selected project
  clearSelectedProject: () => {
    set({ selectedProject: null });
  },

  // Set viewing project
  setViewingProject: (project) => {
    set({ viewingProject: project });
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
  closeViewModal: () => set({ isViewModalOpen: false, viewingProject: null }),

  // Delete modal
  openDeleteModal: () => set({ isDeleteModalOpen: true, error: null }),
  closeDeleteModal: () =>
    set({ isDeleteModalOpen: false, selectedProject: null }),

  // Evaluate modal
  openEvaluateModal: () =>
    set({ isEvaluateModalOpen: true, evaluationError: null }),
  closeEvaluateModal: () =>
    set({
      isEvaluateModalOpen: false,
      selectedProject: null,
      evaluationError: null,
    }),

  // ============================================
  // UTILITY METHODS
  // ============================================

  // Set loading state
  setLoading: (isLoading) => set({ isLoading }),

  // Set submitting state
  setSubmitting: (isSubmitting) => set({ isSubmitting }),

  // Set evaluating state
  setEvaluating: (isEvaluating) => set({ isEvaluating }),

  // Set error state
  setError: (error) => set({ error }),

  // Clear errors
  clearErrors: () =>
    set({ error: null, submitError: null, evaluationError: null }),

  // Reset entire store
  reset: () => set(initialState),

  // Refresh all data
  refreshData: async () => {
    await Promise.all([
      get().fetchProjects(get().pagination.page, get().filters),
      get().fetchStats(),
    ]);
  },

  // Go to next page
  nextPage: async () => {
    const { pagination } = get();
    if (pagination.page < pagination.totalPages) {
      await get().fetchProjects(pagination.page + 1, get().filters);
    }
  },

  // Go to previous page
  prevPage: async () => {
    const { pagination } = get();
    if (pagination.page > 1) {
      await get().fetchProjects(pagination.page - 1, get().filters);
    }
  },

  // Go to specific page
  goToPage: async (page) => {
    await get().fetchProjects(page, get().filters);
  },
}));

export default useProjectStore;
