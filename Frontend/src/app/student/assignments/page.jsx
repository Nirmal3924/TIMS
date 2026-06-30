"use client";

import { useState, useEffect } from "react";
import { 
  ClipboardList, Search, BookOpen, Clock, CheckCircle2, AlertCircle, 
  FileText, Download, UploadCloud, ChevronRight, RefreshCw, X, MessageCircle
} from "lucide-react";
import assignmentsService from "@/services/assignments.service";
import useAuthStore from "@/store/authStore";

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  
  // Modal states
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadFiles, setUploadFiles] = useState([]);
  const [remarks, setRemarks] = useState("");
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  const fetchAssignments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await assignmentsService.getStudentAssignments({ search });
      if (response?.success) {
        setAssignments(response.assignments || []);
      } else {
        setError(response?.message || "Failed to load assignments");
      }
    } catch (err) {
      setError(err?.message || "An error occurred while fetching assignments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [search]);

  // Open submit modal
  const openSubmitModal = async (assignment) => {
    try {
      const details = await assignmentsService.getStudentAssignment(assignment.id);
      setSelectedAssignment(details);
      setRemarks(details?.submission?.remarks || "");
      setSubmissionSuccess(false);
      setUploadFiles([]);
    } catch (err) {
      alert("Failed to load assignment details: " + err.message);
    }
  };

  // Handle submit action
  const handleSubmitSubmission = async (e) => {
    e.preventDefault();
    if (uploadFiles.length === 0 && !selectedAssignment?.submission) {
      alert("Please select a file to upload.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("remarks", remarks);
      Array.from(uploadFiles).forEach(file => {
        formData.append("files", file);
      });

      let res;
      if (selectedAssignment?.submission) {
        res = await assignmentsService.updateSubmission(selectedAssignment.submission.id, formData);
      } else {
        res = await assignmentsService.submitAssignment(selectedAssignment.assignment.id, formData);
      }

      if (res?.success) {
        setSubmissionSuccess(true);
        fetchAssignments();
        setTimeout(() => {
          setSelectedAssignment(null);
        }, 1500);
      } else {
        alert(res?.message || "Submission failed");
      }
    } catch (err) {
      alert(err.message || "An error occurred during submission");
    } finally {
      setSubmitting(false);
    }
  };

  // Delete submission
  const handleDeleteSubmission = async (submissionId) => {
    if (!confirm("Are you sure you want to delete this submission?")) return;
    try {
      const res = await assignmentsService.deleteSubmission(submissionId);
      if (res?.success) {
        alert("Submission deleted successfully");
        setSelectedAssignment(null);
        fetchAssignments();
      } else {
        alert(res?.message || "Failed to delete submission");
      }
    } catch (err) {
      alert(err.message);
    }
  };

  // File download helper
  const handleDownload = (fileId, fileName) => {
    const url = assignmentsService.getDownloadUrl(fileId);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Graded":
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><CheckCircle2 size={13} /> Graded</span>;
      case "Submitted":
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200"><Clock size={13} /> Submitted</span>;
      case "Late":
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"><AlertCircle size={13} /> Submitted Late</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200"><AlertCircle size={13} /> Pending</span>;
    }
  };

  // Filtering assignments based on activeTab
  const filteredAssignments = assignments.filter(asg => {
    if (activeTab === "all") return true;
    if (activeTab === "pending") return asg.submissionStatus === "Pending";
    if (activeTab === "submitted") return ["Submitted", "Late"].includes(asg.submissionStatus);
    if (activeTab === "graded") return asg.submissionStatus === "Graded";
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-3">
            <ClipboardList className="text-pink-500" size={28} /> Assignments
          </h1>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mt-1">
            Access, download, and submit your batch assignments
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search assignments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 hover:bg-gray-100/70 focus:bg-white border border-gray-200 focus:border-pink-300 focus:ring-2 focus:ring-pink-100 rounded-2xl transition duration-200 text-sm"
          />
          <Search className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex flex-wrap items-center gap-2">
        {["all", "pending", "submitted", "graded"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition capitalize ${
              activeTab === tab
                ? "bg-pink-500 text-white shadow-md shadow-pink-100"
                : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-100"
            }`}
          >
            {tab} Assignments ({
              tab === "all" ? assignments.length :
              tab === "pending" ? assignments.filter(a => a.submissionStatus === "Pending").length :
              tab === "submitted" ? assignments.filter(a => ["Submitted", "Late"].includes(a.submissionStatus)).length :
              assignments.filter(a => a.submissionStatus === "Graded").length
            })
          </button>
        ))}
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-gray-100">
          <RefreshCw className="animate-spin text-pink-500 mb-4" size={32} />
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Loading Assignments...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-white rounded-3xl border border-gray-100">
          <AlertCircle className="text-rose-500 mx-auto mb-3" size={36} />
          <h3 className="text-sm font-bold text-gray-800">Something went wrong</h3>
          <p className="text-xs text-gray-500 mt-1">{error}</p>
          <button onClick={fetchAssignments} className="mt-4 px-4 py-2 bg-pink-500 text-white text-xs font-bold rounded-xl">Retry</button>
        </div>
      ) : filteredAssignments.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-gray-100">
          <BookOpen className="text-gray-300 mx-auto mb-3" size={40} />
          <h3 className="text-sm font-bold text-gray-800">No Assignments Found</h3>
          <p className="text-xs text-gray-500 mt-1">There are no assignments in this category currently.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAssignments.map((asg) => (
            <div 
              key={asg.id} 
              className="bg-white rounded-3xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-pink-600 bg-pink-50 px-2 py-0.5 rounded-md">
                    {asg.course?.code || "Course"}
                  </span>
                  {getStatusBadge(asg.submissionStatus)}
                </div>

                <div>
                  <h3 className="text-base font-black text-gray-900 line-clamp-1">{asg.title}</h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{asg.description || "No description provided."}</p>
                </div>

                <div className="pt-2 border-t border-gray-50 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Due Date:</span>
                    <span className="font-semibold text-gray-800">{new Date(asg.dueDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Max Marks:</span>
                    <span className="font-semibold text-gray-800">{asg.maxMarks}</span>
                  </div>
                  {asg.marks !== null && (
                    <div className="flex justify-between p-2 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-800">
                      <span className="font-semibold">Scored:</span>
                      <span className="font-bold">{asg.marks} / {asg.maxMarks} ({asg.grade})</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <button
                  onClick={() => openSubmitModal(asg)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-gray-50 hover:bg-pink-50 hover:text-pink-600 border border-gray-100 hover:border-pink-200 text-gray-700 text-xs font-bold rounded-2xl transition duration-150"
                >
                  {asg.submissionStatus === "Pending" ? "Submit Work" : "View Submission"} <ChevronRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Submit / Details Modal Overlay */}
      {selectedAssignment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-gray-100 max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="text-base font-black text-gray-900">{selectedAssignment.assignment.title}</h3>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-0.5">
                  Due: {new Date(selectedAssignment.assignment.dueDate).toLocaleString()}
                </p>
              </div>
              <button 
                onClick={() => setSelectedAssignment(null)} 
                className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-800 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              {/* Instructions */}
              {selectedAssignment.assignment.instructions && (
                <div className="bg-pink-50/30 rounded-2xl p-4 border border-pink-100/30 text-xs">
                  <h4 className="font-bold text-pink-700 mb-1">Trainer Instructions</h4>
                  <p className="text-gray-700 leading-relaxed">{selectedAssignment.assignment.instructions}</p>
                </div>
              )}

              {/* Assignment Files */}
              {selectedAssignment.assignment.files?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Attached Files</h4>
                  <div className="space-y-2">
                    {selectedAssignment.assignment.files.map((file) => (
                      <div key={file.id} className="flex justify-between items-center p-2.5 border border-gray-100 rounded-xl text-xs">
                        <span className="font-semibold text-gray-700 flex items-center gap-2 truncate max-w-[280px]">
                          <FileText size={14} className="text-gray-400 flex-shrink-0" /> {file.fileName}
                        </span>
                        <button 
                          onClick={() => handleDownload(file.id, file.fileName)}
                          className="p-1 hover:bg-pink-50 text-pink-500 rounded-lg transition"
                          title="Download attachment"
                        >
                          <Download size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Submission Form / View */}
              <div className="border-t border-gray-50 pt-4">
                {submissionSuccess ? (
                  <div className="bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-2xl p-6 text-center">
                    <CheckCircle2 className="mx-auto text-emerald-500 mb-2" size={32} />
                    <h4 className="text-sm font-bold">Successfully Submitted!</h4>
                    <p className="text-xs mt-1 text-emerald-700">Your files have been sent to your instructor.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitSubmission} className="space-y-4">
                    {selectedAssignment.submission ? (
                      <div className="space-y-3 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Your Submission</h4>
                          {selectedAssignment.submission.status === "Graded" ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Evaluated</span>
                          ) : (
                            <button 
                              type="button" 
                              onClick={() => handleDeleteSubmission(selectedAssignment.submission.id)}
                              className="text-[10px] font-bold text-rose-500 hover:underline"
                            >
                              Delete Submission
                            </button>
                          )}
                        </div>

                        {/* Submitted Files */}
                        {selectedAssignment.submission.files?.length > 0 && (
                          <div className="space-y-1">
                            {selectedAssignment.submission.files.map(file => (
                              <div key={file.id} className="flex justify-between items-center p-2 bg-white rounded-lg border border-gray-100 text-xs">
                                <span className="truncate max-w-[240px] text-gray-700">{file.fileName}</span>
                                <button type="button" onClick={() => handleDownload(file.id, file.fileName)} className="text-pink-500"><Download size={13} /></button>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Marks & Feedback */}
                        {selectedAssignment.submission.status === "Graded" && (
                          <div className="p-3 bg-white border border-gray-200/50 rounded-xl space-y-2 text-xs">
                            <p className="font-bold text-emerald-700">Marks: {selectedAssignment.submission.marks} / {selectedAssignment.assignment.maxMarks}</p>
                            {selectedAssignment.submission.feedback && (
                              <p className="text-gray-600 flex items-start gap-1.5"><MessageCircle size={14} className="text-gray-400 mt-0.5 flex-shrink-0" /> "{selectedAssignment.submission.feedback}"</p>
                            )}
                          </div>
                        )}
                      </div>
                    ) : null}

                    {/* File Upload Selector (Only if not graded or resubmission is allowed) */}
                    {(!selectedAssignment.submission || (selectedAssignment.submission.status !== "Graded" && selectedAssignment.submission.resubmissionAllowed)) && (
                      <div className="space-y-3">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                          {selectedAssignment.submission ? "Update Submission Files" : "Upload File"}
                        </label>
                        <div className="border-2 border-dashed border-gray-200 rounded-2xl hover:border-pink-300 transition duration-150 p-6 flex flex-col items-center justify-center cursor-pointer relative bg-gray-50/20">
                          <input
                            type="file"
                            multiple
                            onChange={(e) => setUploadFiles(e.target.files)}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                          <UploadCloud className="text-pink-500 mb-2" size={32} />
                          <p className="text-xs font-bold text-gray-700">Drag & drop files or click to browse</p>
                          <p className="text-[10px] text-gray-400 mt-1">Supports PDF, DOCX, ZIP, Code, Images (Max 50MB)</p>
                        </div>

                        {uploadFiles.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-gray-500">Selected Files:</p>
                            {Array.from(uploadFiles).map((file, idx) => (
                              <p key={idx} className="text-xs font-semibold text-gray-800 bg-gray-50 p-2 rounded-lg border border-gray-100 truncate">{file.name}</p>
                            ))}
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Remarks (Optional)</label>
                          <textarea
                            placeholder="Add messages or notes..."
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            className="w-full bg-gray-50 p-3 border border-gray-200 rounded-2xl focus:bg-white text-xs outline-none focus:border-pink-300 transition duration-150 min-h-[70px] resize-none"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full flex items-center justify-center gap-2 py-3 bg-pink-500 hover:bg-pink-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-bold rounded-2xl shadow-lg shadow-pink-100 transition duration-200"
                        >
                          {submitting ? <RefreshCw className="animate-spin" size={14} /> : null}
                          {selectedAssignment.submission ? "Update Submission" : "Submit Assignment"}
                        </button>
                      </div>
                    )}
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
