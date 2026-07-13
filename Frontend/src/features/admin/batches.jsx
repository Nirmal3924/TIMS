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
  Calendar,
  Users,
  Clock,
  BookOpen,
  ArrowUpRight,
  TrendingUp,
  Layers,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  User,
  UserPlus,
  UserMinus,
  Check,
} from "lucide-react";
import Link from "next/link";
import useBatchStore from "@/store/batchStore";
import useCourseStore from "@/store/courseStore";
import trainerService from "@/services/trainer.service";
import studentService from "@/services/student.service";

export default function BatchesPage() {
  const {
    batches,
    selectedBatch,
    viewingBatch,
    isLoading,
    isSubmitting,
    isDeleting,
    error,
    submitError,
    pagination,
    filters,
    stats,
    isAddModalOpen,
    isEditModalOpen,
    isViewModalOpen,
    fetchBatches,
    fetchStats,
    createBatch,
    updateBatch,
    deleteBatch,
    setFilters,
    resetFilters,
    applyFilters,
    openAddModal,
    closeAddModal,
    openViewModal,
    closeViewModal,
    setViewingBatch,
    clearError,
    refreshData,
    nextPage,
    prevPage,
    goToPage,
    assignStudents,
    removeStudent,
    updateBatchTrainer,
  } = useBatchStore();

  const { courses, fetchCourses } = useCourseStore();

  // Local state
  const [mounted, setMounted] = useState(false);
  const [trainers, setTrainers] = useState([]);
  const [loadingTrainers, setLoadingTrainers] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);

  // Student search for assignments
  const [studentSearchQuery, setStudentSearchQuery] = useState("");
  const [searchedStudents, setSearchedStudents] = useState([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);

  // Form states for Add/Edit
  const [formData, setFormData] = useState({
    name: "",
    batchCode: "",
    courseId: "",
    trainerId: "",
    startDate: "",
    endDate: "",
    timing: "",
    maxStudents: 30,
    status: "Active",
    description: "",
  });

  const [editId, setEditId] = useState(null);

  // ============================================
  // INITIALIZATION
  // ============================================
  useEffect(() => {
    setMounted(true);
    fetchBatches(1);
    fetchStats();
    fetchCourses(1);
    loadTrainers();
  }, []);

  const loadTrainers = async () => {
    setLoadingTrainers(true);
    try {
      const res = await trainerService.getAllTrainers();
      if (res.success) {
        setTrainers(res.data || []);
      }
    } catch (err) {
      console.error("Failed to load trainers:", err);
    } finally {
      setLoadingTrainers(false);
    }
  };

  // Search students to assign
  useEffect(() => {
    if (!studentSearchQuery) {
      setSearchedStudents([]);
      return;
    }
    const delayDebounce = setTimeout(async () => {
      setLoadingStudents(true);
      try {
        const res = await studentService.getAllStudents(1, 10, studentSearchQuery);
        if (res.success) {
          // Filter out students already in the viewingBatch
          const currentStudentIds = viewingBatch?.students?.map(s => s.id) || [];
          const filtered = (res.data || []).filter(
            student => !currentStudentIds.includes(student.id)
          );
          setSearchedStudents(filtered);
        }
      } catch (err) {
        console.error("Error searching students:", err);
      } finally {
        setLoadingStudents(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [studentSearchQuery, viewingBatch]);

  if (!mounted) return null;

  // ============================================
  // EVENT HANDLERS
  // ============================================
  const handleSearch = (query) => {
    setFilters({ search: query });
    applyFilters({ search: query });
  };

  const handleStatusFilter = (status) => {
    applyFilters({ status: status === "All" ? "" : status });
  };

  const handleCourseFilter = (courseId) => {
    applyFilters({ courseId: courseId === "All" ? "" : courseId });
  };

  const handleOpenAddModal = () => {
    setFormData({
      name: "",
      batchCode: `BTC${Date.now().toString().slice(-6)}`,
      courseId: courses[0]?.id || "",
      trainerId: trainers[0]?.id || "",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      timing: "09:00 AM - 11:00 AM",
      maxStudents: 30,
      status: "Active",
      description: "",
    });
    openAddModal();
  };

  const handleOpenEditModal = (batch) => {
    setEditId(batch.id);
    setFormData({
      name: batch.name || "",
      batchCode: batch.batchCode || "",
      courseId: batch.courseId || "",
      trainerId: batch.trainerId || "",
      startDate: batch.startDate ? batch.startDate.split("T")[0] : "",
      endDate: batch.endDate ? batch.endDate.split("T")[0] : "",
      timing: batch.timing || "",
      maxStudents: batch.maxStudents || 30,
      status: batch.status || "Active",
      description: batch.description || "",
    });
    // Triggers Zustand isEditModalOpen
    useBatchStore.setState({ isEditModalOpen: true, selectedBatch: batch });
  };

  const handleCloseEditModal = () => {
    useBatchStore.setState({ isEditModalOpen: false, selectedBatch: null });
    setEditId(null);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await updateBatch(editId, formData);
        handleCloseEditModal();
      } else {
        await createBatch(formData);
        closeAddModal();
      }
    } catch (err) {
      console.error("Form submission failed:", err);
    }
  };

  const handleDeleteBatch = async (batch) => {
    if (confirm(`Are you sure you want to delete batch ${batch.name || batch.batchCode}?`)) {
      try {
        await deleteBatch(batch.id);
      } catch (err) {
        console.error("Delete failed:", err);
      }
    }
  };

  // Student Assignment Actions
  const handleAssignStudents = async () => {
    if (selectedStudentIds.length === 0 || !viewingBatch) return;
    try {
      await assignStudents(viewingBatch.id, selectedStudentIds);
      // Refresh viewingBatch details in state
      const updated = await useBatchStore.getState().fetchBatchById(viewingBatch.id);
      setViewingBatch(updated);
      setSelectedStudentIds([]);
      setStudentSearchQuery("");
      setSearchedStudents([]);
    } catch (err) {
      console.error("Failed to assign students:", err);
    }
  };

  const handleRemoveStudent = async (studentId) => {
    if (!viewingBatch) return;
    if (confirm("Are you sure you want to remove this student from the batch?")) {
      try {
        await removeStudent(viewingBatch.id, studentId);
        const updated = await useBatchStore.getState().fetchBatchById(viewingBatch.id);
        setViewingBatch(updated);
      } catch (err) {
        console.error("Failed to remove student:", err);
      }
    }
  };

  // Trainer Assignment Action
  const handleTrainerChange = async (trainerId) => {
    if (!viewingBatch) return;
    try {
      await updateBatchTrainer(viewingBatch.id, trainerId);
      const updated = await useBatchStore.getState().fetchBatchById(viewingBatch.id);
      setViewingBatch(updated);
    } catch (err) {
      console.error("Failed to update trainer:", err);
    }
  };

  const handleViewBatchDetails = async (batch) => {
    try {
      const detailed = await useBatchStore.getState().fetchBatchById(batch.id);
      setViewingBatch(detailed);
      openViewModal();
    } catch (err) {
      console.error("Failed to load batch details:", err);
    }
  };

  // Helpers
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getUtilizationPercentage = (current, max) => {
    if (!max || max === 0) return 0;
    return Math.min(100, Math.round((current / max) * 100));
  };

  const getUtilizationColor = (percentage) => {
    if (percentage >= 90) return "text-rose-600 bg-rose-50 border-rose-100";
    if (percentage >= 70) return "text-amber-600 bg-amber-50 border-amber-100";
    return "text-emerald-600 bg-emerald-50 border-emerald-100";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 text-gray-800">
      {/* Header */}
      <div className="px-6 py-8 bg-white/70 backdrop-blur-md border-b border-blue-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Batch Management
            </h1>
            <p className="text-sm font-semibold text-gray-600 mt-2">
              Plan, schedule, and assign students and trainers to learning cohorts
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={refreshData}
              className="p-3 rounded-2xl bg-white border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition shadow-sm"
              disabled={isLoading}
            >
              <RefreshCw size={18} className={isLoading ? "animate-spin text-blue-600" : "text-gray-600"} />
            </button>
            <button
              onClick={handleOpenAddModal}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md hover:shadow-lg flex items-center gap-2 transition-all duration-200"
            >
              <Plus size={20} />
              Create Batch
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Error Banners */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <AlertCircle size={20} className="text-red-600" />
              <span className="font-semibold text-sm">{error}</span>
            </div>
            <button onClick={clearError} className="p-1 hover:bg-red-100 rounded-lg">
              <X size={18} />
            </button>
          </div>
        )}

        {submitError && (
          <div className="bg-orange-50 border border-orange-200 text-orange-800 p-4 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <AlertCircle size={20} className="text-orange-600" />
              <span className="font-semibold text-sm">{submitError}</span>
            </div>
            <button onClick={clearError} className="p-1 hover:bg-orange-100 rounded-lg">
              <X size={18} />
            </button>
          </div>
        )}

        {/* Analytics Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white/85 backdrop-blur-md border border-blue-100 rounded-3xl p-6 shadow-sm flex items-center justify-between overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
            <div className="relative z-10 space-y-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Total Batches</span>
              <h3 className="text-3xl font-black text-gray-900">{stats.total || 0}</h3>
            </div>
            <div className="p-4 bg-blue-50 rounded-2xl text-blue-600 relative z-10">
              <Layers size={24} />
            </div>
          </div>

          <div className="bg-white/85 backdrop-blur-md border border-emerald-100 rounded-3xl p-6 shadow-sm flex items-center justify-between overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
            <div className="relative z-10 space-y-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Active Batches</span>
              <h3 className="text-3xl font-black text-gray-900">{stats.active || 0}</h3>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-600 relative z-10">
              <CheckCircle size={24} />
            </div>
          </div>

          <div className="bg-white/85 backdrop-blur-md border border-indigo-100 rounded-3xl p-6 shadow-sm flex items-center justify-between overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
            <div className="relative z-10 space-y-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Completed</span>
              <h3 className="text-3xl font-black text-gray-900">{stats.completed || 0}</h3>
            </div>
            <div className="p-4 bg-indigo-50 rounded-2xl text-indigo-600 relative z-10">
              <TrendingUp size={24} />
            </div>
          </div>

          <div className="bg-white/85 backdrop-blur-md border border-amber-100 rounded-3xl p-6 shadow-sm flex items-center justify-between overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
            <div className="relative z-10 space-y-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Capacity Limit</span>
              <h3 className="text-3xl font-black text-gray-900">{stats.upcoming || 0} Upcoming</h3>
            </div>
            <div className="p-4 bg-amber-50 rounded-2xl text-amber-600 relative z-10">
              <Users size={24} />
            </div>
          </div>
        </div>

        {/* Filters and List */}
        <div className="bg-white/85 backdrop-blur-md border border-gray-100 rounded-3xl shadow-sm overflow-hidden">
          {/* Filter Bar */}
          <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search batches by code, name..."
                value={filters.search}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition bg-white"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              {/* Course Filter */}
              <div className="relative flex-1 md:flex-initial">
                <select
                  value={filters.courseId || "All"}
                  onChange={(e) => handleCourseFilter(e.target.value)}
                  className="w-full md:w-48 px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition bg-white text-sm font-semibold"
                >
                  <option value="All">All Courses</option>
                  {courses.map((course) => (
                     <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div className="relative flex-1 md:flex-initial">
                <select
                  value={filters.status || "All"}
                  onChange={(e) => handleStatusFilter(e.target.value)}
                  className="w-full md:w-40 px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition bg-white text-sm font-semibold"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>

          {/* Batches Table Grid */}
          <div className="p-6">
            {isLoading && batches.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <RefreshCw size={40} className="animate-spin text-blue-600 mb-4" />
                <p className="text-sm font-semibold text-gray-500">Loading batch records...</p>
              </div>
            ) : batches.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                <AlertCircle size={48} className="mb-4" />
                <p className="text-lg font-bold text-gray-600">No Batches Found</p>
                <p className="text-sm text-gray-500 mt-1">Try resetting filters or search query.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {batches.map((batch) => {
                    const pct = getUtilizationPercentage(batch.currentStudents, batch.maxStudents);
                    return (
                      <div
                        key={batch.id}
                        className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-200 relative group flex flex-col justify-between"
                      >
                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
                                {batch.batchCode}
                              </span>
                              <h4 className="text-lg font-extrabold text-gray-900 mt-3 group-hover:text-blue-700 transition-colors">
                                {batch.name || batch.course?.name || "Unnamed Batch"}
                              </h4>
                              <p className="text-xs text-gray-500 font-semibold mt-1">
                                Course: {batch.course?.name || "N/A"}
                              </p>
                            </div>
                            <span
                              className={`px-3 py-1 text-xs font-black uppercase rounded-full border ${
                                batch.status === "Active"
                                  ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                  : batch.status === "Completed"
                                  ? "bg-blue-50 text-blue-600 border-blue-100"
                                  : "bg-rose-50 text-rose-600 border-rose-100"
                              }`}
                            >
                              {batch.status}
                            </span>
                          </div>

                          {/* Info Rows */}
                          <div className="space-y-2 pt-2 text-xs font-semibold text-gray-600 border-t border-gray-50">
                            <div className="flex items-center gap-2">
                              <Calendar size={14} className="text-gray-400" />
                              <span>
                                {formatDate(batch.startDate)} – {formatDate(batch.endDate)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock size={14} className="text-gray-400" />
                              <span>{batch.timing || "Timing N/A"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <User size={14} className="text-gray-400" />
                              <span>Trainer: {batch.trainer?.fullName || "Unassigned"}</span>
                            </div>
                          </div>

                          {/* Capacity Utilization Visual */}
                          <div className="space-y-1.5 pt-2">
                            <div className="flex justify-between items-center text-xs font-bold">
                              <span className="text-gray-500">Utilization</span>
                              <span className={`px-2 py-0.5 rounded-md border text-[10px] ${getUtilizationColor(pct)}`}>
                                {batch.currentStudents || 0} / {batch.maxStudents || 30} ({pct}%)
                              </span>
                            </div>
                            <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  pct >= 90 ? "bg-rose-500" : pct >= 70 ? "bg-amber-500" : "bg-emerald-500"
                                  }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Actions buttons */}
                        <div className="flex items-center justify-between gap-2 mt-6 pt-4 border-t border-gray-50">
                          <button
                            onClick={() => handleViewBatchDetails(batch)}
                            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-gray-50 hover:bg-blue-50 hover:text-blue-600 border border-gray-100 hover:border-blue-200 text-xs font-bold text-gray-600 transition"
                          >
                            <Eye size={14} />
                            View & Allocate
                          </button>
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleOpenEditModal(batch)}
                              className="p-2.5 hover:bg-amber-50 border border-transparent hover:border-amber-100 rounded-2xl text-gray-500 hover:text-amber-600 transition"
                              title="Edit Batch"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteBatch(batch)}
                              className="p-2.5 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-2xl text-gray-500 hover:text-rose-600 transition"
                              title="Delete Batch"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination Controls */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
                    <p className="text-xs font-bold text-gray-500">
                      Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                      {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} results
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={prevPage}
                        disabled={pagination.page === 1}
                        className="px-4 py-2 text-xs font-bold rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-white text-gray-700 transition"
                      >
                        Previous
                      </button>
                      <button
                        onClick={nextPage}
                        disabled={pagination.page === pagination.totalPages}
                        className="px-4 py-2 text-xs font-bold rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-white text-gray-700 transition"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Batch Modal */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={isAddModalOpen ? closeAddModal : handleCloseEditModal} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden transform transition-all border border-slate-100 max-h-[90vh] flex flex-col">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50/50">
              <h3 className="text-xl font-extrabold text-gray-900">
                {isEditModalOpen ? "Edit Batch Details" : "Create New Batch"}
              </h3>
              <button
                onClick={isAddModalOpen ? closeAddModal : handleCloseEditModal}
                className="p-2 hover:bg-white/80 rounded-xl transition text-gray-500"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-black uppercase text-gray-500 tracking-wider">Batch Name (Optional)</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full mt-1.5 px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                    placeholder="e.g. Cohort Alpha 2026"
                  />
                </div>

                <div>
                  <label className="text-xs font-black uppercase text-gray-500 tracking-wider">Batch Code</label>
                  <input
                    type="text"
                    required
                    value={formData.batchCode}
                    onChange={(e) => setFormData({ ...formData, batchCode: e.target.value })}
                    className="w-full mt-1.5 px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition font-mono"
                    placeholder="BTC-001"
                  />
                </div>

                <div>
                  <label className="text-xs font-black uppercase text-gray-500 tracking-wider">Course Selection</label>
                  <select
                    value={formData.courseId}
                    onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                    className="w-full mt-1.5 px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition text-sm font-semibold"
                    required
                  >
                    <option value="" disabled>Select Course</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-black uppercase text-gray-500 tracking-wider">Assigned Trainer</label>
                  <select
                    value={formData.trainerId}
                    onChange={(e) => setFormData({ ...formData, trainerId: e.target.value })}
                    className="w-full mt-1.5 px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition text-sm font-semibold"
                    required
                  >
                    <option value="" disabled>Select Trainer</option>
                    {trainers.map((trainer) => (
                      <option key={trainer.id} value={trainer.id}>
                        {trainer.fullName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-black uppercase text-gray-500 tracking-wider">Max Capacity</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formData.maxStudents}
                    onChange={(e) => setFormData({ ...formData, maxStudents: parseInt(e.target.value) || 0 })}
                    className="w-full mt-1.5 px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                  />
                </div>

                <div>
                  <label className="text-xs font-black uppercase text-gray-500 tracking-wider">Start Date</label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full mt-1.5 px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="text-xs font-black uppercase text-gray-500 tracking-wider">End Date</label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full mt-1.5 px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="text-xs font-black uppercase text-gray-500 tracking-wider">Timing Schedule</label>
                  <input
                    type="text"
                    required
                    value={formData.timing}
                    onChange={(e) => setFormData({ ...formData, timing: e.target.value })}
                    className="w-full mt-1.5 px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                    placeholder="e.g. 10:00 AM - 12:00 PM"
                  />
                </div>

                <div>
                  <label className="text-xs font-black uppercase text-gray-500 tracking-wider">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full mt-1.5 px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition text-sm font-semibold"
                  >
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="text-xs font-black uppercase text-gray-500 tracking-wider">Cohort Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full mt-1.5 px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                    placeholder="Describe batch schedule details or details on target student audience..."
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={isAddModalOpen ? closeAddModal : handleCloseEditModal}
                  className="flex-1 px-4 py-3 rounded-2xl border border-gray-200 hover:bg-gray-50 text-sm font-bold text-gray-600 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : "Save Cohort Details"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Batch & Allocations Modal */}
      {isViewModalOpen && viewingBatch && (() => {
        const batchStudents = viewingBatch.enrollments?.map(e => e.student).filter(Boolean) || [];
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={closeViewModal} />
            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden transform transition-all border border-slate-100 max-h-[90vh] flex flex-col">
              {/* Header */}
              <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50/50">
                <div>
                  <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
                    {viewingBatch.batchCode}
                  </span>
                  <h3 className="text-xl font-extrabold text-gray-900 mt-2">
                    {viewingBatch.name || viewingBatch.course?.name || "Cohort Details"}
                  </h3>
                </div>
                <button onClick={closeViewModal} className="p-2 hover:bg-white/80 rounded-xl transition text-gray-500">
                  <X size={20} />
                </button>
              </div>

              {/* Content Area */}
              <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Core Info */}
                <div className="lg:col-span-1 space-y-6 bg-slate-50/60 rounded-3xl p-5 border border-slate-100">
                  <h4 className="text-sm font-extrabold text-gray-800 uppercase tracking-wider mb-2">Metadata & Info</h4>
                  <div className="space-y-4 text-xs font-semibold text-gray-700">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-gray-400">Course</label>
                      <p className="text-sm font-bold text-gray-900 mt-0.5">{viewingBatch.course?.name || "N/A"}</p>
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-gray-400">Timing</label>
                      <p className="text-sm font-bold text-gray-900 mt-0.5">{viewingBatch.timing || "N/A"}</p>
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-gray-400">Start Date</label>
                      <p className="text-sm font-bold text-gray-900 mt-0.5">{formatDate(viewingBatch.startDate)}</p>
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-gray-400">End Date</label>
                      <p className="text-sm font-bold text-gray-900 mt-0.5">{formatDate(viewingBatch.endDate)}</p>
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-gray-400">Capacity Utilization</label>
                      <p className="text-sm font-bold text-gray-900 mt-0.5">
                        {viewingBatch.currentStudents} / {viewingBatch.maxStudents} ({getUtilizationPercentage(viewingBatch.currentStudents, viewingBatch.maxStudents)}% Filled)
                      </p>
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-gray-400">Status</label>
                      <div className="mt-1">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
                          {viewingBatch.status}
                        </span>
                      </div>
                    </div>
                    {viewingBatch.description && (
                      <div className="pt-2 border-t border-slate-100">
                        <label className="text-[10px] uppercase font-bold text-gray-400">Description</label>
                        <p className="text-xs text-gray-600 mt-1 font-medium italic">{viewingBatch.description}</p>
                      </div>
                    )}
                  </div>

                  {/* Allocate/Change Trainer */}
                  <div className="pt-4 border-t border-slate-200">
                    <h4 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <User size={14} className="text-purple-600" />
                      Assign Trainer
                    </h4>
                    <select
                      value={viewingBatch.trainerId || ""}
                      onChange={(e) => handleTrainerChange(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition bg-white"
                    >
                      <option value="">Unassigned</option>
                      {trainers.map((trainer) => (
                        <option key={trainer.id} value={trainer.id}>
                          {trainer.fullName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Right Column - Allocate Students (2 Columns wide) */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Section header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <h4 className="text-sm font-extrabold text-gray-800 uppercase tracking-wider flex items-center gap-2">
                      <Users size={16} className="text-blue-600" />
                      Enrolled Students ({batchStudents.length})
                    </h4>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">
                      Available Seats: {Math.max(0, viewingBatch.maxStudents - batchStudents.length)}
                    </div>
                  </div>

                  {/* Add Students Section */}
                  <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100 space-y-4">
                    <h5 className="text-xs font-bold text-gray-700 uppercase tracking-wide">Assign Students to Cohort</h5>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search student names to assign..."
                          value={studentSearchQuery}
                          onChange={(e) => setStudentSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition bg-white"
                        />
                      </div>
                    </div>

                    {/* Student Search List Results */}
                    {studentSearchQuery && (
                      <div className="bg-white border border-gray-100 rounded-2xl max-h-40 overflow-y-auto p-2 space-y-1.5 shadow-inner">
                        {loadingStudents ? (
                          <div className="flex items-center justify-center py-4">
                            <RefreshCw size={16} className="animate-spin text-blue-600" />
                          </div>
                        ) : searchedStudents.length === 0 ? (
                          <p className="text-[10px] font-bold text-gray-400 text-center py-4">No unallocated students match search query</p>
                        ) : (
                          searchedStudents.map((student) => {
                            const isSelected = selectedStudentIds.includes(student.id);
                            return (
                              <div
                                key={student.id}
                                onClick={() => {
                                  if (isSelected) {
                                    setSelectedStudentIds(selectedStudentIds.filter(id => id !== student.id));
                                  } else {
                                    setSelectedStudentIds([...selectedStudentIds, student.id]);
                                  }
                                }}
                                className={`flex items-center justify-between p-2 rounded-xl border cursor-pointer transition ${
                                  isSelected ? "bg-blue-50/50 border-blue-300" : "bg-white border-gray-100 hover:bg-slate-50"
                                }`}
                              >
                                <span className="text-xs font-bold text-gray-800">{student.fullName} ({student.email})</span>
                                <div className={`p-1.5 rounded-lg border transition ${
                                  isSelected ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-400 border-gray-200"
                                }`}>
                                  <Check size={10} />
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}

                    {selectedStudentIds.length > 0 && (
                      <div className="flex items-center justify-between gap-4 pt-2">
                        <span className="text-xs font-bold text-blue-700">
                          {selectedStudentIds.length} student{selectedStudentIds.length > 1 ? "s" : ""} selected for assignment
                        </span>
                        <button
                          onClick={handleAssignStudents}
                          disabled={isSubmitting}
                          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition flex items-center gap-1 shadow-sm disabled:opacity-50"
                        >
                          <UserPlus size={14} />
                          Confirm Allocation
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Enrolled Students Table */}
                  <div className="border border-slate-100 rounded-3xl overflow-hidden max-h-[300px] overflow-y-auto">
                    {batchStudents.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                        <Users size={32} className="mb-2" />
                        <p className="text-xs font-bold text-gray-500">No students allocated to this batch yet.</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-100">
                        {batchStudents.map((student) => (
                          <div key={student.id} className="flex items-center justify-between p-4 bg-white hover:bg-slate-50 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 bg-blue-50 text-blue-600 border border-blue-100 rounded-xl flex items-center justify-center font-bold text-xs">
                                {student.fullName?.charAt(0)}
                              </div>
                              <div>
                                <p className="text-xs font-extrabold text-gray-800">{student.fullName}</p>
                                <p className="text-[10px] text-gray-500">{student.email}</p>
                              </div>
                            </div>
                            <button
                              onClick={() => handleRemoveStudent(student.id)}
                              className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                              title="Remove student from batch"
                            >
                              <UserMinus size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-gray-100 flex justify-end bg-slate-50/50">
                <button
                  onClick={closeViewModal}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 hover:bg-white text-xs font-bold text-gray-600 transition bg-white"
                >
                  Close Portal
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
