"use client";

import { useEffect } from "react";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  X,
  Download,
  RefreshCw,
  Code,
  ExternalLink,
  Star,
  CheckCircle,
  AlertCircle,
  Clock,
  Award,
  GitBranch,
} from "lucide-react";
import useProjectStore from "@/store/projectStore";
import AnalyticsCard from "@/components/dashboard/AnalyticsCard";

export default function ProjectsPage() {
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
    isDeleting,
    isEvaluating,
    // Error states
    error,
    submitError,
    evaluationError,
    // Pagination & filters
    pagination,
    filters,
    // Statistics
    stats,
    // Selection
    selectedProjects,
    isSelectAll,
    // Modals
    isAddModalOpen,
    isEditModalOpen,
    isViewModalOpen,
    isDeleteModalOpen,
    isEvaluateModalOpen,
    // API actions
    fetchProjects,
    fetchStats,
    deleteProject,
    bulkDeleteProjects,
    evaluateProject,
    // Filter actions
    setFilters,
    resetFilters,
    applyFilters,
    // Selection actions
    toggleProjectSelection,
    toggleSelectAll,
    clearSelection,
    // Modal actions
    openAddModal,
    closeAddModal,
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
  // LIFECYCLE HOOKS
  // ============================================

  // Fetch data on mount
  useEffect(() => {
    fetchProjects(1);
    fetchStats();
  }, []);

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

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedProjects.length === 0) return;
    if (
      confirm(
        `Are you sure you want to delete ${selectedProjects.length} projects?`,
      )
    ) {
      try {
        await bulkDeleteProjects(selectedProjects);
      } catch (error) {
        console.error("Bulk delete failed:", error);
      }
    }
  };

  // Handle view project
  const handleViewProject = (project) => {
    setViewingProject(project);
    openViewModal();
  };

  // Handle edit project (placeholder for now)
  const handleEditProject = (project) => {
    console.log("Edit project:", project);
    // TODO: Open edit modal with project data
  };

  // Handle delete project
  const handleDeleteProject = async (project) => {
    if (confirm(`Are you sure you want to delete "${project.title}"?`)) {
      try {
        await deleteProject(project.id);
      } catch (error) {
        console.error("Delete failed:", error);
      }
    }
  };

  // Handle evaluate project
  const handleEvaluateProject = (project) => {
    setViewingProject(project);
    openEvaluateModal();
  };

  // Handle refresh
  const handleRefresh = () => {
    refreshData();
  };

  // Handle export
  const handleExport = async (format) => {
    try {
      alert(`${format.toUpperCase()} export coming soon!`);
    } catch (error) {
      console.error("Export failed:", error);
    }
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
      PENDING: "bg-gray-100 text-gray-800",
      IN_PROGRESS: "bg-blue-100 text-blue-800",
      COMPLETED: "bg-green-100 text-green-800",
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

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Project Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage and evaluate student projects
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
          <button
            onClick={openAddModal}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Add Project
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

      {submitError && (
        <div className="bg-orange-50 border border-orange-200 text-orange-800 px-4 py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={20} />
            <span>{submitError}</span>
          </div>
          <button
            onClick={clearErrors}
            className="text-orange-600 hover:text-orange-800"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <AnalyticsCard
          title="Total Projects"
          value={stats.total}
          icon={<Code size={28} />}
          color="blue"
        />

        <AnalyticsCard
          title="Pending"
          value={stats.pending}
          icon={<Clock size={28} />}
          color="indigo"
        />

        <AnalyticsCard
          title="In Progress"
          value={stats.inProgress}
          icon={<Code size={28} />}
          color="yellow"
        />

        <AnalyticsCard
          title="Completed"
          value={stats.completed}
          icon={<CheckCircle size={28} />}
          color="green"
        />

        <AnalyticsCard
          title="Avg Marks"
          value={stats.averageMarks.toFixed(1)}
          icon={<Star size={28} />}
          color="purple"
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

          {/* Filter Toggle & Actions */}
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
            <button
              onClick={() => handleExport("csv")}
              className="btn-secondary text-sm"
            >
              <Download size={16} className="inline mr-1" />
              Export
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

      {/* Bulk Actions Bar */}
      {selectedProjects.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <p className="text-blue-800 font-medium">
            {selectedProjects.length} project
            {selectedProjects.length > 1 ? "s" : ""} selected
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleBulkDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Trash2 size={16} className="inline mr-1" />
              {isDeleting ? "Deleting..." : "Delete Selected"}
            </button>
            <button onClick={clearSelection} className="btn-secondary text-sm">
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Projects Table */}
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
                : "Add your first project to get started"}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-3 px-4">
                      <input
                        type="checkbox"
                        checked={isSelectAll}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                    </th>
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
                      Status
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => {
                    return (
                      <tr
                        key={project.id}
                        className={`border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 ${
                          selectedProjects.includes(project.id)
                            ? "bg-blue-50"
                            : ""
                        }`}
                      >
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={selectedProjects.includes(project.id)}
                            onChange={() => toggleProjectSelection(project.id)}
                            className="w-4 h-4 rounded border-gray-300"
                          />
                        </td>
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
                                  <GitBranch size={14} />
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
                            <span className="text-xs text-gray-400">
                              Not evaluated
                            </span>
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
                            <button
                              className="p-2 hover:bg-yellow-50 rounded-lg transition-colors group"
                              title="Edit"
                              onClick={() => handleEditProject(project)}
                            >
                              <Edit2
                                size={18}
                                className="text-gray-600 group-hover:text-yellow-600"
                              />
                            </button>
                            {project.status !== "EVALUATED" && (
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
                            <button
                              className="p-2 hover:bg-red-50 rounded-lg transition-colors group"
                              title="Delete"
                              onClick={() => handleDeleteProject(project)}
                              disabled={isDeleting}
                            >
                              <Trash2
                                size={18}
                                className="text-gray-600 group-hover:text-red-600"
                              />
                            </button>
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
                        <GitBranch size={14} />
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
                    <p className="text-gray-900 mt-1">
                      {viewingProject.feedback}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex gap-2">
              {viewingProject.status !== "EVALUATED" && (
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
    </div>
  );
}
