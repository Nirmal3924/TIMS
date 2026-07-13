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
} from "lucide-react";
import useCourseStore from "@/store/courseStore";
import AnalyticsCard from "@/shared/components/dashboard/AnalyticsCard";
import TrainerService from "@/services/trainer.service";

export default function CoursesPage() {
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
  const [trainers, setTrainers] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    duration: "",
    fees: "",
    status: "Active",
    imageUrl: "",
    technologies: "",
    modules: "",
    modulesList: [{ name: "", description: "" }],
    learningOutcomes: "",
    prerequisites: "",
    trainerId: "",
    projectTitle: "",
    projectDescription: "",
    projectTechnology: "",
    projectsList: [{ title: "", technology: "", description: "" }],
    batchStartDate: "",
    batchEndDate: "",
    batchTiming: "",
    batchDaysOfWeek: "",
    batchRoomNumber: "",
  });

  // Reset form when modal opens/closes
  useEffect(() => {
    if (selectedCourse && isEditModalOpen) {
      let initialModulesList = [];
      if (selectedCourse.modules) {
        const trimmed = selectedCourse.modules.trim();
        if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
          try {
            initialModulesList = JSON.parse(trimmed).map(m => ({
              name: m.name || m.title || "",
              description: m.description || m.content || ""
            }));
          } catch(e) {
            initialModulesList = selectedCourse.modules.split(",").map(m => ({ name: m.trim(), description: "" }));
          }
        } else {
          initialModulesList = selectedCourse.modules.split(",").map(m => ({ name: m.trim(), description: "" }));
        }
      }
      
      const initialProjectsList = selectedCourse.projects && selectedCourse.projects.length > 0 
        ? selectedCourse.projects.map(p => ({
            title: p.title || "",
            technology: p.technology || "",
            description: p.description || ""
          }))
        : [];

      setFormData({
        name: selectedCourse.name || "",
        code: selectedCourse.code || "",
        description: selectedCourse.description || "",
        duration: selectedCourse.duration || "",
        fees: selectedCourse.fees?.toString() || "",
        status: selectedCourse.status || "Active",
        imageUrl: selectedCourse.imageUrl || "",
        technologies: selectedCourse.technologies || "",
        modules: selectedCourse.modules || "",
        modulesList: initialModulesList.length > 0 ? initialModulesList : [{ name: "", description: "" }],
        learningOutcomes: selectedCourse.learningOutcomes || "",
        prerequisites: selectedCourse.prerequisites || "",
        trainerId: selectedCourse.batches?.[0]?.trainerId || "",
        projectTitle: selectedCourse.projects?.[0]?.title || "",
        projectDescription: selectedCourse.projects?.[0]?.description || "",
        projectTechnology: selectedCourse.projects?.[0]?.technology || "",
        projectsList: initialProjectsList.length > 0 ? initialProjectsList : [{ title: "", technology: "", description: "" }],
        batchStartDate: selectedCourse.batches?.[0]?.startDate ? new Date(selectedCourse.batches[0].startDate).toISOString().substring(0, 10) : "",
        batchEndDate: selectedCourse.batches?.[0]?.endDate ? new Date(selectedCourse.batches[0].endDate).toISOString().substring(0, 10) : "",
        batchTiming: selectedCourse.batches?.[0]?.timing || "",
        batchDaysOfWeek: selectedCourse.batches?.[0]?.daysOfWeek || "",
        batchRoomNumber: selectedCourse.batches?.[0]?.roomNumber || "",
      });
    } else {
      setFormData({
        name: "",
        code: "",
        description: "",
        duration: "",
        fees: "",
        status: "Active",
        imageUrl: "",
        technologies: "",
        modules: "",
        modulesList: [{ name: "", description: "" }],
        learningOutcomes: "",
        prerequisites: "",
        trainerId: "",
        projectTitle: "",
        projectDescription: "",
        projectTechnology: "",
        projectsList: [{ title: "", technology: "", description: "" }],
        batchStartDate: "",
        batchEndDate: "",
        batchTiming: "",
        batchDaysOfWeek: "",
        batchRoomNumber: "",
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
    
    // Load trainers list
    const loadTrainers = async () => {
      try {
        const res = await TrainerService.getAllTrainers();
        if (res?.success && res?.data) {
          setTrainers(res.data);
        }
      } catch (err) {
        console.error("Failed to load trainers:", err);
      }
    };
    loadTrainers();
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

  // Dynamic Modules List Handlers
  const handleAddModule = () => {
    setFormData(prev => ({
      ...prev,
      modulesList: [...prev.modulesList, { name: "", description: "" }]
    }));
  };

  const handleRemoveModule = (index) => {
    setFormData(prev => {
      const newList = [...prev.modulesList];
      newList.splice(index, 1);
      return {
        ...prev,
        modulesList: newList.length > 0 ? newList : [{ name: "", description: "" }]
      };
    });
  };

  const handleModuleChange = (index, field, value) => {
    setFormData(prev => {
      const newList = [...prev.modulesList];
      newList[index] = { ...newList[index], [field]: value };
      return {
        ...prev,
        modulesList: newList
      };
    });
  };

  // Dynamic Projects List Handlers
  const handleAddProject = () => {
    setFormData(prev => ({
      ...prev,
      projectsList: [...prev.projectsList, { title: "", technology: "", description: "" }]
    }));
  };

  const handleRemoveProject = (index) => {
    setFormData(prev => {
      const newList = [...prev.projectsList];
      newList.splice(index, 1);
      return {
        ...prev,
        projectsList: newList.length > 0 ? newList : [{ title: "", technology: "", description: "" }]
      };
    });
  };

  const handleProjectChange = (index, field, value) => {
    setFormData(prev => {
      const newList = [...prev.projectsList];
      newList[index] = { ...newList[index], [field]: value };
      return {
        ...prev,
        projectsList: newList
      };
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const filteredModules = formData.modulesList.filter(m => m.name.trim() !== "");
      const filteredProjects = formData.projectsList.filter(p => p.title.trim() !== "");

      const submitData = {
        ...formData,
        fees: formData.fees ? parseFloat(formData.fees) : null,
        modules: JSON.stringify(filteredModules),
        projects: filteredProjects,
      };
      if (isEditModalOpen && selectedCourse) {
        await updateCourse(selectedCourse.id, submitData);
      } else {
        await createCourse(submitData);
      }
      setFormData({
        name: "",
        code: "",
        description: "",
        duration: "",
        fees: "",
        status: "Active",
        imageUrl: "",
        technologies: "",
        modules: "",
        modulesList: [{ name: "", description: "" }],
        learningOutcomes: "",
        prerequisites: "",
        trainerId: "",
        projectTitle: "",
        projectDescription: "",
        projectTechnology: "",
        projectsList: [{ title: "", technology: "", description: "" }],
        batchStartDate: "",
        batchEndDate: "",
        batchTiming: "",
        batchDaysOfWeek: "",
        batchRoomNumber: "",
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

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Course Management
          </h1>
          <p className="text-gray-600 mt-1">Manage and track all courses</p>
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
              placeholder="Search by name, code, or description..."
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
              onClick={() => alert("CSV export coming soon!")}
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

      {/* Bulk Actions Bar */}
      {selectedCourses.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <p className="text-blue-800 font-medium">
            {selectedCourses.length} course
            {selectedCourses.length > 1 ? "s" : ""} selected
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

      {/* Courses Table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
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
                      Code
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Name
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Duration
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Fees
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Batches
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
                      className={`border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 ${
                        selectedCourses.includes(course.id) ? "bg-blue-50" : ""
                      }`}
                    >
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={selectedCourses.includes(course.id)}
                          onChange={() => toggleCourseSelection(course.id)}
                          className="w-4 h-4 rounded border-gray-300"
                        />
                      </td>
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
                        {course.duration || "N/A"}
                      </td>
                      <td className="py-3 px-4 text-sm font-semibold text-gray-900">
                        {formatCurrency(course.fees)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {course.batches?.length || 0}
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

          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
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
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              
              {/* SECTION: GENERAL COURSE INFORMATION */}
              <div className="border border-gray-100 rounded-xl p-4 bg-slate-50/50 space-y-4">
                <h3 className="font-semibold text-gray-900 text-sm border-b pb-2">General Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Course Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="input-field text-sm"
                      placeholder="e.g., Full Stack Web Development"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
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
                      className="input-field font-mono text-sm"
                      placeholder="e.g., FSWD-2024"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="input-field text-sm"
                    rows={2}
                    placeholder="Brief description of the course..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) =>
                        setFormData({ ...formData, duration: e.target.value })
                      }
                      className="input-field text-sm"
                      placeholder="e.g., 6 Months"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Fees (₹)
                    </label>
                    <input
                      type="number"
                      value={formData.fees}
                      onChange={(e) =>
                        setFormData({ ...formData, fees: e.target.value })
                      }
                      className="input-field text-sm"
                      placeholder="e.g., 25000"
                      min="0"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value })
                      }
                      className="input-field text-sm"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Image URL
                  </label>
                  <input
                    type="text"
                    value={formData.imageUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, imageUrl: e.target.value })
                    }
                    className="input-field text-sm"
                    placeholder="e.g., https://example.com/image.jpg"
                  />
                </div>
              </div>

              {/* SECTION: ACADEMIC DETAILS */}
              <div className="border border-gray-100 rounded-xl p-4 bg-slate-50/50 space-y-4">
                <h3 className="font-semibold text-gray-900 text-sm border-b pb-2">Academic Curriculum & Outcomes</h3>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Technologies Covered (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formData.technologies}
                    onChange={(e) =>
                      setFormData({ ...formData, technologies: e.target.value })
                    }
                    className="input-field text-sm"
                    placeholder="e.g., React, Node.js, Express, PostgreSQL"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-medium text-gray-700">
                      Course Modules (Dynamic List)
                    </label>
                    <button
                      type="button"
                      onClick={handleAddModule}
                      className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <Plus size={14} /> Add Module
                    </button>
                  </div>
                  
                  {formData.modulesList && formData.modulesList.map((mod, idx) => (
                    <div key={idx} className="flex gap-2 items-start border border-gray-200 p-3 rounded-lg bg-white relative group">
                      <div className="flex-1 grid grid-cols-1 gap-2">
                        <input
                          type="text"
                          value={mod.name}
                          onChange={(e) => handleModuleChange(idx, "name", e.target.value)}
                          placeholder={`Module ${idx + 1} Title (e.g., HTML & CSS)`}
                          className="input-field text-xs py-1"
                          required
                        />
                        <textarea
                          value={mod.description}
                          onChange={(e) => handleModuleChange(idx, "description", e.target.value)}
                          placeholder="Module Content / Description..."
                          className="input-field text-xs py-1"
                          rows={2}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveModule(idx)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors self-center"
                        title="Remove Module"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Learning Outcomes (Comma-separated or lines)
                  </label>
                  <textarea
                    value={formData.learningOutcomes}
                    onChange={(e) =>
                      setFormData({ ...formData, learningOutcomes: e.target.value })
                    }
                    className="input-field text-sm"
                    rows={2}
                    placeholder="e.g., Build premium frontend apps, Design relational database tables"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Prerequisites
                  </label>
                  <textarea
                    value={formData.prerequisites}
                    onChange={(e) =>
                      setFormData({ ...formData, prerequisites: e.target.value })
                    }
                    className="input-field text-sm"
                    rows={2}
                    placeholder="e.g., Basic programming concepts, understanding of web operations"
                  />
                </div>
              </div>

              {/* SECTION: EXPERT TRAINER & UPCOMING BATCH */}
              <div className="border border-gray-100 rounded-xl p-4 bg-slate-50/50 space-y-4">
                <h3 className="font-semibold text-gray-900 text-sm border-b pb-2">Meet the Expert Trainer & Upcoming Batch</h3>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Select Expert Trainer
                  </label>
                  <select
                    value={formData.trainerId}
                    onChange={(e) =>
                      setFormData({ ...formData, trainerId: e.target.value })
                    }
                    className="input-field text-sm"
                  >
                    <option value="">-- Select Trainer --</option>
                    {trainers.map((trainer) => (
                      <option key={trainer.id} value={trainer.id}>
                        {trainer.fullName} ({trainer.specialization || "Generalist"})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-white border rounded-lg p-3 space-y-3">
                  <h4 className="text-xs font-extrabold text-indigo-650 tracking-wide uppercase">Upcoming Batch Details</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Start Date</label>
                      <input
                        type="date"
                        value={formData.batchStartDate}
                        onChange={(e) => setFormData({ ...formData, batchStartDate: e.target.value })}
                        className="input-field text-xs py-1"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-0.5">End Date</label>
                      <input
                        type="date"
                        value={formData.batchEndDate}
                        onChange={(e) => setFormData({ ...formData, batchEndDate: e.target.value })}
                        className="input-field text-xs py-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Batch Timing</label>
                      <input
                        type="text"
                        value={formData.batchTiming}
                        onChange={(e) => setFormData({ ...formData, batchTiming: e.target.value })}
                        className="input-field text-xs py-1"
                        placeholder="e.g., 9:00 AM - 12:00 PM"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Days of Week</label>
                      <input
                        type="text"
                        value={formData.batchDaysOfWeek}
                        onChange={(e) => setFormData({ ...formData, batchDaysOfWeek: e.target.value })}
                        className="input-field text-xs py-1"
                        placeholder="e.g., Mon,Wed,Fri"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Room Number</label>
                      <input
                        type="text"
                        value={formData.batchRoomNumber}
                        onChange={(e) => setFormData({ ...formData, batchRoomNumber: e.target.value })}
                        className="input-field text-xs py-1"
                        placeholder="e.g., Room 102"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION: PROJECTS INCLUDED */}
              <div className="border border-gray-100 rounded-xl p-4 bg-slate-50/50 space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-semibold text-gray-900 text-sm">Projects Included</h3>
                  <button
                    type="button"
                    onClick={handleAddProject}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    <Plus size={14} /> Add Project
                  </button>
                </div>
                
                {formData.projectsList && formData.projectsList.map((proj, idx) => (
                  <div key={idx} className="border border-gray-200 p-3 rounded-lg bg-white space-y-3 relative">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-indigo-500 uppercase">Project #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveProject(idx)}
                        className="text-xs text-red-500 hover:text-red-700 flex items-center gap-0.5"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Project Title</label>
                      <input
                        type="text"
                        value={proj.title}
                        onChange={(e) => handleProjectChange(idx, "title", e.target.value)}
                        className="input-field text-xs py-1"
                        placeholder="e.g., E-commerce Platform"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Technology Stack</label>
                        <input
                          type="text"
                          value={proj.technology}
                          onChange={(e) => handleProjectChange(idx, "technology", e.target.value)}
                          className="input-field text-xs py-1"
                          placeholder="e.g., Next.js, Tailwind, Prisma"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Description</label>
                        <input
                          type="text"
                          value={proj.description}
                          onChange={(e) => handleProjectChange(idx, "description", e.target.value)}
                          className="input-field text-xs py-1"
                          placeholder="e.g., Build a complete storefront..."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Form Footer */}
              <div className="pt-4 border-t border-gray-200 flex gap-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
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
                  className="btn-secondary flex-1"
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

          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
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
            <div className="p-6 space-y-6">
              
              {/* Core Header Card */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 border-b pb-6">
                {viewingCourse.imageUrl ? (
                  <img
                    src={viewingCourse.imageUrl}
                    alt={viewingCourse.name}
                    className="w-24 h-24 rounded-2xl object-cover border"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 font-extrabold text-2xl">
                    {viewingCourse.code?.substring(0, 2)}
                  </div>
                )}
                <div className="flex-1 text-center sm:text-left space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3 className="text-xl font-bold text-gray-900">
                      {viewingCourse.name}
                    </h3>
                    <StatusBadge status={viewingCourse.status} />
                  </div>
                  <p className="text-blue-700 font-mono text-sm font-black">
                    {viewingCourse.code}
                  </p>
                  <p className="text-xs text-gray-500">
                    Created on {formatDate(viewingCourse.createdAt)}
                  </p>
                </div>
              </div>

              {/* Description Block */}
              {viewingCourse.description && (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <span className="text-[10px] font-black uppercase text-gray-400 block mb-1">Description</span>
                  <p className="text-sm text-gray-700 leading-relaxed">{viewingCourse.description}</p>
                </div>
              )}

              {/* Primary Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="border rounded-xl p-3 bg-slate-50/30">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Duration</label>
                  <p className="text-sm font-black text-gray-800 mt-1">{viewingCourse.duration || "N/A"}</p>
                </div>
                <div className="border rounded-xl p-3 bg-slate-50/30">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Fees</label>
                  <p className="text-sm font-black text-gray-800 mt-1">{formatCurrency(viewingCourse.fees)}</p>
                </div>
                <div className="border rounded-xl p-3 bg-slate-50/30">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Prerequisites</label>
                  <p className="text-xs font-semibold text-gray-700 mt-1 truncate" title={viewingCourse.prerequisites}>
                    {viewingCourse.prerequisites || "None specified"}
                  </p>
                </div>
                <div className="border rounded-xl p-3 bg-slate-50/30">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Batches count</label>
                  <p className="text-sm font-black text-gray-800 mt-1">{viewingCourse.batches?.length || 0}</p>
                </div>
              </div>

              {/* Curriculum detail blocks */}
              <div className="space-y-4">
                {viewingCourse.technologies && (
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-2">Technologies Covered</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {viewingCourse.technologies.split(",").map((tech, idx) => (
                        <span key={idx} className="bg-indigo-50 border border-indigo-100 text-indigo-650 text-xs px-2.5 py-1 rounded-lg font-bold">
                          {tech.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {viewingCourse.modules && (
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-2">Modules</h4>
                    <div className="space-y-2">
                      {(() => {
                        const trimmed = viewingCourse.modules.trim();
                        if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
                          try {
                            const parsed = JSON.parse(trimmed);
                            return parsed.map((mod, idx) => (
                              <div key={idx} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                <h5 className="text-xs font-bold text-gray-900">{mod.name || mod.title}</h5>
                                {mod.description && <p className="text-[11px] text-gray-500 mt-1">{mod.description}</p>}
                              </div>
                            ));
                          } catch (e) {
                            return <p className="text-xs text-gray-700 font-medium leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100">{viewingCourse.modules}</p>;
                          }
                        }
                        return viewingCourse.modules.split(",").map((mod, idx) => (
                          <div key={idx} className="bg-gray-50 p-2 rounded-lg border border-gray-100 text-xs text-gray-700">
                            {mod.trim()}
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                )}

                {/* Projects Included */}
                {viewingCourse.projects && viewingCourse.projects.length > 0 && (
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-2">Projects Included</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {viewingCourse.projects.map((proj, idx) => (
                        <div key={proj.id || idx} className="bg-blue-50/50 border border-blue-100 rounded-xl p-3 space-y-1">
                          <div className="flex justify-between items-center">
                            <h5 className="text-xs font-bold text-gray-900">{proj.title}</h5>
                            {proj.technology && <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">{proj.technology}</span>}
                          </div>
                          {proj.description && <p className="text-[11px] text-gray-500">{proj.description}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {viewingCourse.learningOutcomes && (
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-2">Learning Outcomes</h4>
                    <p className="text-xs text-gray-700 font-medium leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100">
                      {viewingCourse.learningOutcomes}
                    </p>
                  </div>
                )}
              </div>

              {/* Batches & Trainers */}
              {viewingCourse.batches && viewingCourse.batches.length > 0 && (
                <div className="pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-bold text-gray-800 mb-3">
                    Batches & Trainers
                  </h4>
                  <div className="space-y-3">
                    {viewingCourse.batches.map((batch) => (
                      <div
                        key={batch.id}
                        className="bg-indigo-50/30 border border-indigo-100/30 rounded-xl p-3 space-y-2"
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-mono text-sm font-black text-indigo-950">
                            {batch.batchCode}
                          </span>
                          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                            {batch._count?.students || 0} students
                          </span>
                        </div>
                        {batch.trainer && (
                          <div className="flex items-center gap-2 text-xs font-semibold text-gray-600">
                            <span>Trainer:</span>
                            <span className="text-gray-900 font-bold">{batch.trainer.fullName}</span>
                            <span className="text-gray-400">|</span>
                            <span>{batch.timing || "No timing"}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex gap-2">
              <button
                className="btn-primary flex-1"
                onClick={() => {
                  closeViewModal();
                  handleEditCourse(viewingCourse);
                }}
              >
                <Edit2 size={18} className="inline mr-2" />
                Edit Course
              </button>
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
