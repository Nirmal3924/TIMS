import { create } from "zustand";
import reportService from "@/services/report.service";

const useReportStore = create((set, get) => ({
  // ============================================
  // DATA STATE
  // ============================================
  dashboardData: null,
  studentAnalytics: null,
  studentTrend: [],
  feeAnalytics: null,
  feeAging: [],
  revenueTrend: [],
  attendanceAnalytics: null,
  attendanceByBatch: [],
  projectAnalytics: null,
  projectEvaluations: null,
  certificateAnalytics: null,
  topCourses: [],
  batchPerformance: [],

  // ============================================
  // LOADING & ERROR STATES
  // ============================================
  isLoading: false,
  error: null,

  // ============================================
  // FILTERS
  // ============================================
  filters: {
    search: "",
    course: "",
    batch: "",
    trainerId: "",
    studentId: "",
    feeType: "",
    courseId: "",
    startDate: "",
    endDate: "",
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
        course: "",
        batch: "",
        trainerId: "",
        studentId: "",
        feeType: "",
        courseId: "",
        startDate: "",
        endDate: "",
      },
    });
  },

  // ============================================
  // API ACTIONS
  // ============================================
  fetchDashboardSummary: async () => {
    set({ isLoading: true, error: null });
    try {
      const filters = get().filters;
      const res = await reportService.getDashboardSummary(filters);
      set({ dashboardData: res.data, isLoading: false });
    } catch (err) {
      set({
        error: err.response?.data?.message || "Failed to fetch dashboard summary",
        isLoading: false,
      });
    }
  },

  fetchStudentAnalytics: async () => {
    set({ isLoading: true, error: null });
    try {
      const filters = get().filters;
      const [analyticsRes, trendRes] = await Promise.all([
        reportService.getStudentAnalytics(filters),
        reportService.getStudentAdmissionTrend(filters),
      ]);
      set({
        studentAnalytics: analyticsRes.data,
        studentTrend: trendRes.data || [],
        isLoading: false,
      });
    } catch (err) {
      set({
        error: err.response?.data?.message || "Failed to fetch student analytics",
        isLoading: false,
      });
    }
  },

  fetchFeeAnalytics: async () => {
    set({ isLoading: true, error: null });
    try {
      const filters = get().filters;
      const [analyticsRes, agingRes, trendRes] = await Promise.all([
        reportService.getFeeAnalytics(filters),
        reportService.getFeeAgingAnalytics(filters),
        reportService.getRevenueTrend(filters),
      ]);
      set({
        feeAnalytics: analyticsRes.data,
        feeAging: agingRes.data || [],
        revenueTrend: trendRes.data || [],
        isLoading: false,
      });
    } catch (err) {
      set({
        error: err.response?.data?.message || "Failed to fetch fee analytics",
        isLoading: false,
      });
    }
  },

  fetchAttendanceAnalytics: async () => {
    set({ isLoading: true, error: null });
    try {
      const filters = get().filters;
      const [analyticsRes, batchRes] = await Promise.all([
        reportService.getAttendanceAnalytics(filters),
        reportService.getAttendanceByBatchAnalytics(filters),
      ]);
      set({
        attendanceAnalytics: analyticsRes.data,
        attendanceByBatch: batchRes.data || [],
        isLoading: false,
      });
    } catch (err) {
      set({
        error: err.response?.data?.message || "Failed to fetch attendance analytics",
        isLoading: false,
      });
    }
  },

  fetchBatchAndCourseAnalytics: async () => {
    set({ isLoading: true, error: null });
    try {
      const filters = get().filters;
      const [topCoursesRes, batchPerfRes] = await Promise.all([
        reportService.getTopCoursesByEnrollment(filters),
        reportService.getBatchPerformance(filters),
      ]);
      set({
        topCourses: topCoursesRes.data || [],
        batchPerformance: batchPerfRes.data || [],
        isLoading: false,
      });
    } catch (err) {
      set({
        error: err.response?.data?.message || "Failed to fetch batch/course analytics",
        isLoading: false,
      });
    }
  },

  fetchAllReports: async () => {
    set({ isLoading: true, error: null });
    try {
      const filters = get().filters;
      const [
        dashRes,
        studRes,
        studTrendRes,
        feeRes,
        feeAgingRes,
        revTrendRes,
        attRes,
        attBatchRes,
        batchPerfRes,
      ] = await Promise.all([
        reportService.getDashboardSummary(filters),
        reportService.getStudentAnalytics(filters),
        reportService.getStudentAdmissionTrend(filters),
        reportService.getFeeAnalytics(filters),
        reportService.getFeeAgingAnalytics(filters),
        reportService.getRevenueTrend(filters),
        reportService.getAttendanceAnalytics(filters),
        reportService.getAttendanceByBatchAnalytics(filters),
        reportService.getBatchPerformance(filters),
      ]);

      set({
        dashboardData: dashRes.data,
        studentAnalytics: studRes.data,
        studentTrend: studTrendRes.data || [],
        feeAnalytics: feeRes.data,
        feeAging: feeAgingRes.data || [],
        revenueTrend: revTrendRes.data || [],
        attendanceAnalytics: attRes.data,
        attendanceByBatch: attBatchRes.data || [],
        batchPerformance: batchPerfRes.data || [],
        isLoading: false,
      });
    } catch (err) {
      set({
        error: err.response?.data?.message || "Failed to fetch institute intelligence data",
        isLoading: false,
      });
    }
  },
}));

export default useReportStore;
