"use client";

import { useState, useEffect } from "react";
import { 
  ClipboardList, Search, Plus, Trash2, Edit2, Download, 
  Send, Eye, Award, Check, RefreshCw, X, AlertCircle, BarChart2
} from "lucide-react";
import assignmentsService from "@/services/assignments.service";
import batchService from "@/services/batch.service";
import courseService from "@/services/course.service";

export default function TrainerAssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [search, setSearch] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmissionsModalOpen, setIsSubmissionsModalOpen] = useState(false);
  const [isEvaluationModalOpen, setIsEvaluationModalOpen] = useState(false);
  const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);

  // Form states
  const [formAssignmentId, setFormAssignmentId] = useState(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formInstructions, setFormInstructions] = useState("");
  const [formBatchId, setFormBatchId] = useState("");
  const [formDueDate, setFormDueDate] = useState("");
  const [formMaxMarks, setFormMaxMarks] = useState("100");
  const [formAllowLate, setFormAllowLate] = useState(false);
  const [formStatus, setFormStatus] = useState("Draft");
  const [formFiles, setFormFiles] = useState([]);

  // Submissions list
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [subsLoading, setSubsLoading] = useState(false);

  // Evaluation details
  const [activeSubmission, setActiveSubmission] = useState(null);
  const [evalMarks, setEvalMarks] = useState("");
  const [evalFeedback, setEvalFeedback] = useState("");
  const [evalSaving, setEvalSaving] = useState(false);

  // Analytics details
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const params = {
        search,
        batchId: selectedBatch || undefined,
        courseId: selectedCourse || undefined,
        status: selectedStatus || undefined,
      };
      const res = await assignmentsService.getAll(params);
      if (res?.success) {
        setAssignments(res.assignments || []);
      }
    } catch (err) {
      setError("Failed to load assignments: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchFilters = async () => {
    try {
      const batchRes = await batchService.getAllBatches(1, 100);
      if (batchRes?.success) {
        setBatches(Array.isArray(batchRes.data) ? batchRes.data : batchRes.data?.batches || []);
      }
      const courseRes = await courseService.getAllCourses();
      if (courseRes?.success) {
        setCourses(courseRes.data || []);
      }
    } catch (err) {
      console.error("Failed to load filtering metrics", err);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [search, selectedBatch, selectedCourse, selectedStatus]);

  useEffect(() => {
    fetchFilters();
  }, []);

  // Handle Create or Update Assignment
  const handleSaveAssignment = async (e) => {
    e.preventDefault();
    if (!formTitle || !formBatchId || !formDueDate) {
      alert("Title, Batch, and Due Date are required.");
      return;
    }

    const formData = new FormData();
    formData.append("title", formTitle);
    formData.append("description", formDescription);
    formData.append("instructions", formInstructions);
    formData.append("batchId", formBatchId);
    formData.append("dueDate", formDueDate);
    formData.append("maxMarks", formMaxMarks);
    formData.append("allowLateSubmission", formAllowLate);
    formData.append("status", formStatus);
    
    Array.from(formFiles).forEach(file => {
      formData.append("files", file);
    });

    try {
      let res;
      if (formAssignmentId) {
        res = await assignmentsService.update(formAssignmentId, formData);
      } else {
        res = await assignmentsService.create(formData);
      }

      if (res?.success) {
        alert(formAssignmentId ? "Assignment updated" : "Assignment created");
        setIsCreateModalOpen(false);
        resetForm();
        fetchAssignments();
      } else {
        alert(res?.message || "Failed to save assignment");
      }
    } catch (err) {
      alert(err.message || "An error occurred");
    }
  };

  const resetForm = () => {
    setFormAssignmentId(null);
    setFormTitle("");
    setFormDescription("");
    setFormInstructions("");
    setFormBatchId("");
    setFormDueDate("");
    setFormMaxMarks("100");
    setFormAllowLate(false);
    setFormStatus("Draft");
    setFormFiles([]);
  };

  const openEditModal = (asg) => {
    setFormAssignmentId(asg.id);
    setFormTitle(asg.title);
    setFormDescription(asg.description || "");
    setFormInstructions(asg.instructions || "");
    setFormBatchId(asg.batchId);
    // Format date for input datetime-local
    const d = new Date(asg.dueDate);
    const dateFormatted = d.toISOString().slice(0, 16);
    setFormDueDate(dateFormatted);
    setFormMaxMarks(String(asg.maxMarks));
    setFormAllowLate(asg.allowLateSubmission);
    setFormStatus(asg.status);
    setFormFiles([]);
    setIsCreateModalOpen(true);
  };

  const handleDeleteAssignment = async (id) => {
    if (!confirm("Are you sure you want to delete this assignment?")) return;
    try {
      const res = await assignmentsService.delete(id);
      if (res?.success) {
        alert("Assignment deleted successfully");
        fetchAssignments();
      } else {
        alert(res?.message || "Delete failed");
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handlePublishToggle = async (asg) => {
    try {
      let res;
      if (asg.status === "Published") {
        res = await assignmentsService.unpublish(asg.id);
      } else {
        res = await assignmentsService.publish(asg.id);
      }
      if (res?.success) {
        fetchAssignments();
      } else {
        alert(res?.message || "Toggle publish failed");
      }
    } catch (err) {
      alert(err.message);
    }
  };

  // View submissions
  const openSubmissionsModal = async (asg) => {
    setActiveAssignment(asg);
    setIsSubmissionsModalOpen(true);
    setSubsLoading(true);
    try {
      const res = await assignmentsService.getSubmissions(asg.id);
      if (res?.success) {
        setSubmissions(res.submissions || []);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setSubsLoading(false);
    }
  };

  // View analytics
  const openAnalyticsModal = async (asg) => {
    setActiveAssignment(asg);
    setIsAnalyticsModalOpen(true);
    setAnalyticsLoading(true);
    try {
      const data = await assignmentsService.getAnalytics(asg.id);
      setAnalyticsData(data);
    } catch (err) {
      alert("Failed to load analytics: " + err.message);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  // Evaluate submission
  const openEvaluationModal = (sub) => {
    setActiveSubmission(sub);
    setEvalMarks(sub.evaluation?.marks !== undefined ? String(sub.evaluation.marks) : "");
    setEvalFeedback(sub.evaluation?.feedback || "");
    setIsEvaluationModalOpen(true);
  };

  const handleSaveEvaluation = async (e) => {
    e.preventDefault();
    if (!evalMarks) {
      alert("Please enter marks.");
      return;
    }

    setEvalSaving(true);
    try {
      const payload = {
        marks: Number(evalMarks),
        feedback: evalFeedback
      };

      let res;
      if (activeSubmission.evaluation) {
        res = await assignmentsService.reEvaluateSubmission(activeSubmission.id, payload);
      } else {
        res = await assignmentsService.evaluateSubmission(activeSubmission.id, payload);
      }

      if (res?.success) {
        alert("Evaluation saved successfully");
        setIsEvaluationModalOpen(false);
        // Refresh submissions list
        openSubmissionsModal(activeAssignment);
      } else {
        alert(res?.message || "Failed to save evaluation");
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setEvalSaving(false);
    }
  };

  const handleDownload = (fileId, fileName) => {
    const url = assignmentsService.getDownloadUrl(fileId);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Panel */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-3">
            <ClipboardList className="text-pink-500" size={28} /> Assignments Management
          </h1>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mt-1">
            Create, publish, grade, and monitor course assignments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => { resetForm(); setIsCreateModalOpen(true); }}
            className="flex items-center gap-2 px-5 py-3 bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold rounded-2xl shadow-lg shadow-pink-100 transition duration-200"
          >
            <Plus size={16} /> New Assignment
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search assignments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 hover:bg-gray-100/70 focus:bg-white border border-gray-200 focus:border-pink-300 focus:ring-2 focus:ring-pink-100 rounded-2xl transition duration-200 text-sm"
          />
          <Search className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
        </div>

        {/* Batch */}
        <select
          value={selectedBatch}
          onChange={(e) => setSelectedBatch(e.target.value)}
          className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 focus:border-pink-300 rounded-2xl text-sm"
        >
          <option value="">Filter by Batch</option>
          {batches.map(b => (
            <option key={b.id} value={b.id}>{b.batchCode || b.name}</option>
          ))}
        </select>

        {/* Course */}
        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 focus:border-pink-300 rounded-2xl text-sm"
        >
          <option value="">Filter by Course</option>
          {courses.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        {/* Status */}
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 focus:border-pink-300 rounded-2xl text-sm"
        >
          <option value="">Filter by Status</option>
          <option value="Draft">Draft</option>
          <option value="Published">Published</option>
          <option value="Archived">Archived</option>
          <option value="Expired">Expired</option>
        </select>
      </div>

      {/* Main List */}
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
        </div>
      ) : assignments.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-gray-100">
          <ClipboardList className="text-gray-300 mx-auto mb-3" size={40} />
          <h3 className="text-sm font-bold text-gray-800">No Assignments Found</h3>
          <p className="text-xs text-gray-500 mt-1">Start by creating your first assignment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assignments.map((asg) => (
            <div 
              key={asg.id} 
              className="bg-white rounded-3xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-pink-600 bg-pink-50 px-2 py-0.5 rounded-md">
                    {asg.batch?.batchCode || "Batch"}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    asg.status === "Published" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-gray-50 text-gray-600 border border-gray-200"
                  }`}>
                    {asg.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-black text-gray-900 line-clamp-1">{asg.title}</h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{asg.description || "No description provided."}</p>
                </div>

                <div className="pt-2 border-t border-gray-50 space-y-2 text-xs text-gray-600">
                  <div className="flex justify-between">
                    <span>Due Date:</span>
                    <span className="font-semibold text-gray-800">{new Date(asg.dueDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Max Marks:</span>
                    <span className="font-semibold text-gray-800">{asg.maxMarks}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3 border-t border-gray-50 flex items-center justify-between gap-1">
                <button
                  onClick={() => openSubmissionsModal(asg)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-pink-50 hover:text-pink-600 text-gray-600 text-[11px] font-bold rounded-xl border border-gray-100 transition"
                  title="View Submissions"
                >
                  <Eye size={13} /> Submissions
                </button>

                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => openAnalyticsModal(asg)}
                    className="p-2 hover:bg-gray-50 text-gray-500 rounded-xl"
                    title="Analytics"
                  >
                    <BarChart2 size={15} />
                  </button>
                  <button 
                    onClick={() => handlePublishToggle(asg)}
                    className={`p-2 rounded-xl ${asg.status === 'Published' ? 'text-emerald-600 hover:bg-emerald-50' : 'text-gray-400 hover:bg-gray-50'}`}
                    title={asg.status === 'Published' ? "Unpublish Assignment" : "Publish Assignment"}
                  >
                    <Check size={15} />
                  </button>
                  <button 
                    onClick={() => openEditModal(asg)}
                    className="p-2 hover:bg-gray-50 text-blue-500 rounded-xl"
                    title="Edit"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button 
                    onClick={() => handleDeleteAssignment(asg.id)}
                    className="p-2 hover:bg-rose-50 text-rose-500 rounded-xl"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 1. CREATE / EDIT ASSIGNMENT MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveAssignment} className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-gray-100 max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-base font-black text-gray-900">
                {formAssignmentId ? "Edit Assignment" : "Create Assignment"}
              </h3>
              <button type="button" onClick={() => setIsCreateModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase">Assignment Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Redux State Management Implementation"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 rounded-2xl text-xs focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase">Description</label>
                <textarea
                  placeholder="Summarize assignment goals..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full bg-gray-50 p-3 border border-gray-200 rounded-2xl text-xs focus:bg-white min-h-[80px]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase">Detailed Instructions</label>
                <textarea
                  placeholder="Provide step-by-step submission steps..."
                  value={formInstructions}
                  onChange={(e) => setFormInstructions(e.target.value)}
                  className="w-full bg-gray-50 p-3 border border-gray-200 rounded-2xl text-xs focus:bg-white min-h-[80px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Target Batch</label>
                  <select
                    required
                    value={formBatchId}
                    onChange={(e) => setFormBatchId(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl text-xs"
                    disabled={!!formAssignmentId && assignments.find(a => a.id === formAssignmentId)?.submissions?.length > 0}
                  >
                    <option value="">Select Batch</option>
                    {batches.map(b => (
                      <option key={b.id} value={b.id}>{b.batchCode || b.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Due Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl text-xs focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Maximum Marks</label>
                  <input
                    type="number"
                    required
                    value={formMaxMarks}
                    onChange={(e) => setFormMaxMarks(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl text-xs focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Initial Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl text-xs"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="allowLate"
                  checked={formAllowLate}
                  onChange={(e) => setFormAllowLate(e.target.checked)}
                  className="rounded text-pink-500 focus:ring-pink-400"
                />
                <label htmlFor="allowLate" className="font-bold text-gray-600">Allow Late Submissions</label>
              </div>

              <div className="space-y-1 pt-2">
                <label className="font-bold text-gray-500 uppercase">Attach Files</label>
                <input
                  type="file"
                  multiple
                  onChange={(e) => setFormFiles(e.target.files)}
                  className="w-full bg-gray-50 p-2 border border-gray-200 rounded-2xl text-xs"
                />
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 border border-gray-200 rounded-xl font-bold text-gray-600">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl font-bold shadow-md shadow-pink-100">Save Assignment</button>
            </div>
          </form>
        </div>
      )}

      {/* 2. SUBMISSIONS LIST OVERLAY */}
      {isSubmissionsModalOpen && activeAssignment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl border border-gray-100 max-h-[85vh] flex flex-col">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="text-base font-black text-gray-900">Student Submissions</h3>
                <p className="text-[10px] text-gray-500 font-bold uppercase mt-0.5">{activeAssignment.title}</p>
              </div>
              <button onClick={() => setIsSubmissionsModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {subsLoading ? (
                <div className="flex justify-center py-12"><RefreshCw className="animate-spin text-pink-500" size={24} /></div>
              ) : submissions.length === 0 ? (
                <p className="text-center text-xs text-gray-400 py-12">No submissions received yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                        <th className="pb-3">Student</th>
                        <th className="pb-3">Date</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3">Attached files</th>
                        <th className="pb-3 text-right">Evaluation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {submissions.map((sub) => (
                        <tr key={sub.id} className="hover:bg-gray-50/30">
                          <td className="py-3.5 font-bold text-gray-800">{sub.student?.fullName}</td>
                          <td className="py-3.5 text-gray-500">{new Date(sub.submittedAt).toLocaleString()}</td>
                          <td className="py-3.5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              sub.status === 'Late' ? 'bg-amber-50 text-amber-700' : 
                              sub.status === 'Graded' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
                            }`}>
                              {sub.status}
                            </span>
                          </td>
                          <td className="py-3.5">
                            <div className="flex flex-col gap-1">
                              {sub.files?.map(file => (
                                <button
                                  key={file.id}
                                  onClick={() => handleDownload(file.id, file.fileName)}
                                  className="text-left text-pink-500 hover:underline flex items-center gap-1 text-[11px]"
                                >
                                  <Download size={11} /> {file.fileName}
                                </button>
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 text-right">
                            {sub.status === "Graded" ? (
                              <button 
                                onClick={() => openEvaluationModal(sub)}
                                className="px-3 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg font-bold"
                              >
                                Scored: {sub.marks} ({sub.evaluation?.grade})
                              </button>
                            ) : (
                              <button 
                                onClick={() => openEvaluationModal(sub)}
                                className="px-3 py-1 bg-pink-500 hover:bg-pink-600 text-white rounded-lg font-bold shadow-md shadow-pink-100"
                              >
                                Grade Submission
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
          </div>
        </div>
      )}

      {/* 3. EVALUATION MODAL */}
      {isEvaluationModalOpen && activeSubmission && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEvaluation} className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-gray-100">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-sm font-black text-gray-900">Evaluate Student Submission</h3>
              <button type="button" onClick={() => setIsEvaluationModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <p className="text-gray-500 font-bold">Student: <span className="text-gray-800 font-extrabold">{activeSubmission.student?.fullName}</span></p>

              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase">Marks Gained (Max {activeAssignment.maxMarks})</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 85"
                  value={evalMarks}
                  onChange={(e) => setEvalMarks(e.target.value)}
                  className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 rounded-2xl focus:bg-white text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase">Feedback Notes</label>
                <textarea
                  placeholder="Write constructive suggestions..."
                  value={evalFeedback}
                  onChange={(e) => setEvalFeedback(e.target.value)}
                  className="w-full bg-gray-50 p-3 border border-gray-200 rounded-2xl focus:bg-white text-xs min-h-[100px]"
                />
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button type="button" onClick={() => setIsEvaluationModalOpen(false)} className="px-4 py-2 border border-gray-200 rounded-xl font-bold text-gray-600">Cancel</button>
              <button type="submit" disabled={evalSaving} className="px-5 py-2 bg-pink-500 hover:bg-pink-600 disabled:bg-gray-300 text-white rounded-xl font-bold shadow-md shadow-pink-100">
                {evalSaving ? "Saving..." : "Apply Grade"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. ANALYTICS MODAL */}
      {isAnalyticsModalOpen && activeAssignment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-gray-100">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-base font-black text-gray-900">Assignment Statistics</h3>
              <button onClick={() => setIsAnalyticsModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
            </div>

            <div className="p-6">
              {analyticsLoading ? (
                <div className="flex justify-center py-10"><RefreshCw className="animate-spin text-pink-500" size={24} /></div>
              ) : !analyticsData ? (
                <p className="text-center text-xs text-gray-400">Failed to load analytics details.</p>
              ) : (
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-pink-50/50 rounded-2xl border border-pink-100/50 text-center">
                    <p className="text-[10px] text-pink-600 font-bold uppercase">Submission Ratio</p>
                    <p className="text-2xl font-black text-pink-900 mt-1">{analyticsData.submissionPercentage}%</p>
                  </div>
                  <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50 text-center">
                    <p className="text-[10px] text-emerald-600 font-bold uppercase">Average Score</p>
                    <p className="text-2xl font-black text-emerald-900 mt-1">{analyticsData.averageMarks}</p>
                  </div>

                  <div className="border border-gray-100 rounded-2xl p-3.5 space-y-2 col-span-2 mt-2">
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Total Enrolled Students:</span>
                      <span className="font-bold text-gray-800">{analyticsData.totalStudents}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Total Submitted Work:</span>
                      <span className="font-bold text-gray-800">{analyticsData.submitted}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Submitted Late:</span>
                      <span className="font-bold text-amber-600">{analyticsData.late}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Highest Score:</span>
                      <span className="font-bold text-emerald-600">{analyticsData.highestMarks}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-gray-400">Lowest Score:</span>
                      <span className="font-bold text-rose-500">{analyticsData.lowestMarks}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
