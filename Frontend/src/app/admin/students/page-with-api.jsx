"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Filter, Eye, Edit2, Trash2, X } from "lucide-react";
import studentService from "@/services/student.service";
import AddStudentModal from "@/shared/components/modals/AddStudentModal";

export default function StudentsPageWithAPI() {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    completed: 0,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch students from API
  const fetchStudents = async (page = 1, search = "", status = "") => {
    try {
      setLoading(true);
      setError(null);
      const result = await studentService.getAllStudents(
        page,
        10,
        search,
        status,
      );
      setStudents(result.data);
      setPagination(result.pagination);
    } catch (err) {
      setError(err.message || "Failed to fetch students");
      console.error("Error fetching students:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch statistics
  const fetchStats = async () => {
    try {
      const result = await studentService.getStudentStats();
      setStats(result.data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  // Load data on mount and when filters change
  useEffect(() => {
    fetchStudents(pagination.page, searchQuery, statusFilter);
    fetchStats();
  }, [pagination.page, searchQuery, statusFilter]);

  // Handle search with debounce
  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  // Handle status filter
  const handleStatusFilter = (status) => {
    setStatusFilter(status);
  };

  // Handle adding new student
  const handleAddStudent = async (studentData) => {
    try {
      await studentService.createStudent(studentData);
      setIsModalOpen(false);
      // Refresh the list
      fetchStudents(pagination.page, searchQuery, statusFilter);
      fetchStats();
    } catch (err) {
      setError(err.message || "Failed to create student");
      console.error("Error creating student:", err);
    }
  };

  // Handle delete student
  const handleDeleteStudent = async (id) => {
    if (!confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      await studentService.deleteStudent(id);
      // Refresh the list
      fetchStudents(pagination.page, searchQuery, statusFilter);
      fetchStats();
    } catch (err) {
      setError(err.message || "Failed to delete student");
      console.error("Error deleting student:", err);
    }
  };

  // Format date
  const formatDate = (dateString) => {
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

  if (loading && students.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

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
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center gap-2 self-start"
        >
          <Plus size={20} />
          Add Student
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
          {error}
          <button onClick={() => setError(null)} className="ml-4 underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-sm text-gray-600">Total Students</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Active</p>
          <p className="text-3xl font-bold text-green-600 mt-2">
            {stats.active}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Completed</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">
            {stats.completed}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600">Inactive</p>
          <p className="text-3xl font-bold text-gray-600 mt-2">
            {stats.inactive}
          </p>
        </div>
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
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="input-field pl-10"
            />

            {searchQuery && (
              <button
                onClick={() => handleSearch("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2"
              >
                <X size={18} className="text-gray-400 hover:text-gray-600" />
              </button>
            )}
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 ${
              showFilters ? "bg-gray-300" : ""
            }`}
          >
            <Filter size={18} />
            Filters
          </button>
        </div>

        {/* Status Filter Options */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap gap-2">
              {["All", "Active", "Inactive", "Completed"].map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusFilter(status)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    statusFilter === status
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Students Table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Students ({pagination.total})
          </h2>
        </div>

        {students.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No students found</p>
            <p className="text-gray-400 text-sm mt-2">
              {searchQuery || statusFilter !== "All"
                ? "Try adjusting your search or filters"
                : "Add your first student to get started"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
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
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="py-3 px-4">
                      <span className="font-mono text-sm font-medium text-gray-900">
                        {student.studentId}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-gray-900">
                          {student.fullName}
                        </p>
                        <p className="text-sm text-gray-500">{student.email}</p>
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
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          className="p-2 hover:bg-blue-50 rounded-lg transition-colors group"
                          title="View Details"
                        >
                          <Eye
                            size={18}
                            className="text-gray-600 group-hover:text-blue-600"
                          />
                        </button>
                        <button
                          className="p-2 hover:bg-yellow-50 rounded-lg transition-colors group"
                          title="Edit"
                        >
                          <Edit2
                            size={18}
                            className="text-gray-600 group-hover:text-yellow-600"
                          />
                        </button>
                        <button
                          className="p-2 hover:bg-red-50 rounded-lg transition-colors group"
                          title="Delete"
                          onClick={() => handleDeleteStudent(student.id)}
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
              {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
              of {pagination.total} results
            </p>
            <div className="flex gap-2">
              <button
                onClick={() =>
                  fetchStudents(pagination.page - 1, searchQuery, statusFilter)
                }
                disabled={pagination.page === 1}
                className="btn-secondary disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() =>
                  fetchStudents(pagination.page + 1, searchQuery, statusFilter)
                }
                disabled={pagination.page === pagination.totalPages}
                className="btn-secondary disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Student Modal */}
      <AddStudentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddStudent}
      />
    </div>
  );
}
