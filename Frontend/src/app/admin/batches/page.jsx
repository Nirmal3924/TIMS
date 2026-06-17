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
  Calendar,
  Users,
  Clock,
} from "lucide-react";
import useBatchStore from "@/store/batchStore";
import AnalyticsCard from "@/components/dashboard/AnalyticsCard";
import { Layers, CheckCircle, AlertCircle, TrendingUp } from "lucide-react";

export default function BatchesPage() {
  // ============================================
  // STORE STATE & ACTIONS
  // ============================================
  const {
    // Data
    batches,
    selectedBatch,
    viewingBatch,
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
    selectedBatches,
    isSelectAll,
    // Modals
    isAddModalOpen,
    isEditModalOpen,
    isViewModalOpen,
    isDeleteModalOpen,
    // API actions
    fetchBatches,
    fetchStats,
    deleteBatch,
    bulkDeleteBatches,
    // Filter actions
    setFilters,
    resetFilters,
    applyFilters,
    // Selection actions
    toggleBatchSelection,
    toggleSelectAll,
    clearSelection,
    // Modal actions
    openAddModal,
    closeAddModal,
    openViewModal,
    closeViewModal,
    setViewingBatch,
    // Utility actions
    clearError,
    refreshData,
    nextPage,
    prevPage,
  } = useBatchStore();

  // ============================================
  // LIFECYCLE HOOKS
  // ============================================

  // Fetch data on mount
  useEffect(() => {
    fetchBatches(1);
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
    if (selectedBatches.length === 0) return;
    if (
      confirm(
        `Are you sure you want to delete ${selectedBatches.length} batches?`,
      )
    ) {
      try {
        await bulkDeleteBatches(selectedBatches);
      } catch (error) {
        console.error("Bulk delete failed:", error);
      }
    }
  };

  // Handle view batch
  const handleViewBatch = (batch) => {
    setViewingBatch(batch);
    openViewModal();
  };

  // Handle edit batch (placeholder for now)
  const handleEditBatch = (batch) => {
    console.log("Edit batch:", batch);
    // TODO: Open edit modal with batch data
  };

  // Handle delete batch
  const handleDeleteBatch = async (batch) => {
    if (confirm(`Are you sure you want to delete ${batch.batchCode}?`)) {
      try {
        await deleteBatch(batch.id);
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

  // Calculate utilization percentage
  const getUtilizationPercentage = (current, max) => {
    if (!max || max === 0) return 0;
    return Math.round((current / max) * 100);
  };

  // Get utilization color
  const getUtilizationColor = (percentage) => {
    if (percentage >= 90) return "text-red-600";
    if (percentage >= 70) return "text-yellow-600";
    return "text-green-600";
  };

  // Status badge component
  const StatusBadge = ({ status }) => {
    const statusStyles = {
      Active: "bg-green-100 text-green-800",
      Completed: "bg-blue-100 text-blue-800",
      Cancelled: "bg-red-100 text-red-800",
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
          <h1 className="text-3xl font-bold text-gray-900">Batch Management</h1>
          <p className="text-gray-600 mt-1">
            Manage and schedule training batches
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
            Add Batch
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
          title="Total Batches"
          value={stats.total}
          icon={<Layers size={28} />}
          color="blue"
        />

        <AnalyticsCard
          title="Active Batches"
          value={stats.active}
          icon={<CheckCircle size={28} />}
          color="green"
        />

        <AnalyticsCard
          title="Completed"
          value={stats.completed}
          icon={<TrendingUp size={28} />}
          color="purple"
        />

        <AnalyticsCard
          title="Total Students"
          value={stats.totalStudents}
          icon={<Users size={28} />}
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
              placeholder="Search by batch code, course, trainer, or timing..."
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
              {["All", "Active", "Completed", "Cancelled"].map((status) => (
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
      {selectedBatches.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <p className="text-blue-800 font-medium">
            {selectedBatches.length} batch
            {selectedBatches.length > 1 ? "es" : ""} selected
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

      {/* Batches Table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Batches ({pagination.total})
          </h2>
        </div>

        {isLoading && batches.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : batches.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No batches found</p>
            <p className="text-gray-400 text-sm mt-2">
              {filters.search || filters.status !== "All"
                ? "Try adjusting your search or filters"
                : "Add your first batch to get started"}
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
                      Batch Code
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Course
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      Trainer
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        Duration
                      </div>
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      <div className="flex items-center gap-1">
                        <Clock size={14} />
                        Timing
                      </div>
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                      <div className="flex items-center gap-1">
                        <Users size={14} />
                        Students
                      </div>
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
                  {batches.map((batch) => {
                    const utilization = getUtilizationPercentage(
                      batch.currentStudents,
                      batch.maxStudents,
                    );
                    return (
                      <tr
                        key={batch.id}
                        className={`border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 ${
                          selectedBatches.includes(batch.id) ? "bg-blue-50" : ""
                        }`}
                      >
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={selectedBatches.includes(batch.id)}
                            onChange={() => toggleBatchSelection(batch.id)}
                            className="w-4 h-4 rounded border-gray-300"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-mono text-sm font-medium text-gray-900">
                            {batch.batchCode}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-gray-900">
                              {batch.course?.name || "N/A"}
                            </p>
                            <p className="text-sm text-gray-500">
                              {batch.course?.code || ""}
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-700">
                          {batch.trainer?.fullName || "Unassigned"}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-700">
                          <div>
                            <p>{formatDate(batch.startDate)}</p>
                            <p className="text-xs text-gray-500">
                              to {formatDate(batch.endDate)}
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-700">
                          {batch.timing || "N/A"}
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <p className="text-sm font-medium">
                              {batch.currentStudents}/{batch.maxStudents}
                            </p>
                            <p
                              className={`text-xs font-medium ${getUtilizationColor(utilization)}`}
                            >
                              {utilization}% filled
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={batch.status} />
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              className="p-2 hover:bg-blue-50 rounded-lg transition-colors group"
                              title="View Details"
                              onClick={() => handleViewBatch(batch)}
                            >
                              <Eye
                                size={18}
                                className="text-gray-600 group-hover:text-blue-600"
                              />
                            </button>
                            <button
                              className="p-2 hover:bg-yellow-50 rounded-lg transition-colors group"
                              title="Edit"
                              onClick={() => handleEditBatch(batch)}
                            >
                              <Edit2
                                size={18}
                                className="text-gray-600 group-hover:text-yellow-600"
                              />
                            </button>
                            <button
                              className="p-2 hover:bg-red-50 rounded-lg transition-colors group"
                              title="Delete"
                              onClick={() => handleDeleteBatch(batch)}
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

      {/* View Batch Modal */}
      {isViewModalOpen && viewingBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={closeViewModal}
          />

          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">
                Batch Details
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
                    Batch Code
                  </label>
                  <p className="text-gray-900 font-mono mt-1">
                    {viewingBatch.batchCode}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Status
                  </label>
                  <div className="mt-1">
                    <StatusBadge status={viewingBatch.status} />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Course
                  </label>
                  <p className="text-gray-900 mt-1">
                    {viewingBatch.course?.name || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Trainer
                  </label>
                  <p className="text-gray-900 mt-1">
                    {viewingBatch.trainer?.fullName || "Unassigned"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Start Date
                  </label>
                  <p className="text-gray-900 mt-1">
                    {formatDate(viewingBatch.startDate)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    End Date
                  </label>
                  <p className="text-gray-900 mt-1">
                    {formatDate(viewingBatch.endDate)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Timing
                  </label>
                  <p className="text-gray-900 mt-1">
                    {viewingBatch.timing || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Days
                  </label>
                  <p className="text-gray-900 mt-1">
                    {viewingBatch.daysOfWeek || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Room Number
                  </label>
                  <p className="text-gray-900 mt-1">
                    {viewingBatch.roomNumber || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Students
                  </label>
                  <p className="text-gray-900 mt-1">
                    {viewingBatch.currentStudents} / {viewingBatch.maxStudents}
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
                  handleEditBatch(viewingBatch);
                }}
              >
                <Edit2 size={18} className="inline mr-2" />
                Edit Batch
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
