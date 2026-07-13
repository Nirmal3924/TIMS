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
  Plus,
} from "lucide-react";
import useLeaveStore from "@/store/leaveStore";
import leaveService from "@/services/leave.service";
import useAuthStore from "@/store/authStore";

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

export default function HRLeavesPage() {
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
    applyLeave,
    setFilters,
    clearFilters,
    refreshData,
    downloadAttachment,
  } = useLeaveStore();

  const user = useAuthStore((state) => state.user);

  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("review"); // "review" | "my-leaves"
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [remarks, setRemarks] = useState("");

  // Apply Leave Modal States
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({
    leaveType: "SICK_LEAVE",
    startDate: "",
    endDate: "",
    reason: "",
  });
  const [localError, setLocalError] = useState("");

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
    setRemarks(leave.remarks || "");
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
      await downloadAttachment(leave.id, `${leave.name || 'leave'}_proof.${extension}`);
    } catch (err) {
      alert("Failed to download attachment.");
    }
  };

  // Apply leave form handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    if (selectedFile.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5MB limit.");
      return;
    }

    const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    if (!allowedTypes.includes(selectedFile.type)) {
      alert("Only PDF, JPEG, JPG, and PNG files are allowed.");
      return;
    }

    setFile(selectedFile);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");

    if (!formData.startDate || !formData.endDate) {
      setLocalError("Please select both start and end dates.");
      return;
    }

    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      setLocalError("Start date cannot be after end date.");
      return;
    }

    if (formData.reason.length < 5) {
      setLocalError("Reason must be at least 5 characters long.");
      return;
    }

    const payload = new FormData();
    payload.append("leaveType", formData.leaveType);
    payload.append("startDate", formData.startDate);
    payload.append("endDate", formData.endDate);
    payload.append("reason", formData.reason);
    if (file) {
      payload.append("file", file);
    }

    try {
      await applyLeave(payload);
      setIsApplyModalOpen(false);
      setFormData({
        leaveType: "SICK_LEAVE",
        startDate: "",
        endDate: "",
        reason: "",
      });
      setFile(null);
      refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  // Separate HR's own leaves from others
  const hrProfileId = user?.hrProfileId || user?.id;
  const reviewRequestsLeaves = leaves.filter((leave) => leave.userId !== hrProfileId);
  const myLeavesList = leaves.filter((leave) => leave.userId === hrProfileId);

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
              Approve, reject, and monitor leave applications from Trainers and Students, or request leaves for yourself.
            </p>
          </div>
          <div className="flex gap-3">
            {activeTab === "my-leaves" && (
              <button
                onClick={() => setIsApplyModalOpen(true)}
                className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition flex items-center gap-2"
              >
                <Plus size={18} /> Apply Leave
              </button>
            )}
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
        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("review")}
            className={`py-3 px-6 font-bold text-sm border-b-2 transition-all ${
              activeTab === "review"
                ? "border-pink-600 text-pink-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Review Requests
          </button>
          <button
            onClick={() => setActiveTab("my-leaves")}
            className={`py-3 px-6 font-bold text-sm border-b-2 transition-all ${
              activeTab === "my-leaves"
                ? "border-pink-600 text-pink-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            My Leaves
          </button>
        </div>

        {activeTab === "review" && (
          <>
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
                    placeholder="Search by name or reason..."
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
              ) : reviewRequestsLeaves.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                  <Calendar className="text-gray-300 mb-4" size={48} />
                  <h3 className="text-lg font-bold text-gray-700">No Leave Requests Found</h3>
                  <p className="text-sm text-gray-500 max-w-sm mt-1">
                    There are no student or trainer leave applications matching the filter criteria.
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
                      {reviewRequestsLeaves.map((leave) => (
                        <tr key={leave.id} className="hover:bg-slate-50/50 transition duration-150">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-xl bg-pink-50 text-pink-600">
                                <User size={20} />
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900 text-sm">
                                  {leave.name || "Unknown"}
                                </p>
                                <p className="text-xs text-gray-500 font-medium">
                                  {leave.role}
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
          </>
        )}

        {activeTab === "my-leaves" && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader className="animate-spin text-pink-600" size={32} />
                <p className="text-sm font-medium text-gray-500">Loading your leaves...</p>
              </div>
            ) : myLeavesList.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                <Calendar className="text-gray-300 mb-4" size={48} />
                <h3 className="text-lg font-bold text-gray-700">No Leave Requests Found</h3>
                <p className="text-sm text-gray-500 max-w-sm mt-1">
                  You haven't submitted any leave applications yet. Click "Apply Leave" above to request leave.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 bg-slate-50/50">
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Leave Type</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Duration</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Reason</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Remarks / Approved By</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {myLeavesList.map((leave) => (
                      <tr key={leave.id} className="hover:bg-slate-50/50 transition duration-150">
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
                        <td className="px-6 py-4 text-sm text-gray-500 font-medium">
                          {leave.remarks ? (
                            <div className="text-gray-700">
                              <span className="font-semibold text-xs text-gray-400 block uppercase tracking-wider">Remarks</span>
                              {leave.remarks}
                            </div>
                          ) : (
                            <span className="text-gray-400 italic">No remarks yet</span>
                          )}
                          {leave.approvedBy && (
                            <div className="text-[10px] text-gray-400 font-bold mt-1">
                              Reviewed by: {leave.approvedBy}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {leave.attachmentUrl && (
                            <button
                              onClick={() => handleDownload(leave)}
                              className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition"
                              title="Download Attachment"
                            >
                              <Download size={18} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Review Dialog */}
      {isViewModalOpen && selectedLeave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Leave Request Review</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Review leave request for {selectedLeave.name}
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
                  <span className="font-bold text-gray-900">{selectedLeave.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-semibold">Role:</span>
                  <span className="font-bold text-gray-900">{selectedLeave.role}</span>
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

      {/* Apply Leave Modal */}
      {isApplyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Apply for Leave</h3>
                <p className="text-xs text-gray-500 mt-0.5">Submit a new leave application to Administration</p>
              </div>
              <button
                onClick={() => setIsApplyModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-5 space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">Leave Type</label>
                <select
                  name="leaveType"
                  value={formData.leaveType}
                  onChange={handleInputChange}
                  className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm bg-white"
                >
                  <option value="SICK_LEAVE">Sick Leave</option>
                  <option value="CASUAL_LEAVE">Casual Leave</option>
                  <option value="EMERGENCY_LEAVE">Emergency Leave</option>
                  <option value="MEDICAL_LEAVE">Medical Leave</option>
                  <option value="EXAM_LEAVE">Exam Leave</option>
                  <option value="PERSONAL_LEAVE">Personal Leave</option>
                  <option value="UNPAID_LEAVE">Unpaid Leave</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">Start Date</label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">End Date</label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">Reason for Leave</label>
                <textarea
                  name="reason"
                  rows={4}
                  placeholder="Describe your reason for requesting leave..."
                  value={formData.reason}
                  onChange={handleInputChange}
                  className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">Attachment Proof (Optional)</label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,image/jpeg,image/jpg,image/png"
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100"
                />
                <p className="text-[10px] text-gray-400 font-medium">Supported formats: PDF, JPEG, JPG, PNG (Max 5MB)</p>
              </div>

              {localError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-xs font-bold flex items-center gap-2">
                  <AlertCircle size={16} /> {localError}
                </div>
              )}

              {submitError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-xs font-bold flex items-center gap-2">
                  <AlertCircle size={16} /> {submitError}
                </div>
              )}

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsApplyModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold hover:bg-slate-50 transition"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md transition flex items-center gap-1.5"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? <Loader className="animate-spin" size={16} /> : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
