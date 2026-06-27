"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Download,
  Calendar,
  FileText,
  User,
  X,
  Loader,
  ExternalLink,
  Clipboard,
  Clock,
  Layers,
} from "lucide-react";
import useLeaveStore from "@/store/leaveStore";
import leaveService from "@/services/leave.service";

// Helper function to format leave type
const formatLeaveType = (type) => {
  if (!type) return "N/A";
  return type
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
};

// Helper for status styling
const getStatusStyles = (status) => {
  switch (status) {
    case "APPROVED":
      return "text-emerald-700 bg-emerald-50 border-emerald-200";
    case "REJECTED":
      return "text-rose-700 bg-rose-50 border-rose-200";
    case "UNDER_REVIEW":
      return "text-amber-700 bg-amber-50 border-amber-200";
    case "PENDING":
      return "text-blue-700 bg-blue-50 border-blue-200";
    default:
      return "text-slate-600 bg-slate-50 border-slate-200";
  }
};

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function AdminLeavesPage() {
  const {
    leaves,
    stats,
    isLoading,
    isSubmitting,
    error,
    submitError,
    pagination,
    filters,
    fetchLeaves,
    fetchStats,
    reviewLeave,
    setFilters,
    clearFilters,
    refreshData,
    downloadAttachment,
  } = useLeaveStore();

  const [mounted, setMounted] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    setMounted(true);
    fetchLeaves(1);
    fetchStats();
  }, []);

  if (!mounted) return null;

  const handleSearchChange = (e) => {
    setFilters({ search: e.target.value });
    fetchLeaves(1);
  };

  const handleFilterChange = (field, value) => {
    setFilters({ [field]: value });
    fetchLeaves(1);
  };

  const handleClearFilters = () => {
    clearFilters();
    fetchLeaves(1);
  };

  const handleOpenViewModal = (leave) => {
    setSelectedLeave(leave);
    setRemarks(leave.hrRemarks || "");
    setIsViewModalOpen(true);
  };

  const handleAction = async (actionStatus) => {
    if (!selectedLeave) return;
    if (actionStatus === "REJECTED" && !remarks.trim()) {
      alert("Please provide remarks/reason for rejection.");
      return;
    }

    try {
      await reviewLeave(selectedLeave.id, {
        status: actionStatus,
        remarks: remarks,
      });
      setIsViewModalOpen(false);
      setSelectedLeave(null);
      setRemarks("");
      refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownload = async (leave) => {
    try {
      const extension = leave.attachmentUrl ? leave.attachmentUrl.split(".").pop() : "pdf";
      await downloadAttachment(leave.id, `${leave.userProfile?.fullName || 'leave'}_proof.${extension}`);
    } catch (err) {
      alert("Failed to download attachment.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 text-gray-800">
      {/* Header */}
      <div className="px-6 py-8 bg-white/70 backdrop-blur-md border-b border-blue-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-pink-600 to-indigo-600 bg-clip-text text-transparent">
              Leave Requests Management
            </h1>
            <p className="text-sm font-semibold text-gray-600 mt-2">
              Approve, reject, and monitor leave applications from Trainers and Students
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={refreshData}
              className="p-3 rounded-2xl bg-white border border-gray-200 hover:border-pink-300 hover:bg-pink-50 transition shadow-sm"
              disabled={isLoading}
            >
              <RefreshCw size={18} className={isLoading ? "animate-spin text-pink-600" : "text-gray-600"} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Statistics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start group">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Total Applications</span>
              <h3 className="text-2xl font-extrabold text-gray-950">{stats.total || 0}</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-pink-50 text-pink-600"><Clipboard size={22} /></div>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start group">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Pending Approval</span>
              <h3 className="text-2xl font-extrabold text-gray-950">{stats.pending || 0}</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600"><Clock size={22} /></div>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start group">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Approved Leaves</span>
              <h3 className="text-2xl font-extrabold text-gray-950">{stats.approved || 0}</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600"><CheckCircle size={22} /></div>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start group">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Rejected Leaves</span>
              <h3 className="text-2xl font-extrabold text-gray-950">{stats.rejected || 0}</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600"><XCircle size={22} /></div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search by name, code or reason..."
                value={filters.search}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
              />
            </div>

            {/* Leave Type */}
            <select
              value={filters.leaveType}
              onChange={(e) => handleFilterChange("leaveType", e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm bg-white"
            >
              <option value="All">All Leave Types</option>
              <option value="SICK_LEAVE">Sick Leave</option>
              <option value="CASUAL_LEAVE">Casual Leave</option>
              <option value="EMERGENCY_LEAVE">Emergency Leave</option>
              <option value="MEDICAL_LEAVE">Medical Leave</option>
              <option value="EXAM_LEAVE">Exam Leave</option>
              <option value="PERSONAL_LEAVE">Personal Leave</option>
              <option value="UNPAID_LEAVE">Unpaid Leave</option>
            </select>

            {/* Role Filter */}
            <select
              value={filters.role}
              onChange={(e) => handleFilterChange("role", e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm bg-white"
            >
              <option value="All">All Roles</option>
              <option value="STUDENT">Student</option>
              <option value="TRAINER">Trainer</option>
            </select>

            {/* Status Filter */}
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>

            {/* Clear Button */}
            {(filters.search || filters.status !== "All" || filters.leaveType !== "All" || filters.role !== "All") && (
              <button
                onClick={handleClearFilters}
                className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-slate-50 transition text-sm font-semibold flex items-center gap-1.5"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Leaves Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader className="animate-spin text-pink-600" size={32} />
              <p className="text-sm font-medium text-gray-500">Loading leave requests...</p>
            </div>
          ) : leaves.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
              <Calendar className="text-gray-300 mb-4" size={48} />
              <h3 className="text-lg font-bold text-gray-700">No Leave Requests Found</h3>
              <p className="text-sm text-gray-500 max-w-sm mt-1">
                There are no leave applications matching the filter criteria.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-slate-50/50">
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Applicant</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Leave Type</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Duration</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Reason</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {leaves.map((leave) => (
                    <tr key={leave.id} className="hover:bg-slate-50/50 transition duration-150">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl bg-pink-50 text-pink-600">
                             <User size={20} />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 text-sm">
                              {leave.userProfile?.fullName || "Staff Member"}
                            </p>
                            <p className="text-xs text-gray-500 font-medium">
                              {leave.userRole} • {leave.userProfile?.studentId || leave.userProfile?.trainerId || "N/A"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-700">
                        {formatLeaveType(leave.leaveType)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                        <div>
                          {formatDate(leave.startDate)} to {formatDate(leave.endDate)}
                        </div>
                        <div className="text-[10px] text-gray-400 font-bold">
                          {Math.ceil((new Date(leave.endDate) - new Date(leave.startDate)) / (1000 * 60 * 60 * 24)) + 1} day(s)
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-[240px] truncate" title={leave.reason}>
                        {leave.reason}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusStyles(leave.status)}`}>
                          {leave.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenViewModal(leave)}
                            className="p-2 text-gray-500 hover:text-pink-600 hover:bg-pink-50 rounded-xl transition"
                            title="Review Request"
                          >
                            <Eye size={18} />
                          </button>
                          {leave.attachmentUrl && (
                            <button
                              onClick={() => handleDownload(leave)}
                              className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition"
                              title="Download Attachment"
                            >
                              <Download size={18} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!isLoading && pagination.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => fetchLeaves(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="px-3.5 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold hover:bg-slate-50 transition disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => fetchLeaves(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="px-3.5 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold hover:bg-slate-50 transition disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Review Dialog */}
      {isViewModalOpen && selectedLeave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Leave Request Review</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Review leave request for {selectedLeave.userProfile?.fullName}
                </p>
              </div>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedLeave(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {/* Info Details */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500 font-semibold">Applicant:</span>
                  <span className="font-bold text-gray-900">{selectedLeave.userProfile?.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-semibold">Role:</span>
                  <span className="font-bold text-gray-900">{selectedLeave.userRole}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-semibold">Leave Type:</span>
                  <span className="font-bold text-gray-900">{formatLeaveType(selectedLeave.leaveType)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-semibold">Duration:</span>
                  <span className="font-bold text-gray-900">
                    {formatDate(selectedLeave.startDate)} to {formatDate(selectedLeave.endDate)} ({Math.ceil((new Date(selectedLeave.endDate) - new Date(selectedLeave.startDate)) / (1000 * 60 * 60 * 24)) + 1} day(s))
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-semibold">Status:</span>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold border ${getStatusStyles(selectedLeave.status)}`}>
                    {selectedLeave.status}
                  </span>
                </div>
                <div className="flex flex-col pt-2 border-t border-slate-200/60">
                  <span className="text-gray-500 font-semibold mb-1">Reason:</span>
                  <p className="text-gray-800 bg-white p-3 rounded-xl border border-slate-200/60 text-sm font-medium whitespace-pre-wrap leading-relaxed">
                    {selectedLeave.reason}
                  </p>
                </div>
                {selectedLeave.attachmentUrl && (
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-gray-500 font-semibold">Attachment Proof:</span>
                    <button
                      onClick={() => handleDownload(selectedLeave)}
                      className="px-3 py-1.5 text-xs bg-pink-50 hover:bg-pink-100 text-pink-600 rounded-lg transition flex items-center gap-1.5 font-bold"
                    >
                      Download File <Download size={14} />
                    </button>
                  </div>
                )}
              </div>

              {/* Review Input */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">Leave Decision Remarks</label>
                <textarea
                  rows={4}
                  placeholder="Enter feedback or approval remarks..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full p-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm resize-none"
                />
                {submitError && <p className="text-xs font-bold text-rose-600 mt-1">{submitError}</p>}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 bg-slate-50/50 flex flex-wrap items-center justify-end gap-3">
              <button
                onClick={() => handleAction("UNDER_REVIEW")}
                disabled={isSubmitting}
                className="px-4 py-2.5 rounded-2xl bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 text-sm font-bold transition flex items-center gap-1.5"
              >
                Mark Under Review
              </button>
              <button
                onClick={() => handleAction("REJECTED")}
                disabled={isSubmitting}
                className="px-4 py-2.5 rounded-2xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-sm font-bold transition flex items-center gap-1.5"
              >
                Reject Request
              </button>
              <button
                onClick={() => handleAction("APPROVED")}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-bold shadow-md transition flex items-center gap-1.5"
              >
                Approve Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
