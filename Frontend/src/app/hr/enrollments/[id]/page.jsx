"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  User,
  BookOpen,
  FileCheck,
  History,
  Mail,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Calendar,
  Layers,
  MapPin,
  Phone,
  GraduationCap,
  ShieldCheck,
  Send,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import hrService from "@/services/hr.service";
import useBatchStore from "@/store/batchStore";

export default function HREnrollmentDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;

  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Document review sub-state
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [docRemarks, setDocRemarks] = useState("");
  const [docStatus, setDocStatus] = useState("VERIFIED"); // VERIFIED or REJECTED

  // Batch allocation sub-state
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [batchCapacityInfo, setBatchCapacityInfo] = useState(null);
  const [loadingBatchInfo, setLoadingBatchInfo] = useState(false);

  // Rejection sub-state
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  // Stores
  const { batches, fetchBatches } = useBatchStore();

  const loadRequestDetails = async () => {
    setLoading(true);
    try {
      const res = await hrService.getEnrollmentRequestById(id);
      if (res.success && res.data) {
        setDetail(res.data);
        if (res.data.batchId) {
          setSelectedBatchId(res.data.batchId);
        }
      } else {
        setErrorMessage(res.message || "Failed to load request details.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Error retrieving request logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchBatches();
    loadRequestDetails();
  }, [id]);

  const handleStatusUpdate = async (newStatus, remarks = "") => {
    try {
      const res = await hrService.updateEnrollmentRequestStatus(id, newStatus, remarks);
      if (res.success) {
        setSuccessMessage(`Status updated to ${newStatus} successfully!`);
        loadRequestDetails();
        setIsRejecting(false);
        setRejectionReason("");
        setTimeout(() => setSuccessMessage(""), 4000);
      } else {
        setErrorMessage(res.message || "Failed to update request.");
        setTimeout(() => setErrorMessage(""), 4000);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Error updating status.");
      setTimeout(() => setErrorMessage(""), 5000);
    }
  };

  const handleVerifyDocument = async (e) => {
    e.preventDefault();
    if (!selectedDoc) return;

    try {
      const res = await hrService.verifyDocument(selectedDoc.id, docStatus, docRemarks);
      if (res.success) {
        setSuccessMessage(`Document marked as ${docStatus} successfully!`);
        loadRequestDetails();
        setSelectedDoc(null);
        setDocRemarks("");
        setTimeout(() => setSuccessMessage(""), 4000);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Error verifying document.");
      setTimeout(() => setErrorMessage(""), 4000);
    }
  };

  const handleBatchAllocation = async (e) => {
    e.preventDefault();
    if (!selectedBatchId) return;

    try {
      const res = await hrService.assignBatch(id, selectedBatchId);
      if (res.success) {
        setSuccessMessage("Batch cohort successfully allocated.");
        loadRequestDetails();
        setBatchCapacityInfo(null);
        setTimeout(() => setSuccessMessage(""), 4000);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Failed to allocate batch.");
      setTimeout(() => setErrorMessage(""), 5000);
    }
  };

  const handleBatchSelectChange = async (batchId) => {
    setSelectedBatchId(batchId);
    if (!batchId) {
      setBatchCapacityInfo(null);
      return;
    }
    setLoadingBatchInfo(true);
    try {
      const res = await hrService.unwrapHrResponse(
        await require("@/services/api").default.get(`/hr/batches/${batchId}/capacity`)
      );
      if (res.success) {
        setBatchCapacityInfo(res.data);
      }
    } catch {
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

  const triggerMissingDocsAlert = async () => {
    try {
      const res = await hrService.requestMissingDocuments(id);
      if (res.success) {
        setSuccessMessage("Missing documents request sent successfully.");
        loadRequestDetails();
        setTimeout(() => setSuccessMessage(""), 4000);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Failed to trigger requests.");
      setTimeout(() => setErrorMessage(""), 4000);
    }
  };

  const triggerReminder = async () => {
    try {
      const res = await hrService.sendReminder(id);
      if (res.success) {
        setSuccessMessage("Reminder notification successfully dispatched.");
        setTimeout(() => setSuccessMessage(""), 4000);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Failed to send reminder.");
      setTimeout(() => setErrorMessage(""), 4000);
    }
  };

  if (!mounted) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3 text-slate-100">
        <RefreshCw className="animate-spin text-indigo-500" size={32} />
        <span className="text-xs text-slate-400">Loading audit profile...</span>
      </div>
    );
  }

  if (errorMessage && !detail) {
    return (
      <div className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
        <div className="max-w-md mx-auto text-center space-y-4">
          <AlertCircle className="mx-auto text-rose-500" size={48} />
          <h2 className="text-xl font-bold">Error Loading Enrollment Request</h2>
          <p className="text-xs text-slate-400">{errorMessage}</p>
          <Link href="/hr/enrollments" className="inline-flex items-center gap-2 text-indigo-400 font-bold text-xs">
            <ArrowLeft size={14} /> Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  const student = detail.student || {};
  const course = detail.course || {};
  const userDocs = detail.userDocs || [];
  const docEval = detail.docEvaluation || { isComplete: false, missing: [], progressPercent: 0 };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-slate-100 font-sans pb-12">
      {/* Header Profile Summary */}
      <div className="bg-slate-900/60 border-b border-slate-800/80 p-6 backdrop-blur-lg">
        <div className="max-w-5xl mx-auto space-y-4">
          <Link
            href="/hr/enrollments"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition text-xs font-bold"
          >
            <ArrowLeft size={14} /> Back to Admissions
          </Link>

          {/* Success Alerts */}
          {successMessage && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl flex items-center gap-2.5 text-xs font-semibold">
              <CheckCircle size={16} />
              {successMessage}
            </div>
          )}
          {errorMessage && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-center gap-2.5 text-xs font-semibold">
              <AlertCircle size={16} />
              {errorMessage}
            </div>
          )}

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center text-white text-2xl font-black shadow-lg">
                {student.fullName?.charAt(0)}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl md:text-2xl font-black text-white">{student.fullName}</h2>
                  <span
                    className={`px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${
                      detail.status === "Pending"
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                        : detail.status === "Documents Pending"
                        ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                        : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    }`}
                  >
                    {detail.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-medium">
                  {student.email} • ID: {student.studentId || detail.id.slice(0, 8)}
                </p>
              </div>
            </div>

            {/* Quick Actions (Verify / Approve / Reject) */}
            <div className="flex flex-wrap gap-2.5">
              {detail.status === "Pending" && (
                <button
                  onClick={() => handleStatusUpdate("Under Review")}
                  className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg transition"
                >
                  Review Application
                </button>
              )}

              {detail.status === "Under Review" && (
                <>
                  <button
                    onClick={() => handleStatusUpdate("Approved")}
                    disabled={!docEval.isComplete}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-lg ${
                      docEval.isComplete
                        ? "bg-sky-600 hover:bg-sky-500 text-white"
                        : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-750"
                    }`}
                    title={docEval.isComplete ? "Approve enrollment" : "Upload missing mandatory documents first"}
                  >
                    Approve Request
                  </button>
                  <button
                    onClick={() => setIsRejecting(true)}
                    className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg transition"
                  >
                    Reject Request
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs Workspace */}
      <div className="max-w-5xl mx-auto px-6 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tabs Sidebar */}
          <div className="space-y-4">
            <div className="bg-slate-900/50 border border-slate-850 rounded-2xl p-2.5 space-y-1">
              <button
                onClick={() => setActiveTab("profile")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "profile" ? "bg-indigo-600 text-white shadow-lg" : "text-slate-400 hover:bg-slate-800/40"
                }`}
              >
                <User size={16} />
                Student Profile
              </button>
              <button
                onClick={() => setActiveTab("documents")}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "documents"
                    ? "bg-indigo-600 text-white shadow-lg"
                    : "text-slate-400 hover:bg-slate-800/40"
                }`}
              >
                <span className="flex items-center gap-3">
                  <FileCheck size={16} />
                  Documents Clearance
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-black ${
                    docEval.isComplete ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                  }`}
                >
                  {docEval.progressPercent}%
                </span>
              </button>
              <button
                onClick={() => setActiveTab("cohort")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "cohort" ? "bg-indigo-600 text-white shadow-lg" : "text-slate-400 hover:bg-slate-800/40"
                }`}
              >
                <Layers size={16} />
                Cohort Assignment
              </button>
            </div>

            {/* Document Verification Checklist Alert card */}
            <div className="bg-slate-900/50 border border-slate-850 rounded-2xl p-5 space-y-4">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                  Mandatory Compliance
                </span>
                <h4 className="text-sm font-extrabold text-white mt-1">Verification Status</h4>
              </div>

              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-semibold text-slate-400">
                  <span>Mandatory Uploads:</span>
                  <span className={docEval.isComplete ? "text-emerald-400" : "text-rose-400"}>
                    {docEval.uploadedCount} / 3 Uploaded
                  </span>
                </div>
                <div className="w-full bg-slate-950 border border-slate-850 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      docEval.isComplete ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                    style={{ width: `${docEval.progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Checklist */}
              <div className="space-y-2 text-xs">
                {/* Resume */}
                <div className="flex justify-between items-center p-2 rounded bg-slate-950/40">
                  <span className="text-slate-400">Resume / CV</span>
                  {userDocs.some(d => d.documentType.toUpperCase() === "RESUME") ? (
                    <span className="text-emerald-400 font-bold">Uploaded</span>
                  ) : (
                    <span className="text-rose-400 font-semibold">Missing</span>
                  )}
                </div>
                {/* Aadhaar */}
                <div className="flex justify-between items-center p-2 rounded bg-slate-950/40">
                  <span className="text-slate-400">Identity Doc (Aadhaar)</span>
                  {userDocs.some(d => d.documentType.toUpperCase() === "IDENTITY_CARD") ? (
                    <span className="text-emerald-400 font-bold">Uploaded</span>
                  ) : (
                    <span className="text-rose-400 font-semibold">Missing</span>
                  )}
                </div>
                {/* Certificate */}
                <div className="flex justify-between items-center p-2 rounded bg-slate-950/40">
                  <span className="text-slate-400">Qualification Certificate</span>
                  {userDocs.some(d => d.documentType.toUpperCase() === "QUALIFICATION_CERTIFICATE") ? (
                    <span className="text-emerald-400 font-bold">Uploaded</span>
                  ) : (
                    <span className="text-rose-400 font-semibold">Missing</span>
                  )}
                </div>
              </div>

              {/* Alerts Quick Actions */}
              {!docEval.isComplete && (
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={triggerMissingDocsAlert}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-rose-600/10 hover:bg-rose-650 border border-rose-500/25 text-rose-400 text-[10px] font-bold rounded-xl transition"
                  >
                    <Mail size={12} />
                    Request Docs
                  </button>
                  <button
                    onClick={triggerReminder}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold rounded-xl transition"
                  >
                    <Clock size={12} />
                    Send Reminder
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Tab Content Area */}
          <div className="lg:col-span-2 bg-slate-900/40 border border-slate-850 rounded-3xl p-6 backdrop-blur-sm min-h-[400px]">
            {/* Student Profile Tab */}
            {activeTab === "profile" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-extrabold text-white">Student Registration Details</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Central TIMS identity record properties</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-950/50 border border-slate-850 rounded-2xl space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Course Applied For</span>
                    <span className="text-sm font-bold text-white block">{course.name}</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Code: {course.code}</span>
                  </div>

                  <div className="p-4 bg-slate-950/50 border border-slate-850 rounded-2xl space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Central User Status</span>
                    <span className="text-sm font-bold text-white block">
                      {detail.student?.user?.isApproved ? "Approved Account" : "Awaiting Authorization"}
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Role: {detail.student?.user?.role || "STUDENT"}
                    </span>
                  </div>
                </div>

                <div className="p-5 bg-slate-950/50 border border-slate-850 rounded-2xl space-y-4 text-xs font-semibold">
                  <div className="flex justify-between py-1.5 border-b border-slate-850">
                    <span className="text-slate-400 flex items-center gap-2">
                      <User size={13} /> Full Name:
                    </span>
                    <span className="text-white font-bold">{student.fullName}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-850">
                    <span className="text-slate-400 flex items-center gap-2">
                      <Mail size={13} /> Email Address:
                    </span>
                    <span className="text-white font-bold">{student.email}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-850">
                    <span className="text-slate-400 flex items-center gap-2">
                      <Phone size={13} /> Phone Number:
                    </span>
                    <span className="text-white font-bold">{student.phone}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-850">
                    <span className="text-slate-400 flex items-center gap-2">
                      <GraduationCap size={13} /> College / University:
                    </span>
                    <span className="text-white font-bold text-right">{student.college}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-850">
                    <span className="text-slate-400 flex items-center gap-2">
                      <Calendar size={13} /> Enrollment Date:
                    </span>
                    <span className="text-white font-bold">
                      {new Date(detail.enrollmentDate).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-400 flex items-center gap-2">
                      <MapPin size={13} /> Location/City:
                    </span>
                    <span className="text-white font-bold">
                      {student.city ? `${student.city}, ${student.state}` : "Not Disclosed"}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Documents Clearance Tab */}
            {activeTab === "documents" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-extrabold text-white">Compliance Document Vault</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Auditing and authorization interface for HR</p>
                </div>

                <div className="space-y-4">
                  {userDocs.length === 0 ? (
                    <div className="text-center py-10 bg-slate-950/30 rounded-2xl border border-slate-850 border-dashed">
                      <FileCheck className="mx-auto text-slate-700 mb-2" size={32} />
                      <p className="text-xs text-slate-400 font-bold">No documents uploaded by student yet.</p>
                    </div>
                  ) : (
                    userDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-4 bg-slate-950/60 border border-slate-850 rounded-2xl hover:border-slate-800 transition"
                      >
                        <div className="space-y-0.5">
                          <span className="text-xs font-black text-indigo-400 uppercase block">
                            {doc.documentType.replace("_", " ")}
                          </span>
                          <span className="text-[11px] text-slate-200 block font-medium">{doc.fileName}</span>
                          <span className="text-[10px] text-slate-500 block">
                            Size: {(doc.fileSize / 1024).toFixed(0)} KB • Status:{" "}
                            <strong
                              className={
                                doc.status === "VERIFIED"
                                  ? "text-emerald-400"
                                  : doc.status === "REJECTED"
                                  ? "text-rose-400"
                                  : "text-amber-400"
                              }
                            >
                              {doc.status}
                            </strong>
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <a
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 bg-slate-850 hover:bg-slate-750 text-slate-300 text-[10px] font-bold rounded-lg transition"
                          >
                            View File
                          </a>
                          <button
                            onClick={() => setSelectedDoc(doc)}
                            className="px-3 py-1.5 bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/20 hover:text-white text-indigo-400 text-[10px] font-bold rounded-lg transition"
                          >
                            Verify
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Verification Modal Panel */}
                {selectedDoc && (
                  <form onSubmit={handleVerifyDocument} className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] text-slate-500 font-bold uppercase block">Verification Tool</span>
                        <h4 className="text-xs font-bold text-white mt-0.5">
                          Audit: {selectedDoc.documentType.replace("_", " ")}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedDoc(null)}
                        className="text-slate-400 hover:text-white text-xs"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setDocStatus("VERIFIED")}
                        className={`py-2 text-xs font-bold rounded-lg transition border ${
                          docStatus === "VERIFIED"
                            ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400"
                            : "bg-slate-900 border-slate-850 text-slate-500"
                        }`}
                      >
                        Approve / Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => setDocStatus("REJECTED")}
                        className={`py-2 text-xs font-bold rounded-lg transition border ${
                          docStatus === "REJECTED"
                            ? "bg-red-500/10 border-red-500/50 text-red-400"
                            : "bg-slate-900 border-slate-850 text-slate-500"
                        }`}
                      >
                        Reject / Deny
                      </button>
                    </div>

                    <input
                      type="text"
                      placeholder="Add HR auditor comments or remarks..."
                      value={docRemarks}
                      onChange={(e) => setDocRemarks(e.target.value)}
                      className="w-full p-2.5 bg-slate-900 border border-slate-805 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    />

                    <button
                      type="submit"
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition"
                    >
                      Save Verification
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Cohort Assignment Tab */}
            {activeTab === "cohort" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-extrabold text-white">Cohort Batch Allocation</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Assign course batch and check current enrollment capacity</p>
                </div>

                <form onSubmit={handleBatchAllocation} className="space-y-5">
                  <div className="space-y-2">
                    <label className="block text-slate-400 font-bold text-xs">Available Program Cohorts</label>
                    <select
                      value={selectedBatchId}
                      onChange={(e) => handleBatchSelectChange(e.target.value)}
                      className="w-full p-3 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">Select Cohort</option>
                      {(batches || [])
                        .filter(b => b.courseId === detail.courseId)
                        .map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.batchCode} ({b.daysOfWeek} • {b.timing || "Regular"})
                          </option>
                        ))}
                    </select>
                  </div>

                  {loadingBatchInfo && (
                    <div className="text-xs text-slate-500 animate-pulse">Querying cohort batch status...</div>
                  )}

                  {batchCapacityInfo && (
                    <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-2xl text-xs space-y-2">
                      <div className="flex justify-between text-slate-400">
                        <span>Associated Batch Code:</span>
                        <span className="font-bold text-white">{batchCapacityInfo.batchCode}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Assigned Class Trainer:</span>
                        <span className="font-bold text-white">{batchCapacityInfo.trainerName}</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-400 pt-2 border-t border-slate-850">
                        <span>Enrollment Load:</span>
                        <span
                          className={`font-black ${
                            batchCapacityInfo.currentStudents >= batchCapacityInfo.maxStudents
                              ? "text-rose-400"
                              : "text-emerald-400"
                          }`}
                        >
                          {batchCapacityInfo.currentStudents} / {batchCapacityInfo.maxStudents} Students Assigned
                        </span>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={
                      !selectedBatchId ||
                      loadingBatchInfo ||
                      (batchCapacityInfo && batchCapacityInfo.currentStudents >= batchCapacityInfo.maxStudents)
                    }
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-lg transition"
                  >
                    Confirm Cohort Batch Assignment
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reject Enrollment Modal */}
      {isRejecting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsRejecting(false)} />
          <div className="relative bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 text-slate-200 shadow-2xl">
            <h3 className="text-md font-bold text-white mb-2">Reject Enrollment Request</h3>
            <p className="text-xs text-slate-400 mb-4">
              Please state the reason for rejecting <strong>{student.fullName}</strong>.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="State the reason..."
              rows={3}
              className="w-full p-3 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-red-500"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => handleStatusUpdate("Rejected", rejectionReason)}
                disabled={!rejectionReason.trim()}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition"
              >
                Reject Request
              </button>
              <button
                onClick={() => setIsRejecting(false)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
