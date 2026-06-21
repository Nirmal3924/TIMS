"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FolderOpen,
  Mail,
  UserCheck,
  RefreshCw,
  TrendingUp,
  Bookmark,
  Layers,
  Activity,
  Calendar,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Clock,
} from "lucide-react";
import Link from "next/link";
import hrService from "@/services/hr.service";
import useCourseStore from "@/store/courseStore";
import useBatchStore from "@/store/batchStore";

export default function HREnrollmentsDashboard() {
  const [mounted, setMounted] = useState(false);
  const [requests, setRequests] = useState([]);
  const [docStats, setDocStats] = useState({ pendingDocuments: 0, studentsAwaitingUploads: 0 });
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Filters State
  const [filters, setFilters] = useState({
    search: "",
    status: "All",
    course: "All",
    batch: "All",
    documentStatus: "All",
  });

  // Stores
  const { courses, fetchCourses } = useCourseStore();
  const { batches, fetchBatches } = useBatchStore();

  // Modal State for Quick Actions
  const [isRejectionModalOpen, setIsRejectionModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [selectedReq, setSelectedReq] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [batchCapacityInfo, setBatchCapacityInfo] = useState(null);
  const [loadingBatchInfo, setLoadingBatchInfo] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const activeFilters = {};
      if (filters.search) activeFilters.search = filters.search;
      if (filters.status !== "All") activeFilters.status = filters.status;
      if (filters.course !== "All") activeFilters.course = filters.course;
      if (filters.batch !== "All") activeFilters.batch = filters.batch;
      if (filters.documentStatus !== "All") activeFilters.documentStatus = filters.documentStatus;

      const [reqsRes, statsRes] = await Promise.all([
        hrService.getEnrollmentRequests(activeFilters),
        hrService.getDocumentStatsSummary(),
      ]);

      if (reqsRes.success) setRequests(reqsRes.data || []);
      if (statsRes.success) setDocStats(statsRes.data || { pendingDocuments: 0, studentsAwaitingUploads: 0 });
    } catch (err) {
      console.error("Failed to load enrollment request data:", err);
      setErrorMessage("Could not load enrollment records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchCourses();
    fetchBatches();
    loadData();
  }, [filters.status, filters.course, filters.batch, filters.documentStatus]);

  // Handle Search Debounce or manual trigger
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleStatusUpdate = async (id, newStatus, reason = "") => {
    try {
      const res = await hrService.updateEnrollmentRequestStatus(id, newStatus, reason);
      if (res.success) {
        setSuccessMessage(`Status updated to ${newStatus} successfully!`);
        loadData();
        setIsRejectionModalOpen(false);
        setRejectionReason("");
        setTimeout(() => setSuccessMessage(""), 4000);
      } else {
        setErrorMessage(res.message || "Failed to update status.");
        setTimeout(() => setErrorMessage(""), 4000);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Error updating enrollment status.");
      setTimeout(() => setErrorMessage(""), 5000);
    }
  };

  const handleBatchAllocation = async (e) => {
    e.preventDefault();
    if (!selectedBatchId) return;

    try {
      const res = await hrService.assignBatch(selectedReq.id, selectedBatchId);
      if (res.success) {
        setSuccessMessage("Batch successfully allocated and student welcomed.");
        loadData();
        setIsBatchModalOpen(false);
        setSelectedBatchId("");
        setBatchCapacityInfo(null);
        setTimeout(() => setSuccessMessage(""), 4000);
      } else {
        setErrorMessage(res.message || "Failed to assign batch.");
        setTimeout(() => setErrorMessage(""), 4000);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Error assigning batch.");
      setTimeout(() => setErrorMessage(""), 5000);
    }
  };

  // Fetch Capacity info when batch selection changes
  const handleBatchSelectChange = async (batchId) => {
    setSelectedBatchId(batchId);
    if (!batchId) {
      setBatchCapacityInfo(null);
      return;
    }
    setLoadingBatchInfo(true);
    try {
      // Simulate batch capacity check or fetch capacity details
      // We can query custom detail if batch service supports, or call API
      const res = await hrService.unwrapHrResponse(
        await require("@/services/api").default.get(`/hr/batches/${batchId}/capacity`)
      );
      if (res.success) {
        setBatchCapacityInfo(res.data);
      }
    } catch {
      // Fallback estimate
      const matchingBatch = (batches || []).find(b => b.id === batchId);
      if (matchingBatch) {
        setBatchCapacityInfo({
          batchCode: matchingBatch.batchCode,
          maxStudents: matchingBatch.maxStudents || 30,
          currentStudents: matchingBatch.currentStudents || 0,
          trainerName: "Assigned Trainer",
        });
      }
    } finally {
      setLoadingBatchInfo(false);
    }
  };

  const triggerMissingDocsAlert = async (id) => {
    try {
      const res = await hrService.requestMissingDocuments(id);
      if (res.success) {
        setSuccessMessage("Missing documents request email and notification sent.");
        loadData();
        setTimeout(() => setSuccessMessage(""), 4000);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Failed to send document request.");
      setTimeout(() => setErrorMessage(""), 4000);
    }
  };

  if (!mounted) return null;

  // KPI Computations
  const total = requests.length;
  const pending = requests.filter(r => r.status === "Pending").length;
  const approved = requests.filter(r => r.status === "Approved" || r.status === "Batch Assigned" || r.status === "Active Student").length;
  const rejected = requests.filter(r => r.status === "Rejected").length;
  const activeCount = requests.filter(r => r.status === "Active Student").length;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-850 font-sans">
      {/* Header bar */}
      <div className="px-8 py-7 bg-white border-b border-slate-200/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Admissions & Student Enrollments
            </h1>
            <p className="text-sm text-slate-500 font-medium mt-1">
              Review incoming student requests, verify mandatory compliance documents, and assign batches.
            </p>
          </div>
          <button
            onClick={loadData}
            className="flex items-center gap-2 px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-sm rounded-xl transition bg-white shadow-sm"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-6">
        {/* Error/Success Alerts */}
        {successMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-2xl flex items-center gap-2.5 text-xs font-semibold shadow-sm">
            <CheckCircle size={16} className="text-emerald-500" />
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-2xl flex items-center gap-2.5 text-xs font-semibold shadow-sm">
            <AlertCircle size={16} className="text-rose-500" />
            {errorMessage}
          </div>
        )}

        {/* Dashboard Statistics Widget */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
          {/* Total Enrollments */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm hover:shadow-md transition flex justify-between items-center relative overflow-hidden">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Total Requests</span>
              <span className="text-3xl font-black text-slate-900 mt-2 block">{total}</span>
            </div>
            <div className="p-4 bg-blue-50/70 text-blue-600 rounded-2xl">
              <FolderOpen size={24} />
            </div>
          </div>

          {/* Pending */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm hover:shadow-md transition flex justify-between items-center relative overflow-hidden">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Pending Review</span>
              <span className="text-3xl font-black text-amber-600 mt-2 block">{pending}</span>
            </div>
            <div className="p-4 bg-amber-50/70 text-amber-600 rounded-2xl">
              <Clock size={24} />
            </div>
          </div>

          {/* Documents Pending */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm hover:shadow-md transition flex justify-between items-center relative overflow-hidden">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Docs Awaiting</span>
              <span className="text-3xl font-black text-rose-600 mt-2 block">{docStats.studentsAwaitingUploads}</span>
            </div>
            <div className="p-4 bg-rose-50/70 text-rose-600 rounded-2xl">
              <AlertTriangle size={24} />
            </div>
          </div>

          {/* Approved */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm hover:shadow-md transition flex justify-between items-center relative overflow-hidden">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Approved requests</span>
              <span className="text-3xl font-black text-sky-600 mt-2 block">{approved}</span>
            </div>
            <div className="p-4 bg-sky-50/70 text-sky-600 rounded-2xl">
              <UserCheck size={24} />
            </div>
          </div>

          {/* Active Students */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm hover:shadow-md transition flex justify-between items-center relative overflow-hidden">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Active Registry</span>
              <span className="text-3xl font-black text-emerald-600 mt-2 block">{activeCount}</span>
            </div>
            <div className="p-4 bg-emerald-50/70 text-emerald-600 rounded-2xl">
              <CheckCircle size={24} />
            </div>
          </div>

          {/* Total Pending Documents */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm hover:shadow-md transition flex justify-between items-center relative overflow-hidden">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Pending Files</span>
              <span className="text-3xl font-black text-purple-600 mt-2 block">{docStats.pendingDocuments}</span>
            </div>
            <div className="p-4 bg-purple-50/70 text-purple-600 rounded-2xl">
              <Layers size={24} />
            </div>
          </div>
        </div>

        {/* Filters and Searching Bar */}
        <form onSubmit={handleSearchSubmit} className="bg-white border border-slate-200 rounded-3xl p-4 flex flex-col lg:flex-row gap-4 shadow-sm">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, ID, or email..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Status:</span>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Documents Pending">Documents Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Batch Assigned">Batch Assigned</option>
                <option value="Active Student">Active Student</option>
              </select>
            </div>

            {/* Course Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Program:</span>
              <select
                value={filters.course}
                onChange={(e) => setFilters({ ...filters, course: e.target.value })}
                className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="All">All Courses</option>
                {(courses || []).map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Document Verification Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Docs:</span>
              <select
                value={filters.documentStatus}
                onChange={(e) => setFilters({ ...filters, documentStatus: e.target.value })}
                className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="All">All Compliance States</option>
                <option value="Complete">Complete</option>
                <option value="Missing Documents">Missing Documents</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setFilters({ search: "", status: "All", course: "All", batch: "All", documentStatus: "All" });
              }}
              className="text-xs text-blue-600 font-bold hover:text-blue-700 ml-2"
            >
              Reset Filters
            </button>
          </div>
        </form>

        {/* Requests Table Grid */}
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <RefreshCw className="animate-spin text-blue-500" size={32} />
              <span className="text-slate-400 text-xs font-semibold">Syncing admissions register...</span>
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-24">
              <FolderOpen size={48} className="mx-auto text-slate-350 mb-3" />
              <p className="text-slate-500 font-bold text-lg">No Enrollment Requests Found</p>
              <p className="text-slate-400 text-xs mt-1">Adjust your filters or query parameters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 font-bold text-xs uppercase tracking-wider">
                    <th className="p-4 pl-6">Student Details</th>
                    <th className="p-4">Applied Course</th>
                    <th className="p-4">Admissions Status</th>
                    <th className="p-4">Document Status</th>
                    <th className="p-4">Enrollment Date</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 text-xs font-medium">
                  {requests.map((req) => {
                    const docEval = req.docEvaluation || { isComplete: false, missing: [] };
                    return (
                      <tr key={req.id} className="hover:bg-slate-50/40 transition-colors">
                        <td className="p-4 pl-6">
                          <div>
                            <span className="font-extrabold text-sm text-slate-900 block">{req.student?.fullName}</span>
                            <span className="text-slate-400 text-[11px] block mt-0.5 font-semibold">
                              {req.student?.email} • ID: {req.student?.studentId || req.id.slice(0, 8)}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="text-slate-800 block font-semibold">{req.course?.name || "General Training"}</span>
                          {req.batch && <span className="text-[10px] text-slate-400 font-bold">Cohort: {req.batch?.batchCode}</span>}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                              req.status === "Pending"
                                ? "bg-amber-50 text-amber-600 border-amber-100"
                                : req.status === "Under Review"
                                ? "bg-purple-50 text-purple-600 border-purple-100"
                                : req.status === "Documents Pending"
                                ? "bg-rose-50 text-rose-600 border-rose-100"
                                : req.status === "Approved"
                                ? "bg-sky-50 text-sky-600 border-sky-100"
                                : req.status === "Rejected"
                                ? "bg-red-50 text-red-650 border-red-100"
                                : "bg-emerald-50 text-emerald-600 border-emerald-100"
                            }`}
                          >
                            {req.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border ${
                              docEval.isComplete
                                ? "bg-emerald-55 text-emerald-600 border-emerald-100"
                                : docEval.missing.length === 1
                                ? "bg-amber-50 text-amber-650 border-amber-100"
                                : "bg-rose-50 text-rose-650 border-rose-100"
                            }`}
                          >
                            {docEval.isComplete ? (
                              <>
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                Documents Complete
                              </>
                            ) : (
                              <>
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                                {docEval.missing.length} Document{docEval.missing.length > 1 ? "s" : ""} Missing
                              </>
                            )}
                          </span>
                        </td>
                        <td className="p-4 text-slate-400 font-semibold">
                          {new Date(req.enrollmentDate).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="p-4 pr-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/hr/enrollments/${req.id}`}
                              className="p-2 hover:bg-slate-50 text-slate-400 hover:text-indigo-600 rounded-xl transition"
                              title="Detailed Auditing"
                            >
                              <Eye size={16} />
                            </Link>

                            {/* Verification status controls */}
                            {req.status === "Pending" && (
                              <button
                                onClick={() => handleStatusUpdate(req.id, "Under Review")}
                                className="px-3 py-2 bg-purple-50 hover:bg-purple-100 border border-purple-100 text-purple-650 rounded-xl text-[10px] font-bold transition shadow-sm"
                              >
                                Review
                              </button>
                            )}

                            {req.status === "Under Review" && (
                              <>
                                <button
                                  onClick={() => handleStatusUpdate(req.id, "Approved")}
                                  disabled={!docEval.isComplete}
                                  className={`px-3 py-2 rounded-xl text-[10px] font-bold transition border shadow-sm ${
                                    docEval.isComplete
                                      ? "bg-sky-50 hover:bg-sky-100 border-sky-100 text-sky-600"
                                      : "bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed"
                                  }`}
                                  title={docEval.isComplete ? "Approve admission" : "Block: Mandatory files missing"}
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedReq(req);
                                    setIsRejectionModalOpen(true);
                                  }}
                                  className="px-3 py-2 bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 rounded-xl text-[10px] font-bold transition shadow-sm"
                                >
                                  Reject
                                </button>
                              </>
                            )}

                            {req.status === "Approved" && (
                              <button
                                onClick={() => {
                                  setSelectedReq(req);
                                  setIsBatchModalOpen(true);
                                }}
                                className="px-3 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-100 text-blue-650 rounded-xl text-[10px] font-bold transition shadow-sm"
                              >
                                Assign Batch
                              </button>
                            )}

                            {!docEval.isComplete && req.status !== "Rejected" && (
                              <button
                                onClick={() => triggerMissingDocsAlert(req.id)}
                                className="p-2 hover:bg-slate-50 text-slate-450 hover:text-rose-605 rounded-xl transition"
                                title="Request missing files"
                              >
                                <Mail size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Rejection Remarks Modal */}
      {isRejectionModalOpen && selectedReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={() => setIsRejectionModalOpen(false)} />
          <div className="relative bg-white border border-slate-200 w-full max-w-md rounded-3xl p-6 text-slate-800 shadow-2xl">
            <h3 className="text-md font-bold text-slate-900 mb-2">Reject Enrollment Request</h3>
            <p className="text-xs text-slate-500 mb-4">
              Please state the reason for rejecting <strong>{selectedReq.student?.fullName}</strong>.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Incomplete educational proofs, qualification criteria unmet..."
              rows={3}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => handleStatusUpdate(selectedReq.id, "Rejected", rejectionReason)}
                disabled={!rejectionReason.trim()}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition"
              >
                Confirm Rejection
              </button>
              <button
                onClick={() => setIsRejectionModalOpen(false)}
                className="flex-1 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold transition hover:bg-slate-100"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Batch Allocation Modal */}
      {isBatchModalOpen && selectedReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={() => setIsBatchModalOpen(false)} />
          <div className="relative bg-white border border-slate-200 w-full max-w-md rounded-3xl p-6 text-slate-800 shadow-2xl">
            <h3 className="text-md font-bold text-slate-900 mb-2">Assign Cohort Batch</h3>
            <p className="text-xs text-slate-500 mb-4">
              Allocate a cohort batch for <strong>{selectedReq.student?.fullName}</strong> (Course: <em>{selectedReq.course?.name}</em>).
            </p>

            <form onSubmit={handleBatchAllocation} className="space-y-4">
              <div>
                <label className="block text-slate-500 font-bold mb-1.5 text-xs">Select Cohort Batch</label>
                <select
                  required
                  value={selectedBatchId}
                  onChange={(e) => handleBatchSelectChange(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-850 text-xs focus:outline-none focus:border-blue-500"
                >
                  <option value="">Select Batch</option>
                  {(batches || [])
                    .filter(b => b.courseId === selectedReq.courseId)
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.batchCode} ({b.daysOfWeek} • {b.timing || "Regular"})
                      </option>
                    ))}
                </select>
              </div>

              {/* Batch details & capacity info */}
              {loadingBatchInfo && (
                <div className="text-xs text-slate-500 animate-pulse">Fetching batch capacity limits...</div>
              )}

              {batchCapacityInfo && (
                <div className="p-3 bg-slate-55 border border-slate-150 rounded-xl text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-500">
                    <span>Batch Code:</span>
                    <span className="font-bold text-slate-800">{batchCapacityInfo.batchCode}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Trainer Name:</span>
                    <span className="font-semibold text-slate-800">{batchCapacityInfo.trainerName}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-500 pt-1.5 border-t border-slate-200">
                    <span>Cohort Capacity:</span>
                    <span
                      className={`font-black ${
                        batchCapacityInfo.currentStudents >= batchCapacityInfo.maxStudents
                          ? "text-red-650"
                          : "text-emerald-600"
                      }`}
                    >
                      {batchCapacityInfo.currentStudents} / {batchCapacityInfo.maxStudents} Students Enrolled
                    </span>
                  </div>
                  {batchCapacityInfo.currentStudents >= batchCapacityInfo.maxStudents && (
                    <div className="text-[10px] text-red-500 font-semibold mt-1">
                      ⚠️ Selected cohort is at maximum capacity.
                    </div>
                  )}
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  disabled={
                    !selectedBatchId ||
                    loadingBatchInfo ||
                    (batchCapacityInfo && batchCapacityInfo.currentStudents >= batchCapacityInfo.maxStudents)
                  }
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition"
                >
                  Allocate Cohort
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsBatchModalOpen(false);
                    setSelectedBatchId("");
                    setBatchCapacityInfo(null);
                  }}
                  className="flex-1 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold transition hover:bg-slate-100"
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
