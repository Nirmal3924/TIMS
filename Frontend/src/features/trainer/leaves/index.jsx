"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  AlertCircle,
  FileText,
  Download,
  UploadCloud,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
  Plus,
  X,
  File,
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import useLeaveStore from "@/store/leaveStore";

// Helper function to format leave type
const formatLeaveType = (type) => {
  if (!type) return "N/A";
  return type
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
};

const getStatusColor = (status) => {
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

export default function TrainerLeavesPage() {
  const { user } = useAuthStore();
  const {
    leaves,
    stats,
    isLoading,
    isSubmitting,
    error,
    submitError,
    fetchLeaves,
    fetchStats,
    applyLeave,
    downloadAttachment,
    refreshData,
  } = useLeaveStore();

  const [mounted, setMounted] = useState(false);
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // Validate size (5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5MB limit.");
      return;
    }

    // Validate type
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
      // Handled by store submitError
    }
  };

  const handleDownload = async (leave) => {
    try {
      const extension = leave.attachmentUrl ? leave.attachmentUrl.split(".").pop() : "pdf";
      await downloadAttachment(leave.id, `leave_proof_${leave.id}.${extension}`);
    } catch (err) {
      alert("Failed to download attachment.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-pink-50 text-gray-800">
      {/* Header */}
      <div className="px-6 py-8 bg-white/70 backdrop-blur-md border-b border-pink-100">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-pink-600 to-indigo-600 bg-clip-text text-transparent">
              Trainer Leave Requests
            </h1>
            <p className="text-sm font-semibold text-gray-600 mt-2">
              Apply for leave, upload supporting files, and track your request statuses
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setIsApplyModalOpen(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-pink-600 to-indigo-600 text-white rounded-2xl text-sm font-bold shadow-md hover:shadow-lg transition flex items-center gap-2"
            >
              <Plus size={16} /> Apply Leave
            </button>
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

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {/* Statistics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total</span>
              <h3 className="text-3xl font-black text-gray-950 mt-1">{stats.total || 0}</h3>
            </div>
            <span className="p-3 bg-pink-50 text-pink-600 rounded-2xl"><FileText size={20} /></span>
          </div>

          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pending</span>
              <h3 className="text-3xl font-black text-gray-950 mt-1">{stats.pending || 0}</h3>
            </div>
            <span className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><Clock size={20} /></span>
          </div>

          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Approved</span>
              <h3 className="text-3xl font-black text-gray-950 mt-1">{stats.approved || 0}</h3>
            </div>
            <span className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl"><CheckCircle2 size={20} /></span>
          </div>

          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Rejected</span>
              <h3 className="text-3xl font-black text-gray-950 mt-1">{stats.rejected || 0}</h3>
            </div>
            <span className="p-3 bg-rose-50 text-rose-600 rounded-2xl"><XCircle size={20} /></span>
          </div>
        </div>

        {/* History Table */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-slate-50/30 flex justify-between items-center">
            <h3 className="font-bold text-gray-900">Application History</h3>
          </div>

          {isLoading ? (
            <div className="py-20 text-center text-gray-500 font-medium">Loading leave requests...</div>
          ) : leaves.length === 0 ? (
            <div className="py-20 text-center px-4">
              <Calendar className="mx-auto text-gray-300 mb-3" size={48} />
              <p className="text-gray-500 font-medium">No leave requests found.</p>
              <p className="text-xs text-gray-400 mt-1">Submit your first application using the Apply Leave button above.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-slate-50/50">
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Leave Type</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Dates</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Reason</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">HR Remarks</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Attachment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {leaves.map((leave) => (
                    <tr key={leave.id} className="hover:bg-slate-50/30 transition">
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        {formatLeaveType(leave.leaveType)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div>{formatDate(leave.startDate)} to {formatDate(leave.endDate)}</div>
                        <div className="text-[10px] text-gray-400 font-bold">
                          {Math.ceil((new Date(leave.endDate) - new Date(leave.startDate)) / (1000 * 60 * 60 * 24)) + 1} day(s)
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-[200px] truncate" title={leave.reason}>
                        {leave.reason}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(leave.status)}`}>
                          {leave.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 italic">
                        {leave.remarks || "No remarks"}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {leave.attachmentUrl ? (
                          <button
                            onClick={() => handleDownload(leave)}
                            className="p-2 text-gray-500 hover:text-pink-600 hover:bg-pink-50 rounded-xl transition"
                            title="Download Document"
                          >
                            <Download size={18} />
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">None</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Apply Modal */}
      {isApplyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Apply for Leave</h3>
                <p className="text-xs text-gray-500 mt-0.5">Please provide correct details and submit</p>
              </div>
              <button
                onClick={() => setIsApplyModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 space-y-3">
              {(localError || submitError) && (
                <div className="bg-rose-50 border border-rose-100 text-rose-800 p-4 rounded-2xl flex items-center gap-2 text-xs font-semibold">
                  <AlertCircle size={18} className="text-rose-600 flex-shrink-0" />
                  <span>{localError || submitError}</span>
                </div>
              )}

              {/* Leave Type */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Leave Type</label>
                <select
                  name="leaveType"
                  value={formData.leaveType}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm bg-white"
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

              {/* Date pickers */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Start Date</label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">End Date</label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                    required
                  />
                </div>
              </div>

              {/* Reason */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Reason for Leave</label>
                <textarea
                  name="reason"
                  rows={3}
                  value={formData.reason}
                  onChange={handleInputChange}
                  placeholder="Explain why you need this leave..."
                  className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm resize-none"
                  required
                />
              </div>

              {/* File Attachment Upload */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Proof Attachment (Optional)</label>
                <div className="border-2 border-dashed border-gray-200 hover:border-pink-300 rounded-2xl p-4 transition flex flex-col items-center justify-center bg-slate-50/50">
                  <input
                    type="file"
                    id="leaveFile"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                  />
                  {file ? (
                    <div className="flex items-center justify-between w-full bg-white p-2.5 border border-pink-100 rounded-xl">
                      <div className="flex items-center gap-2 text-sm text-gray-700 font-semibold truncate max-w-[80%]">
                        <File size={18} className="text-pink-500" />
                        <span className="truncate">{file.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFile(null)}
                        className="p-1 hover:bg-slate-100 rounded-lg text-gray-400"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label htmlFor="leaveFile" className="cursor-pointer flex flex-col items-center text-center">
                      <UploadCloud size={32} className="text-gray-400 mb-1" />
                      <span className="text-xs font-bold text-pink-600 hover:underline">Click to upload file</span>
                      <span className="text-[10px] text-gray-400 mt-1">PDF, JPG, JPEG or PNG (Max 5MB)</span>
                    </label>
                  )}
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsApplyModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-600 hover:bg-slate-50 rounded-xl text-sm font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-gradient-to-r from-pink-600 to-indigo-600 text-white rounded-xl text-sm font-bold transition shadow-md disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
