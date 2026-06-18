"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Filter,
  Eye,
  Star,
  X,
  RefreshCw,
  Code,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Clock,
  Award,
  Send,
} from "lucide-react";
import useProjectStore from "@/store/projectStore";
import AnalyticsCard from "@/components/dashboard/AnalyticsCard";

const Github = (props) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

export default function TrainerProjectsPage() {
  // ============================================
  // STORE STATE & ACTIONS
  // ============================================
  const {
    // Data
    projects,
    selectedProject,
    viewingProject,
    // Loading states
    isLoading,
    isSubmitting,
    isEvaluating,
    // Error states
    error,
    evaluationError,
    // Pagination & filters
    pagination,
    filters,
    // Statistics
    stats,
    // Modals
    isViewModalOpen,
    isEvaluateModalOpen,
    // API actions
    fetchProjects,
    fetchStats,
    evaluateProject,
    // Filter actions
    setFilters,
    resetFilters,
    applyFilters,
    // Modal actions
    openViewModal,
    closeViewModal,
    setViewingProject,
    openEvaluateModal,
    closeEvaluateModal,
    // Utility actions
    clearErrors,
    refreshData,
    nextPage,
    prevPage,
  } = useProjectStore();

  // ============================================
  // LOCAL STATE FOR EVALUATION FORM
  // ============================================
  const [evaluationForm, setEvaluationForm] = useState({
    marks: "",
    feedback: "",
  });

  // ============================================
  // LIFECYCLE HOOKS
  // ============================================

  // Fetch data on mount
  useEffect(() => {
    fetchProjects(1);
    fetchStats();
  }, []);

  // Reset evaluation form when modal opens/closes
  useEffect(() => {
    if (!isEvaluateModalOpen) {
      setEvaluationForm({ marks: "", feedback: "" });
    }
  }, [isEvaluateModalOpen]);

  // ============================================
  // EVENT HANDLERS
  // ============================================

  // Handle search with auto-fetch
  const handleSearch = (query) => {
    setFilters({ search: query });
    if (query === "" || query.length > 2) {
      applyFilters({ search: query });
    }
  };

  // Handle status filter
  const handleStatusFilter = (status) => {
    applyFilters({ status });
  };

  // Handle view project
  const handleViewProject = (project) => {
    setViewingProject(project);
    openViewModal();
  };

  // Handle evaluate project
  const handleEvaluateProject = (project) => {
    setViewingProject(project);
    setEvaluationForm({
      marks: project.marks?.toString() || "",
      feedback: project.feedback || "",
    });
    openEvaluateModal();
  };

  // Handle evaluation form submit
  const handleEvaluationSubmit = async (e) => {
    e.preventDefault();
    if (!viewingProject) return;

    try {
      await evaluateProject(
        viewingProject.id,
        parseInt(evaluationForm.marks),
        evaluationForm.feedback,
        "trainer", // Should be replaced with actual trainer ID from auth
      );
    } catch (error) {
      console.error("Evaluation failed:", error);
    }
  };

  // Handle refresh
  const handleRefresh = () => {
    refreshData();
  };

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Status badge component
  const StatusBadge = ({ status }) => {
    const statusStyles = {
      PENDING: "bg-amber-100 text-amber-800",
      IN_PROGRESS: "bg-blue-100 text-blue-800",
      COMPLETED: "bg-emerald-100 text-emerald-800",
      EVALUATED: "bg-purple-100 text-purple-800",
    };

    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
          statusStyles[status] || "bg-gray-100 text-gray-800"
        }`}
      >
        {status.replace("_", " ")}
      </span>
    );
  };

  // Get status icon
  const getStatusIcon = (status) => {
    const icons = {
      PENDING: <Clock size={14} />,
      IN_PROGRESS: <Code size={14} />,
      COMPLETED: <CheckCircle size={14} />,
      EVALUATED: <Award size={14} />,
    };
    return icons[status] || null;
  };

  // Calculate grade based on marks
  const getGrade = (marks) => {
    if (marks >= 90)
      return { grade: "A+", color: "text-emerald-600 bg-emerald-50" };
    if (marks >= 80)
      return { grade: "A", color: "text-emerald-500 bg-emerald-50" };
    if (marks >= 70) return { grade: "B+", color: "text-blue-600 bg-blue-50" };
    if (marks >= 60) return { grade: "B", color: "text-blue-500 bg-blue-50" };
    if (marks >= 50) return { grade: "C", color: "text-amber-600 bg-amber-50" };
    if (marks >= 40)
      return { grade: "D", color: "text-orange-600 bg-orange-50" };
    return { grade: "F", color: "text-red-600 bg-red-50" };
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Project Evaluation Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Evaluate and grade student projects
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleRefresh}
            className="btn-secondary flex items-center gap-2"
            disabled={isLoading}
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Error Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
          <button
            onClick={clearErrors}
            className="text-red-600 hover:text-red-800"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnalyticsCard
          title="Total Projects"
          value={stats.total}
          icon={<Code size={28} />}
          color="blue"
        />

        <AnalyticsCard
          title="Pending Evaluation"
          value={stats.pending + stats.completed - stats.evaluated}
          icon={<Star size={28} />}
          color="yellow"
        />

        <AnalyticsCard
          title="Evaluated"
          value={stats.evaluated}
          icon={<Award size={28} />}
          color="purple"
        />

        <AnalyticsCard
          title="Avg Marks"
          value={stats.averageMarks.toFixed(1)}
          icon={<Star size={28} />}
          color="green"
        />
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search by title, description, technology, or student..."
              value={filters.search}
              onChange={(e) => handleSearch(e.target.value)}
              className="input-field pl-10"
            />

            {filters.search && (
              <button
                onClick={() => handleSearch("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2"
              >
                <X size={18} className="text-gray-400 hover:text-gray-600" />
              </button>
            )}
          </div>

          {/* Filter Toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilters({ showFilters: !filters.showFilters })}
              className={`btn-secondary flex items-center gap-2 ${
                filters.showFilters ? "bg-gray-300" : ""
              }`}
            >
              <Filter size={18} />
              Filters
            </button>
          </div>
        </div>

        {/* Status Filter Options */}
        {filters.showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap gap-2">
              {["All", "PENDING", "IN_PROGRESS", "COMPLETED", "EVALUATED"].map(
                (status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusFilter(status)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filters.status === status
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {status === "All" ? "All" : status.replace("_", " ")}
                  </button>
                ),
              )}
              <button
                onClick={resetFilters}
                className="px-4 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Projects Evaluation Table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Projects ({pagination.total})
          </h2>
        </div>

        {isLoading && projects.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No projects found</p>
            <p className="text-gray-400 text-sm mt-2">
              {filters.search || filters.status !== "All"
                ? "Try adjusting your search or filters"
                : "No projects available for evaluation"}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Project Title
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Student
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Technology
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Submission Date
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Marks
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Grade
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => {
                    const gradeData =
                      project.marks !== null ? getGrade(project.marks) : null;
                    return (
                      <tr
                        key={project.id}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                      >
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-gray-900">
                              {project.title}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              {project.githubUrl && (
                                <a
                                  href={project.githubUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-gray-500 hover:text-gray-700"
                                >
                                  <Github size={14} />
                                </a>
                              )}
                              {project.liveUrl && (
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-gray-500 hover:text-gray-700"
                                >
                                  <ExternalLink size={14} />
                                </a>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {project.student?.fullName || "N/A"}
                            </p>
                            <p className="text-xs text-gray-500">
                              {project.student?.studentId || ""}
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-gray-700">
                            {project.technology || "N/A"}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-700">
                          {formatDate(project.submissionDate)}
                        </td>
                        <td className="py-3 px-4">
                          {project.marks !== null ? (
                            <span className="text-sm font-semibold text-gray-900">
                              {project.marks}/100
                            </span>
                          ) : (
                            <span className="text-xs text-amber-600 font-medium">
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {gradeData ? (
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${gradeData.color}`}
                            >
                              {gradeData.grade}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">N/A</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <StatusBadge status={project.status} />
                            {getStatusIcon(project.status)}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              className="p-2 hover:bg-blue-50 rounded-lg transition-colors group"
                              title="View Details"
                              onClick={() => handleViewProject(project)}
                            >
                              <Eye
                                size={18}
                                className="text-gray-600 group-hover:text-blue-600"
                              />
                            </button>
                            {project.status !== "EVALUATED" &&
                              (project.status === "COMPLETED" ||
                                project.status === "IN_PROGRESS") && (
                                <button
                                  className="p-2 hover:bg-purple-50 rounded-lg transition-colors group"
                                  title="Evaluate"
                                  onClick={() => handleEvaluateProject(project)}
                                >
                                  <Star
                                    size={18}
                                    className="text-gray-600 group-hover:text-purple-600"
                                  />
                                </button>
                              )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                  {Math.min(
                    pagination.page * pagination.limit,
                    pagination.total,
                  )}{" "}
                  of {pagination.total} results
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={prevPage}
                    disabled={pagination.page === 1 || isLoading}
                    className="btn-secondary disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={nextPage}
                    disabled={
                      pagination.page === pagination.totalPages || isLoading
                    }
                    className="btn-secondary disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* View Project Modal */}
      {isViewModalOpen && viewingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={closeViewModal}
          />

          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">
                Project Details
              </h2>
              <button
                onClick={closeViewModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={24} className="text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm font-medium text-gray-600">
                    Title
                  </label>
                  <p className="text-gray-900 font-semibold mt-1">
                    {viewingProject.title}
                  </p>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-gray-600">
                    Description
                  </label>
                  <p className="text-gray-900 mt-1">
                    {viewingProject.description || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Student
                  </label>
                  <p className="text-gray-900 mt-1">
                    {viewingProject.student?.fullName || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Technology
                  </label>
                  <p className="text-gray-900 mt-1">
                    {viewingProject.technology || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    GitHub URL
                  </label>
                  <div className="mt-1">
                    {viewingProject.githubUrl ? (
                      <a
                        href={viewingProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <Github size={14} />
                        View Repository
                      </a>
                    ) : (
                      <p className="text-gray-500">N/A</p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Live URL
                  </label>
                  <div className="mt-1">
                    {viewingProject.liveUrl ? (
                      <a
                        href={viewingProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <ExternalLink size={14} />
                        View Demo
                      </a>
                    ) : (
                      <p className="text-gray-500">N/A</p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Submission Date
                  </label>
                  <p className="text-gray-900 mt-1">
                    {formatDate(viewingProject.submissionDate)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Status
                  </label>
                  <div className="mt-1">
                    <StatusBadge status={viewingProject.status} />
                  </div>
                </div>
                {viewingProject.marks !== null && (
                  <>
                    <div>
                      <label className="text-sm font-medium text-gray-600">
                        Marks
                      </label>
                      <p className="text-gray-900 font-semibold mt-1">
                        {viewingProject.marks}/100
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">
                        Grade
                      </label>
                      <div className="mt-1">
                        {(() => {
                          const gd = getGrade(viewingProject.marks);
                          return (
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${gd.color}`}
                            >
                              {gd.grade}
                            </span>
                          );
                        })()}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">
                        Evaluated At
                      </label>
                      <p className="text-gray-900 mt-1">
                        {formatDate(viewingProject.evaluatedAt)}
                      </p>
                    </div>
                  </>
                )}
                {viewingProject.feedback && (
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-gray-600">
                      Feedback
                    </label>
                    <p className="text-gray-900 mt-1 whitespace-pre-wrap">
                      {viewingProject.feedback}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex gap-2">
              {viewingProject.status !== "EVALUATED" &&
                (viewingProject.status === "COMPLETED" ||
                  viewingProject.status === "IN_PROGRESS") && (
                  <button
                    className="btn-primary flex-1"
                    onClick={() => {
                      closeViewModal();
                      handleEvaluateProject(viewingProject);
                    }}
                  >
                    <Star size={18} className="inline mr-2" />
                    Evaluate Project
                  </button>
                )}
              <button onClick={closeViewModal} className="btn-secondary flex-1">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evaluate Project Modal */}
      {isEvaluateModalOpen && viewingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={closeEvaluateModal}
          />

          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleEvaluationSubmit}>
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Evaluate Project
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    {viewingProject.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeEvaluateModal}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={24} className="text-gray-500" />
                </button>
              </div>

              {/* Error Message */}
              {evaluationError && (
                <div className="mx-6 mt-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertCircle size={20} />
                    <span>{evaluationError}</span>
                  </div>
                  <button
                    onClick={clearErrors}
                    className="text-red-600 hover:text-red-800"
                  >
                    <X size={18} />
                  </button>
                </div>
              )}

              {/* Content */}
              <div className="p-6 space-y-6">
                {/* Student Info */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Student Information
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Name</p>
                      <p className="font-medium text-gray-900">
                        {viewingProject.student?.fullName || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Student ID</p>
                      <p className="font-medium text-gray-900">
                        {viewingProject.student?.studentId || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Technology</p>
                      <p className="font-medium text-gray-900">
                        {viewingProject.technology || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Submission Date</p>
                      <p className="font-medium text-gray-900">
                        {formatDate(viewingProject.submissionDate)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Marks Input */}
                <div>
                  <label
                    htmlFor="marks"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Marks (0-100) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="marks"
                      type="number"
                      min="0"
                      max="100"
                      required
                      value={evaluationForm.marks}
                      onChange={(e) =>
                        setEvaluationForm({
                          ...evaluationForm,
                          marks: e.target.value,
                        })
                      }
                      className="input-field pr-12"
                      placeholder="Enter marks"
                    />

                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                      /100
                    </span>
                  </div>
                  {evaluationForm.marks && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-sm text-gray-600">Grade:</span>
                      {(() => {
                        const gd = getGrade(parseInt(evaluationForm.marks));
                        return (
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${gd.color}`}
                          >
                            {gd.grade}
                          </span>
                        );
                      })()}
                    </div>
                  )}
                </div>

                {/* Feedback Input */}
                <div>
                  <label
                    htmlFor="feedback"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Feedback <span className="text-gray-400">(Optional)</span>
                  </label>
                  <textarea
                    id="feedback"
                    rows={5}
                    value={evaluationForm.feedback}
                    onChange={(e) =>
                      setEvaluationForm({
                        ...evaluationForm,
                        feedback: e.target.value,
                      })
                    }
                    className="input-field resize-none"
                    placeholder="Provide detailed feedback for the student..."
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-gray-200 flex gap-2">
                <button
                  type="button"
                  onClick={closeEvaluateModal}
                  className="btn-secondary flex-1"
                  disabled={isEvaluating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                  disabled={isEvaluating || !evaluationForm.marks}
                >
                  {isEvaluating ? (
                    <>
                      <RefreshCw size={18} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Submit Evaluation
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
