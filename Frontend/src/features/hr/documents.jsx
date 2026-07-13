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
  History,
  X,
  Send,
  Loader,
  ExternalLink,
} from "lucide-react";
import useDocumentStore from "@/store/documentStore";
import documentService from "@/services/document.service";

// Helper function to format document type
const formatDocType = (type) => {
  if (!type) return "N/A";
  return type
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
};

// Helper for status styling
const getStatusStyles = (status) => {
  switch (status) {
    case "VERIFIED":
      return "text-emerald-700 bg-emerald-50 border-emerald-200";
    case "REJECTED":
      return "text-rose-700 bg-rose-50 border-rose-200";
    case "UNDER_REVIEW":
      return "text-amber-700 bg-amber-50 border-amber-200";
    case "RESUBMITTED":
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
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function HRDocumentsPage() {
  const {
    documents,
    stats,
    isLoading,
    isSubmitting,
    error,
    submitError,
    pagination,
    filters,
    history,
    fetchDocuments,
    fetchStats,
    fetchHistory,
    verifyDocument,
    rejectDocument,
    requestReupload,
    setFilters,
    clearFilters,
    refreshData,
  } = useDocumentStore();

  const [mounted, setMounted] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [activeAction, setActiveAction] = useState(""); // "verify" | "reject" | "reupload"

  useEffect(() => {
    setMounted(true);
    fetchDocuments(1);
    fetchStats();
  }, []);

  if (!mounted) return null;

  const handleSearchChange = (e) => {
    setFilters({ search: e.target.value });
    fetchDocuments(1);
  };

  const handleFilterChange = (field, value) => {
    setFilters({ [field]: value });
    fetchDocuments(1);
  };

  const handleClearFilters = () => {
    clearFilters();
    fetchDocuments(1);
  };

  const handleOpenViewModal = async (doc) => {
    setSelectedDoc(doc);
    setRemarks(doc.remarks || "");
    setIsViewModalOpen(true);
  };

  const handleOpenHistoryModal = async (doc) => {
    setSelectedDoc(doc);
    await fetchHistory(doc.id);
    setIsHistoryModalOpen(true);
  };

  const handleAction = async (actionType) => {
    if (!selectedDoc) return;
    if ((actionType === "reject" || actionType === "reupload") && !remarks.trim()) {
      alert("Please provide remarks/reason for this action.");
      return;
    }

    try {
      if (actionType === "verify") {
        await verifyDocument(selectedDoc.id, remarks);
      } else if (actionType === "reject") {
        await rejectDocument(selectedDoc.id, remarks);
      } else if (actionType === "reupload") {
        await requestReupload(selectedDoc.id, remarks);
      }

      setIsViewModalOpen(false);
      setSelectedDoc(null);
      setRemarks("");
      refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const blob = await documentService.downloadDocument(doc.id);
      documentService.downloadFile(blob, doc.fileName);
    } catch (err) {
      alert("Failed to download document.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 text-gray-800">
      {/* Header */}
      <div className="px-6 py-8 bg-white/70 backdrop-blur-md border-b border-blue-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Document Verification
            </h1>
            <p className="text-sm font-semibold text-gray-600 mt-2">
              Review, verify, and manage uploaded documentation for Students and Trainers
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
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Statistics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start group">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Total Uploads</span>
              <h3 className="text-2xl font-extrabold text-gray-950">{stats.total || 0}</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600"><FileText size={22} /></div>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start group">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Pending Verification</span>
              <h3 className="text-2xl font-extrabold text-gray-950">{stats.pending || 0}</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600"><AlertCircle size={22} /></div>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start group">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Verified Documents</span>
              <h3 className="text-2xl font-extrabold text-gray-950">{stats.verified || 0}</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600"><CheckCircle size={22} /></div>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start group">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Rejected</span>
              <h3 className="text-2xl font-extrabold text-gray-950">{stats.rejected || 0}</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600"><XCircle size={22} /></div>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start group">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Resubmitted</span>
              <h3 className="text-2xl font-extrabold text-gray-950">{stats.resubmitted || 0}</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600"><Send size={22} /></div>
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
                placeholder="Search by file name..."
                value={filters.search}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            {/* Document Type */}
            <select
              value={filters.documentType}
              onChange={(e) => handleFilterChange("documentType", e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
            >
              <option value="All">All Document Types</option>
              <option value="AADHAR_CARD">Aadhar Card</option>
              <option value="PAN_CARD">Pan Card</option>
              <option value="ACADEMIC_CERTIFICATE">Academic Certificate</option>
              <option value="ADDRESS_PROOF">Address Proof</option>
              <option value="EXPERIENCE_CERTIFICATE">Experience Certificate</option>
              <option value="PROFESSIONAL_CERTIFICATION">Professional Certification</option>
              <option value="BANK_DETAILS">Bank Details</option>
            </select>

            {/* User Type */}
            <select
              value={filters.userType}
              onChange={(e) => handleFilterChange("userType", e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
            >
              <option value="All">All Roles</option>
              <option value="STUDENT">Student</option>
              <option value="TRAINER">Trainer</option>
            </select>

            {/* Status */}
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="VERIFIED">Verified</option>
              <option value="REJECTED">Rejected</option>
              <option value="RESUBMITTED">Resubmitted</option>
            </select>

            {/* Clear Button */}
            {(filters.search || filters.status !== "All" || filters.documentType !== "All" || filters.userType !== "All") && (
              <button
                onClick={handleClearFilters}
                className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-slate-50 transition text-sm font-semibold flex items-center gap-1.5"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Document Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader className="animate-spin text-blue-600" size={32} />
              <p className="text-sm font-medium text-gray-500">Loading documents...</p>
            </div>
          ) : documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
              <FileText className="text-gray-300 mb-4" size={48} />
              <h3 className="text-lg font-bold text-gray-700">No Documents Found</h3>
              <p className="text-sm text-gray-500 max-w-sm mt-1">
                There are no documents uploaded matching the filter criteria.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-slate-50/50">
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">File Details</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Uploader</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Uploaded At</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50/50 transition duration-150">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                            <FileText size={20} />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 text-sm max-w-[200px] truncate" title={doc.fileName}>
                              {doc.fileName}
                            </p>
                            <p className="text-xs text-gray-500">{(doc.fileSize / (1024 * 1024)).toFixed(2)} MB</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-700">
                        {formatDocType(doc.documentType)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <User size={16} className="text-gray-400" />
                          <div>
                            <p className="text-sm font-semibold text-gray-900">
                              {doc.userProfile?.fullName || "Unknown Profile"}
                            </p>
                            <p className="text-xs text-gray-500 font-medium">
                              {doc.userType} • {doc.userProfile?.studentId || doc.userProfile?.trainerId || "N/A"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{formatDate(doc.uploadedAt)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusStyles(doc.status)}`}>
                          {doc.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenViewModal(doc)}
                            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition"
                            title="Verify/Reject"
                          >
                            <Eye size={18} />
                          </button>
                          <button
                            onClick={() => handleDownload(doc)}
                            className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition"
                            title="Download File"
                          >
                            <Download size={18} />
                          </button>
                          <button
                            onClick={() => handleOpenHistoryModal(doc)}
                            className="p-2 text-gray-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition"
                            title="View Log History"
                          >
                            <History size={18} />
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
          {!isLoading && pagination.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => fetchDocuments(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="px-3.5 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold hover:bg-slate-50 transition disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => fetchDocuments(pagination.page + 1)}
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

      {/* Verification / View Dialog */}
      {isViewModalOpen && selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Document Verification Review</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Verify or Reject {formatDocType(selectedDoc.documentType)} for {selectedDoc.userProfile?.fullName}
                </p>
              </div>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedDoc(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Document Preview Info */}
              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Uploader Name:</span>
                    <span className="font-semibold text-gray-800">{selectedDoc.userProfile?.fullName || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">User Role:</span>
                    <span className="font-semibold text-gray-800">{selectedDoc.userType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Document Type:</span>
                    <span className="font-semibold text-gray-800">{formatDocType(selectedDoc.documentType)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">File Name:</span>
                    <span className="font-semibold text-gray-800 truncate max-w-[200px]" title={selectedDoc.fileName}>
                      {selectedDoc.fileName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Status:</span>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold border ${getStatusStyles(selectedDoc.status)}`}>
                      {selectedDoc.status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Uploaded At:</span>
                    <span className="font-semibold text-gray-800">{formatDate(selectedDoc.uploadedAt)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Verification Remarks</label>
                  <textarea
                    rows={4}
                    placeholder="Enter approval details, rejection reasons, or re-upload instructions..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full p-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                  />
                  {submitError && <p className="text-xs font-bold text-rose-600 mt-1">{submitError}</p>}
                </div>
              </div>

              {/* Document File View */}
              <div className="flex flex-col border border-gray-100 rounded-2xl overflow-hidden bg-slate-50 min-h-[300px]">
                <div className="p-3 border-b border-gray-100 bg-white flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-500 flex items-center gap-1.5">
                    <FileText size={16} /> File Preview
                  </span>
                  <a
                    href={`http://localhost:5000${selectedDoc.fileUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 text-xs bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition flex items-center gap-1 font-semibold"
                  >
                    Open Externally <ExternalLink size={12} />
                  </a>
                </div>
                <div className="flex-1 flex items-center justify-center p-4">
                  {selectedDoc.mimeType?.includes("image") ? (
                    <img
                      src={`http://localhost:5000${selectedDoc.fileUrl}`}
                      alt="document preview"
                      className="max-h-[350px] max-w-full object-contain rounded-lg shadow-sm border border-gray-100"
                    />
                  ) : selectedDoc.mimeType === "application/pdf" ? (
                    <iframe
                      src={`http://localhost:5000${selectedDoc.fileUrl}#toolbar=0`}
                      className="w-full h-full min-h-[350px] border-0"
                    />
                  ) : (
                    <div className="text-center p-6">
                      <FileText size={48} className="text-gray-300 mx-auto mb-2" />
                      <p className="text-sm font-semibold text-gray-700">Preview Not Available</p>
                      <p className="text-xs text-gray-500 mt-1">Please download this file to view it.</p>
                      <button
                        onClick={() => handleDownload(selectedDoc)}
                        className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                      >
                        Download File
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 bg-slate-50/50 flex flex-wrap items-center justify-end gap-3">
              <button
                onClick={() => handleAction("reupload")}
                disabled={isSubmitting}
                className="px-4 py-2.5 rounded-2xl bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 text-sm font-bold transition flex items-center gap-1.5"
              >
                Request Re-upload
              </button>
              <button
                onClick={() => handleAction("reject")}
                disabled={isSubmitting}
                className="px-4 py-2.5 rounded-2xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-sm font-bold transition flex items-center gap-1.5"
              >
                Reject
              </button>
              <button
                onClick={() => handleAction("verify")}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-bold shadow-md transition flex items-center gap-1.5"
              >
                Verify & Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Log Timeline Dialog */}
      {isHistoryModalOpen && selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[80vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Verification History Logs</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Audit logs for {formatDocType(selectedDoc.documentType)}
                </p>
              </div>
              <button
                onClick={() => {
                  setIsHistoryModalOpen(false);
                  setSelectedDoc(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <div className="flow-root">
                {history.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-6">No historical actions logged.</p>
                ) : (
                  <ul className="-mb-8">
                    {history.map((log, idx) => (
                      <li key={log.id}>
                        <div className="relative pb-8">
                          {idx !== history.length - 1 && (
                            <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                          )}
                          <div className="relative flex space-x-3">
                            <div>
                              <span className="h-8 w-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center ring-8 ring-white">
                                <History size={16} />
                              </span>
                            </div>
                            <div className="flex-1 min-w-0 pt-1.5">
                              <p className="text-xs font-bold text-gray-500">
                                {log.action} • {log.oldStatus} → {log.newStatus}
                              </p>
                              {log.remarks && (
                                <p className="text-sm text-gray-800 mt-1 font-medium bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                  {log.remarks}
                                </p>
                              )}
                              <p className="text-[10px] text-gray-400 mt-1">
                                Performed At: {formatDate(log.performedAt)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
