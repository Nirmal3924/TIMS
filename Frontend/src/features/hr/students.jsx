"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Users,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import useStudentStore from "@/store/studentStore";

export default function HRStudentsPage() {
  const {
    students,
    isLoading,
    isSubmitting,
    isDeleting,
    error,
    submitError,
    pagination,
    filters,
    stats,
    fetchStudents,
    fetchStats,
    createStudent,
    updateStudent,
    deleteStudent,
    applyFilters,
    resetFilters,
    clearError,
  } = useStudentStore();

  const [mounted, setMounted] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Form Fields State
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    college: "",
    course: "",
    batch: "",
    joiningDate: "",
    status: "Active",
  });

  const courses = [
    "Full Stack Development",
    "Data Science",
    "UI/UX Design",
    "Mobile App Development",
    "Cloud Computing",
    "Cyber Security",
    "Machine Learning",
    "DevOps",
  ];

  const batches = [
    "BATCH-2025-01",
    "BATCH-2025-02",
    "BATCH-2025-03",
    "BATCH-2025-04",
    "BATCH-2025-05",
  ];

  useEffect(() => {
    setMounted(true);
    fetchStudents(1);
    fetchStats();
  }, []);

  if (!mounted) return null;

  const handleRefresh = async () => {
    await fetchStudents(pagination.page);
    await fetchStats();
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    applyFilters({ search: query });
  };

  const handleStatusFilterChange = (status) => {
    applyFilters({ status });
  };

  const handleCourseFilterChange = (e) => {
    applyFilters({ course: e.target.value });
  };

  const handleBatchFilterChange = (e) => {
    applyFilters({ batch: e.target.value });
  };

  const openAdd = () => {
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      college: "",
      course: "",
      batch: "",
      joiningDate: new Date().toISOString().split("T")[0],
      status: "Active",
    });
    setIsAddModalOpen(true);
  };

  const openEdit = (student) => {
    setSelectedStudent(student);
    setFormData({
      fullName: student.fullName || "",
      email: student.email || "",
      phone: student.phone || "",
      college: student.college || "",
      course: student.course || "",
      batch: student.batch || "",
      joiningDate: student.joiningDate
        ? new Date(student.joiningDate).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0],
      status: student.status || "Active",
    });
    setIsEditModalOpen(true);
  };

  const openView = (student) => {
    setSelectedStudent(student);
    setIsViewModalOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      await createStudent({
        ...formData,
        joiningDate: new Date(formData.joiningDate),
      });
      setIsAddModalOpen(false);
      setSuccessMessage("Student registered successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);
      fetchStats();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateStudent(selectedStudent.id, {
        ...formData,
        joiningDate: new Date(formData.joiningDate),
      });
      setIsEditModalOpen(false);
      setSelectedStudent(null);
      setSuccessMessage("Student updated successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);
      fetchStats();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (student) => {
    if (confirm(`Are you sure you want to permanently delete student ${student.fullName}?`)) {
      try {
        await deleteStudent(student.id);
        setSuccessMessage("Student deleted successfully.");
        setTimeout(() => setSuccessMessage(null), 3000);
        fetchStats();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 to-indigo-950 p-6 rounded-3xl border border-slate-800 shadow-xl">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Sparkles className="text-pink-500" size={24} />
            Student Management Engine
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Register, allocate, and filter student records in the centralized database.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            className="p-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-2xl transition-colors shadow-lg"
            title="Reload from Server"
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-5 py-3 bg-pink-600 hover:bg-pink-500 text-white font-bold text-sm rounded-2xl transition-all shadow-lg shadow-pink-600/20 active:scale-95"
          >
            <Plus size={18} />
            Register Student
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-2xl flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <button onClick={clearError} className="text-rose-400 hover:text-white">
            <X size={16} />
          </button>
        </div>
      )}
      {submitError && (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 px-4 py-3 rounded-2xl flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            <span>{submitError}</span>
          </div>
          <button onClick={clearError} className="text-amber-400 hover:text-white">
            <X size={16} />
          </button>
        </div>
      )}
      {successMessage && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-2xl flex items-center gap-2 text-sm">
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Filter and Search Panel */}
      <div className="bg-white/80 backdrop-blur-md p-5 border border-slate-100 rounded-3xl shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by ID, name, email, or college..."
              value={filters.search}
              onChange={handleSearchChange}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter size={14} className="text-slate-400" />
              <select
                value={filters.course || ""}
                onChange={handleCourseFilterChange}
                className="bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-3 text-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500/20"
              >
                <option value="">All Courses</option>
                {courses.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={filters.batch || ""}
              onChange={handleBatchFilterChange}
              className="bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-3 text-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500/20"
            >
              <option value="">All Batches</option>
              {batches.map((batch) => (
                <option key={batch} value={batch}>
                  {batch}
                </option>
              ))}
            </select>

            <button
              onClick={resetFilters}
              className="text-pink-600 hover:text-pink-700 text-xs font-bold px-3 py-2 hover:bg-pink-50 rounded-xl transition"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Status Quick Filter Buttons */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          {["All", "Active", "Inactive", "Completed"].map((status) => (
            <button
              key={status}
              onClick={() => handleStatusFilterChange(status)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                filters.status === status
                  ? "bg-pink-600 text-white shadow-sm"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Student List Table */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <RefreshCw className="animate-spin text-pink-500" size={32} />
            <p className="text-slate-400 text-xs font-medium">Syncing student database...</p>
          </div>
        ) : !students || students.length === 0 ? (
          <div className="text-center py-24">
            <Users size={48} className="mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500 font-bold text-lg">No Student Records Found</p>
            <p className="text-slate-400 text-xs mt-1">Try updating your filters or registering a new student.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-bold text-xs uppercase tracking-wider">
                  <th className="p-4">Student ID</th>
                  <th className="p-4">Name & Email</th>
                  <th className="p-4">Course</th>
                  <th className="p-4">Batch</th>
                  <th className="p-4">Joining Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                {students.map((student) => (
                  <tr
                    key={student.id}
                    onClick={() => openView(student)}
                    className="hover:bg-slate-50/40 cursor-pointer transition-colors"
                  >
                    <td className="p-4 font-mono font-bold text-pink-600 text-xs">
                      {student.studentId || student.id.slice(0, 8)}
                    </td>
                    <td className="p-4">
                      <div>
                        <div className="font-bold text-slate-900">{student.fullName}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{student.email} • {student.phone}</div>
                      </div>
                    </td>
                    <td className="p-4 text-xs font-semibold text-slate-800">
                      {student.course}
                    </td>
                    <td className="p-4 font-mono text-xs text-slate-500">
                      {student.batch}
                    </td>
                    <td className="p-4 text-xs text-slate-500">
                      {formatDate(student.joiningDate)}
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        student.status === "Active"
                          ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                          : student.status === "Inactive"
                          ? "bg-slate-100 text-slate-500 border-slate-200"
                          : "bg-blue-50 text-blue-600 border-blue-100"
                      }`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openView(student)}
                          className="p-2 hover:bg-slate-50 hover:text-blue-500 text-slate-400 rounded-xl transition"
                          title="View Profile"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => openEdit(student)}
                          className="p-2 hover:bg-slate-50 hover:text-amber-500 text-slate-400 rounded-xl transition"
                          title="Edit Details"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(student)}
                          className="p-2 hover:bg-slate-50 hover:text-rose-500 text-slate-400 rounded-xl transition"
                          title="Delete Student"
                          disabled={isDeleting}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-400">
              Showing page {pagination.page} of {pagination.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={pagination.page === 1 || isLoading}
                onClick={() => fetchStudents(pagination.page - 1)}
                className="p-2 border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                disabled={pagination.page === pagination.totalPages || isLoading}
                onClick={() => fetchStudents(pagination.page + 1)}
                className="p-2 border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Details Modal */}
      {isViewModalOpen && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={() => setIsViewModalOpen(false)} />
          <div className="relative bg-white w-full max-w-lg rounded-3xl border border-slate-100 shadow-2xl p-6 text-slate-700 animate-in fade-in-50 duration-200">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="font-mono text-xs text-pink-600 font-bold">
                  {selectedStudent.studentId || selectedStudent.id.slice(0, 8)}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">{selectedStudent.fullName}</h3>
              </div>
              <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-xl">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 font-bold block mb-1">Course</span>
                  <span className="text-sm font-bold text-slate-800">{selectedStudent.course}</span>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 font-bold block mb-1">Batch</span>
                  <span className="text-sm font-bold text-slate-800 font-mono">{selectedStudent.batch}</span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Email:</span>
                  <span className="text-slate-800 font-bold">{selectedStudent.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Phone:</span>
                  <span className="text-slate-800 font-bold">{selectedStudent.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">College:</span>
                  <span className="text-slate-800 font-bold">{selectedStudent.college}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Joining Date:</span>
                  <span className="text-slate-800 font-bold">{formatDate(selectedStudent.joiningDate)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-semibold">Status:</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    selectedStudent.status === "Active"
                      ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                      : "bg-slate-100 text-slate-500 border-slate-200"
                  }`}>
                    {selectedStudent.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex gap-3">
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  openEdit(selectedStudent);
                }}
                className="flex-1 py-3 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-2xl transition"
              >
                Edit details
              </button>
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="flex-1 py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl font-bold transition text-slate-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add & Edit Form Modal */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
            onClick={() => {
              setIsAddModalOpen(false);
              setIsEditModalOpen(false);
            }}
          />
          <div className="relative bg-white w-full max-w-lg rounded-3xl border border-slate-100 shadow-2xl overflow-hidden text-slate-700 animate-in fade-in-50 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900">
                {isAddModalOpen ? "Register New Student" : "Modify Student details"}
              </h3>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setIsEditModalOpen(false);
                }}
                className="text-slate-400 hover:text-slate-650 p-1"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={isAddModalOpen ? handleAddSubmit : handleEditSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 font-bold mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleFormChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Email Address *</label>
                  <input
                    type="email"
                    required
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Phone Number *</label>
                  <input
                    type="text"
                    required
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1.5">College Name *</label>
                <input
                  type="text"
                  required
                  name="college"
                  value={formData.college}
                  onChange={handleFormChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Course *</label>
                  <select
                    required
                    name="course"
                    value={formData.course}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                  >
                    <option value="">Select Course</option>
                    {courses.map((course) => (
                      <option key={course} value={course}>
                        {course}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Batch *</label>
                  <select
                    required
                    name="batch"
                    value={formData.batch}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                  >
                    <option value="">Select Batch</option>
                    {batches.map((batch) => (
                      <option key={batch} value={batch}>
                        {batch}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Joining Date *</label>
                  <input
                    type="date"
                    required
                    name="joiningDate"
                    value={formData.joiningDate}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Status *</label>
                  <select
                    required
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-2xl transition disabled:opacity-50"
                >
                  {isSubmitting ? "Processing..." : isAddModalOpen ? "Commit Record" : "Save Updates"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setIsEditModalOpen(false);
                  }}
                  className="flex-1 py-3 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600 font-bold rounded-2xl transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
