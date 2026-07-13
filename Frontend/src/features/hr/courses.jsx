"use client";

import { useEffect, useState } from "react";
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
  BookOpen,
  CheckCircle,
  AlertCircle,
  Grid,
  List,
} from "lucide-react";
import useCourseStore from "@/store/courseStore";
import AnalyticsCard from "@/shared/components/dashboard/AnalyticsCard";

export default function HrCoursesPage() {
  const [viewMode, setViewMode] = useState("grid");
  // ============================================
  // STORE STATE & ACTIONS
  // ============================================
  const {
    // Data
    courses,
    selectedCourse,
    viewingCourse,
    // Loading states
    isLoading,
    isSubmitting,
    isDeleting,
    // Error states
    error,
    submitError,
    // Pagination & filters
    pagination,
    filters,
    // Statistics
    stats,
    // Selection
    selectedCourses,
    isSelectAll,
    // Modals
    isAddModalOpen,
    isEditModalOpen,
    isViewModalOpen,
    isDeleteModalOpen,
    // API actions
    fetchCourses,
    fetchStats,
    createCourse,
    updateCourse,
    deleteCourse,
    bulkDeleteCourses,
    // Filter actions
    setFilters,
    resetFilters,
    applyFilters,
    // Selection actions
    toggleCourseSelection,
    toggleSelectAll,
    clearSelection,
    // Modal actions
    openAddModal,
    closeAddModal,
    openEditModal,
    closeEditModal,
    openViewModal,
    closeViewModal,
    setViewingCourse,
    // Utility actions
    clearError,
    refreshData,
    nextPage,
    prevPage,
  } = useCourseStore();

  // ============================================
  // FORM STATE
  // ============================================
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    duration: "",
    fees: "",
    category: "",
    status: "Active",
  });

  // Reset form when modal opens/closes
  useEffect(() => {
    if (selectedCourse && isEditModalOpen) {
      setFormData({
        name: selectedCourse.name || "",
        code: selectedCourse.code || "",
        description: selectedCourse.description || "",
        duration: selectedCourse.duration || "",
        fees: selectedCourse.fees?.toString() || "",
        category: selectedCourse.category || "",
        status: selectedCourse.status || "Active",
      });
    } else {
      setFormData({
        name: "",
        code: "",
        description: "",
        duration: "",
        fees: "",
        category: "",
        status: "Active",
      });
    }
  }, [selectedCourse, isEditModalOpen, isAddModalOpen]);

  // ============================================
  // LIFECYCLE HOOKS
  // ============================================

  // Fetch data on mount
  useEffect(() => {
    fetchCourses(1);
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

  // Handle category filter
  const handleCategoryFilter = (category) => {
    applyFilters({ category });
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedCourses.length === 0) return;
    if (
      confirm(
        `Are you sure you want to delete ${selectedCourses.length} courses?`,
      )
    ) {
      try {
        await bulkDeleteCourses(selectedCourses);
      } catch (error) {
        console.error("Bulk delete failed:", error);
      }
    }
  };

  // Handle view course
  const handleViewCourse = (course) => {
    setViewingCourse(course);
    openViewModal();
  };

  // Handle edit course
  const handleEditCourse = (course) => {
    openEditModal(course);
  };

  // Handle delete course
  const handleDeleteCourse = async (course) => {
    if (confirm(`Are you sure you want to delete ${course.name}?`)) {
      try {
        await deleteCourse(course.id);
      } catch (error) {
        console.error("Delete failed:", error);
      }
    }
  };

  // Handle refresh
  const handleRefresh = () => {
    refreshData();
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        fees: formData.fees ? parseFloat(formData.fees) : null,
      };
      if (isEditModalOpen && selectedCourse) {
        await updateCourse(selectedCourse.id, payload);
      } else {
        await createCourse(payload);
      }
      setFormData({
        name: "",
        code: "",
        description: "",
        duration: "",
        fees: "",
        category: "",
        status: "Active",
      });
    } catch (error) {
      console.error("Submit failed:", error);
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

  // Format currency
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return "N/A";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Status badge component
  const StatusBadge = ({ status }) => {
    const statusStyles = {
      Active: "bg-green-100 text-green-800",
      Inactive: "bg-gray-100 text-gray-800",
    };

    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
          statusStyles[status] || "bg-gray-100 text-gray-800"
        }`}
      >
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Course Management (HR)
          </h1>
          <p className="text-gray-600 mt-1">Manage and track all courses and programs</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleRefresh}
            className="btn-secondary flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 text-gray-700 font-medium"
            disabled={isLoading}
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            onClick={openAddModal}
            className="btn-primary flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-md transition-all"
          >
            <Plus size={20} />
            Add Course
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
            onClick={clearError}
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
            onClick={clearError}
            className="text-orange-600 hover:text-orange-800"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnalyticsCard
          title="Total Courses"
          value={stats.total}
          icon={<BookOpen size={28} />}
          color="blue"
        />

        <AnalyticsCard
          title="Active Courses"
          value={stats.active}
          icon={<CheckCircle size={28} />}
          color="green"
        />

        <AnalyticsCard
          title="Inactive Courses"
          value={stats.inactive}
          icon={<AlertCircle size={28} />}
          color="orange"
        />
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search by name, code, or description..."
              value={filters.search}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
              className={`btn-secondary flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-300 ${
                filters.showFilters ? "bg-gray-100" : "bg-white"
              }`}
            >
              <Filter size={18} />
              Filters
            </button>

            {/* View Mode Switcher */}
            <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-2 transition-colors ${
                  viewMode === "grid"
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
                title="Card View"
              >
                <Grid size={20} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`p-2 border-l border-gray-200 transition-colors ${
                  viewMode === "list"
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
                title="Table View"
              >
                <List size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        {filters.showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap gap-2">
              {["All", "Active", "Inactive"].map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusFilter(status)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filters.status === status
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {status}
                </button>
              ))}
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



      {/* Courses Content */}
      <div className={`${viewMode === "list" ? "bg-white p-6 rounded-2xl border border-gray-100 shadow-sm" : ""}`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Courses ({pagination.total})
          </h2>

        </div>

        {isLoading && courses.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No courses found</p>
            <p className="text-gray-400 text-sm mt-2">
              {filters.search || filters.status !== "All"
                ? "Try adjusting your search or filters"
                : "Add your first course to get started"}
            </p>
          </div>
        ) : (
          <>
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className="relative bg-white rounded-2xl border border-gray-100 shadow-sm transition-all duration-200 hover:shadow-md p-6 flex flex-col justify-between"
                  >

                    <div className="space-y-4">
                      {/* Category & Status */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                          {course.category || "General"}
                        </span>
                        <StatusBadge status={course.status} />
                      </div>

                      {/* Title & Code */}
                      <div>
                        <h3 className="text-lg font-bold text-gray-900 line-clamp-1 pr-6" title={course.name}>
                          {course.name}
                        </h3>
                        <p className="text-xs font-mono font-bold text-blue-700 mt-1">
                          {course.code}
                        </p>
                      </div>

                      {/* Description */}
                      <p className="text-sm text-gray-600 line-clamp-2 min-h-[40px]">
                        {course.description || "No description provided."}
                      </p>

                      {/* Divider */}
                      <div className="border-t border-gray-100 my-2" />

                      {/* Stats (Duration & Fees) */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-400 text-xs">Duration</p>
                          <p className="font-semibold text-gray-850 mt-0.5">
                            {course.duration || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400 text-xs">Course Fees</p>
                          <p className="font-bold text-blue-600 mt-0.5">
                            {formatCurrency(course.fees)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t border-gray-100">
                      <button
                        className="p-2 hover:bg-blue-50 rounded-lg transition-colors group"
                        title="View Details"
                        onClick={() => handleViewCourse(course)}
                      >
                        <Eye
                          size={18}
                          className="text-gray-600 group-hover:text-blue-600"
                        />
                      </button>
                      <button
                        className="p-2 hover:bg-yellow-50 rounded-lg transition-colors group"
                        title="Edit"
                        onClick={() => handleEditCourse(course)}
                      >
                        <Edit2
                          size={18}
                          className="text-gray-600 group-hover:text-yellow-600"
                        />
                      </button>
                      <button
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors group"
                        title="Delete"
                        onClick={() => handleDeleteCourse(course)}
                        disabled={isDeleting}
                      >
                        <Trash2
                          size={18}
                          className="text-gray-600 group-hover:text-red-600"
                        />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-gray-200">

                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                        Code
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                        Name
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                        Category
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                        Duration
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                        Fees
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
                    {courses.map((course) => (
                      <tr
                        key={course.id}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                      >
                        <td className="py-3 px-4">
                          <span className="font-mono text-sm font-bold text-blue-700">
                            {course.code}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-gray-900">
                              {course.name}
                            </p>
                            <p className="text-sm text-gray-500 truncate max-w-xs">
                              {course.description}
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-700">
                          {course.category || "N/A"}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-700">
                          {course.duration || "N/A"}
                        </td>
                        <td className="py-3 px-4 text-sm font-semibold text-gray-900">
                          {formatCurrency(course.fees)}
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={course.status} />
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              className="p-2 hover:bg-blue-50 rounded-lg transition-colors group"
                              title="View Details"
                              onClick={() => handleViewCourse(course)}
                            >
                              <Eye
                                size={18}
                                className="text-gray-600 group-hover:text-blue-600"
                              />
                            </button>
                            <button
                              className="p-2 hover:bg-yellow-50 rounded-lg transition-colors group"
                              title="Edit"
                              onClick={() => handleEditCourse(course)}
                            >
                              <Edit2
                                size={18}
                                className="text-gray-600 group-hover:text-yellow-600"
                              />
                            </button>
                            <button
                              className="p-2 hover:bg-red-50 rounded-lg transition-colors group"
                              title="Delete"
                              onClick={() => handleDeleteCourse(course)}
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
                    ))}
                  </tbody>
                </table>
              </div>
            )}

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
                    className="btn-secondary disabled:opacity-50 px-4 py-2 border border-gray-300 rounded-xl"
                  >
                    Previous
                  </button>
                  <button
                    onClick={nextPage}
                    disabled={
                      pagination.page === pagination.totalPages || isLoading
                    }
                    className="btn-secondary disabled:opacity-50 px-4 py-2 border border-gray-300 rounded-xl"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add/Edit Course Modal */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={() => {
              if (isAddModalOpen) closeAddModal();
              if (isEditModalOpen) closeEditModal();
            }}
          />

          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto z-10">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">
                {isEditModalOpen ? "Edit Course" : "Add New Course"}
              </h2>
              <button
                onClick={() => {
                  if (isAddModalOpen) closeAddModal();
                  if (isEditModalOpen) closeEditModal();
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={24} className="text-gray-500" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="e.g., Full Stack Web Development"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono"
                  placeholder="e.g., FSWD-2024"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  rows={3}
                  placeholder="Brief description of the course..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) =>
                      setFormData({ ...formData, duration: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    placeholder="e.g., 6 Months"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fees (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.fees}
                    onChange={(e) =>
                      setFormData({ ...formData, fees: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    placeholder="e.g., 25000"
                    min="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    placeholder="e.g., Development"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Form Footer */}
              <div className="pt-4 border-t border-gray-200 flex gap-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-md transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  ) : isEditModalOpen ? (
                    "Update Course"
                  ) : (
                    "Create Course"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (isAddModalOpen) closeAddModal();
                    if (isEditModalOpen) closeEditModal();
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Course Modal */}
      {isViewModalOpen && viewingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={closeViewModal}
          />

          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto z-10">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">
                Course Details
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
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {viewingCourse.name}
                  </h3>
                  <p className="text-blue-700 font-mono text-lg">
                    {viewingCourse.code}
                  </p>
                </div>
                <StatusBadge status={viewingCourse.status} />
              </div>

              {viewingCourse.description && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-700">{viewingCourse.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Category
                  </label>
                  <p className="text-gray-900 mt-1">
                    {viewingCourse.category || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Duration
                  </label>
                  <p className="text-gray-900 mt-1">
                    {viewingCourse.duration || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Fees
                  </label>
                  <p className="text-gray-900 font-semibold mt-1">
                    {formatCurrency(viewingCourse.fees)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Created On
                  </label>
                  <p className="text-gray-900 mt-1">
                    {formatDate(viewingCourse.createdAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex gap-2">
              <button
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-md transition-all"
                onClick={() => {
                  closeViewModal();
                  handleEditCourse(viewingCourse);
                }}
              >
                <Edit2 size={18} className="inline mr-2" />
                Edit Course
              </button>
              <button
                onClick={closeViewModal}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
