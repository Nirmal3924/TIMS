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
  Upload,
  RefreshCw,
} from "lucide-react";
import useStudentStore from "@/store/studentStore";
import AddStudentModal from "@/shared/components/modals/AddStudentModal";
import AnalyticsCard from "@/shared/components/dashboard/AnalyticsCard";
import { Users, UserCheck, GraduationCap, AlertCircle } from "lucide-react";

export default function StudentsPage() {
  // ============================================
  // STORE STATE & ACTIONS
  // ============================================
  const {
    // Data
    students,
    selectedStudent,
    viewingStudent,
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
    selectedStudents,
    isSelectAll,
    // Modals
    isAddModalOpen,
    isEditModalOpen,
    isViewModalOpen,
    isDeleteModalOpen,
    // API actions
    fetchStudents,
    fetchStats,
    deleteStudent,
    bulkDeleteStudents,
    // Filter actions
    setFilters,
    resetFilters,
    applyFilters,
    // Selection actions
    toggleStudentSelection,
    toggleSelectAll,
    clearSelection,
    // Modal actions
    openAddModal,
    closeAddModal,
    openViewModal,
    closeViewModal,
    setViewingStudent,
    // Utility actions
    clearError,
    refreshData,
    nextPage,
    prevPage,
  } = useStudentStore();

  // ============================================
  // LIFECYCLE HOOKS
  // ============================================

  // Fetch data on mount
  useEffect(() => {
    fetchStudents(1);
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
    if (selectedStudents.length === 0) return;
    if (
      confirm(
        `Are you sure you want to delete ${selectedStudents.length} students?`,
      )
    ) {
      try {
        await bulkDeleteStudents(selectedStudents);
      } catch (error) {
        console.error("Bulk delete failed:", error);
      }
    }
  };

  // Handle view student
  const handleViewStudent = (student) => {
    setViewingStudent(student);
    openViewModal();
  };

  // Handle edit student (placeholder for now)
  const handleEditStudent = (student) => {
    console.log("Edit student:", student);
    // TODO: Open edit modal with student data
  };

  // Handle delete student
  const handleDeleteStudent = async (student) => {
    if (confirm(`Are you sure you want to delete ${student.fullName}?`)) {
      try {
        await deleteStudent(student.id);
      } catch (error) {
        console.error("Delete failed:", error);
      }
    }
  };

  // Handle refresh
  const handleRefresh = () => {
    refreshData();
  };

  // Handle export
  const handleExport = async (format) => {
    try {
      // TODO: Implement export in store
      alert(`${format.toUpperCase()} export coming soon!`);
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  // Handle import
  const handleImport = () => {
    alert("Import feature coming soon!");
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
      Active: "bg-green-100 text-green-800",
      Inactive: "bg-gray-100 text-gray-800",
      Completed: "bg-blue-100 text-blue-800",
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
            Student Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage and track all enrolled students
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
            Add Student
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnalyticsCard
          title="Total Students"
          value={stats?.total ?? 0}
          icon={<Users size={28} />}
          color="blue"
        />

        <AnalyticsCard
          title="Active Students"
          value={stats?.active ?? 0}
          icon={<UserCheck size={28} />}
          color="green"
        />

        <AnalyticsCard
          title="Completed"
          value={stats?.completed ?? 0}
          icon={<GraduationCap size={28} />}
          color="purple"
        />

        <AnalyticsCard
          title="Inactive"
          value={stats?.inactive ?? 0}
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
              placeholder="Search by name, email, ID, or course..."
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
            <button onClick={handleImport} className="btn-secondary text-sm">
              <Upload size={16} className="inline mr-1" />
              Import
            </button>
          </div>
        </div>

        {/* Status Filter Options */}
        {filters.showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap gap-2">
              {["All", "Active", "Inactive", "Completed"].map((status) => (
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
      {selectedStudents.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <p className="text-blue-800 font-medium">
            {selectedStudents.length} student
            {selectedStudents.length > 1 ? "s" : ""} selected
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

      {/* Students Table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Students ({pagination?.total ?? 0})
          </h2>
        </div>

        {isLoading && students.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No students found</p>
            <p className="text-gray-400 text-sm mt-2">
              {filters.search || filters.status !== "All"
                ? "Try adjusting your search or filters"
                : "Add your first student to get started"}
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
                      Student ID
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Name
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Course
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Batch
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Joining Date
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
                  {students.map((student) => (
                    <tr
                      key={student.id}
                      onClick={() => handleViewStudent(student)}
                      className={`border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors duration-150 ${
                        selectedStudents.includes(student.id)
                          ? "bg-blue-50"
                          : ""
                      }`}
                    >
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedStudents.includes(student.id)}
                          onChange={() => toggleStudentSelection(student.id)}
                          className="w-4 h-4 rounded border-gray-300"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono text-sm font-medium text-gray-900">
                          {student.studentId || student.id.slice(0, 8)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium text-gray-900">
                            {student.fullName}
                          </p>
                          <p className="text-sm text-gray-500">
                            {student.email}
                          </p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {student.course}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono text-sm text-gray-700">
                          {student.batch}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {formatDate(student.joiningDate)}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={student.status} />
                      </td>
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-2">
                          <button
                            className="p-2 hover:bg-blue-50 rounded-lg transition-colors group"
                            title="View Details"
                            onClick={() => handleViewStudent(student)}
                          >
                            <Eye
                              size={18}
                              className="text-gray-600 group-hover:text-blue-600"
                            />
                          </button>
                          <button
                            className="p-2 hover:bg-yellow-50 rounded-lg transition-colors group"
                            title="Edit"
                            onClick={() => handleEditStudent(student)}
                          >
                            <Edit2
                              size={18}
                              className="text-gray-600 group-hover:text-yellow-600"
                            />
                          </button>
                          <button
                            className="p-2 hover:bg-red-50 rounded-lg transition-colors group"
                            title="Delete"
                            onClick={() => handleDeleteStudent(student)}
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
            {(pagination?.totalPages ?? 0) > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  Showing{" "}
                  {((pagination?.page ?? 1) - 1) * (pagination?.limit ?? 10) +
                    1}{" "}
                  to{" "}
                  {Math.min(
                    (pagination?.page ?? 1) * (pagination?.limit ?? 10),
                    pagination?.total ?? 0,
                  )}{" "}
                  of {pagination?.total ?? 0} results
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={prevPage}
                    disabled={(pagination?.page ?? 1) === 1 || isLoading}
                    className="btn-secondary disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={nextPage}
                    disabled={
                      (pagination?.page ?? 1) ===
                        (pagination?.totalPages ?? 1) || isLoading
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

      {/* Add Student Modal */}
      <AddStudentModal isOpen={isAddModalOpen} onClose={closeAddModal} />

      {/* View Student Modal */}
      {isViewModalOpen && viewingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={closeViewModal}
          />

          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">
                Student Details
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
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Student ID
                  </label>
                  <p className="text-gray-900 font-mono mt-1">
                    {viewingStudent.studentId || viewingStudent.id.slice(0, 8)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Full Name
                  </label>
                  <p className="text-gray-900 mt-1">
                    {viewingStudent.fullName}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Email
                  </label>
                  <p className="text-gray-900 mt-1">{viewingStudent.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Phone
                  </label>
                  <p className="text-gray-900 mt-1">{viewingStudent.phone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    College
                  </label>
                  <p className="text-gray-900 mt-1">{viewingStudent.college}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Course
                  </label>
                  <p className="text-gray-900 mt-1">{viewingStudent.course}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Batch
                  </label>
                  <p className="text-gray-900 font-mono mt-1">
                    {viewingStudent.batch}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Status
                  </label>
                  <div className="mt-1">
                    <StatusBadge status={viewingStudent.status} />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Joining Date
                  </label>
                  <p className="text-gray-900 mt-1">
                    {formatDate(viewingStudent.joiningDate)}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex gap-2">
              <button
                className="btn-primary flex-1"
                onClick={() => {
                  closeViewModal();
                  handleEditStudent(viewingStudent);
                }}
              >
                <Edit2 size={18} className="inline mr-2" />
                Edit Student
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
