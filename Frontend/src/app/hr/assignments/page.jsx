"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  X,
  Calendar,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  User,
  GraduationCap,
  Sparkles,
  RefreshCw,
  EyeOff,
  ClipboardList
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import assignmentsService from "@/services/assignments.service";
import api from "@/services/api";

export default function HRAssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [batches, setBatches] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false);
  
  // Selected items
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  // Form Fields for New Assignment
  const [newTitle, setNewTitle] = useState("");
  const [newBatchId, setNewBatchId] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [newMaxMarks, setNewMaxMarks] = useState("100");
  const [newDesc, setNewDesc] = useState("");
  const [newInst, setNewInst] = useState("");

  // Form Fields for Grading
  const [gradeMarks, setGradeMarks] = useState("");
  const [gradeFeedback, setGradeFeedback] = useState("");

  // Fetch batches & assignments on load
  const loadInitialData = async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const data = await assignmentsService.getAll();
      setAssignments(data);

      // Fetch active batches to associate during assignment creation
      const batchesRes = await api.get("/batches");
      setBatches(batchesRes.data?.data || []);
    } catch (err) {
      setErrorMsg("Failed to sync assignments from database. Showing offline mock values.");
      // Offline fallback mock data
      setAssignments([
        {
          id: "a1",
          title: "React JS Core Fundamentals",
          course: "Full Stack Web Development",
          batch: { batchCode: "FSWD-2026-A" },
          dueDate: "2026-06-25T18:00:00.000Z",
          maxMarks: 100,
          status: "Active",
          submissionsCount: 1,
          totalStudents: 15,
          description: "Build a single page application using React components.",
          instructions: "Push code to GitHub repository."
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Fetch submissions when an assignment is selected
  useEffect(() => {
    if (selectedAssignment) {
      const fetchSubmissions = async () => {
        try {
          const subs = await assignmentsService.getSubmissions(selectedAssignment.id);
          setSubmissions(subs);
        } catch (err) {
          // Fallback mock submissions
          setSubmissions([
            {
              id: "s1",
              assignmentId: selectedAssignment.id,
              student: { fullName: "Aditya Sharma", email: "aditya@company.com" },
              submittedAt: "2026-06-16T12:30:00.000Z",
              submissionUrl: "https://github.com/aditya-sharma/react-basics",
              status: "Submitted",
              marks: null,
              feedback: ""
            }
          ]);
        }
      };
      fetchSubmissions();
    } else {
      setSubmissions([]);
    }
  }, [selectedAssignment]);

  const handleRefresh = () => {
    loadInitialData();
    if (selectedAssignment) {
      setSelectedAssignment(null);
    }
  };

  // Create Assignment Action
  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!newTitle || !newBatchId || !newDueDate) return;

    try {
      const created = await assignmentsService.create({
        batchId: newBatchId,
        title: newTitle,
        description: newDesc,
        instructions: newInst,
        maxMarks: Number(newMaxMarks) || 100,
        dueDate: new Date(newDueDate).toISOString()
      });

      setAssignments([created, ...assignments]);
      setIsAddModalOpen(false);

      // Reset fields
      setNewTitle("");
      setNewBatchId("");
      setNewDueDate("");
      setNewMaxMarks("100");
      setNewDesc("");
      setNewInst("");
      loadInitialData(); // reload statistics
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to create assignment");
    }
  };

  // Grade Submission Action
  const handleGradeSubmission = async (e) => {
    e.preventDefault();
    if (!selectedSubmission || !gradeMarks) return;

    try {
      const updated = await assignmentsService.gradeSubmission(
        selectedSubmission.id,
        Number(gradeMarks),
        gradeFeedback
      );

      setSubmissions(
        submissions.map((sub) => (sub.id === selectedSubmission.id ? { ...sub, ...updated } : sub))
      );

      setIsGradeModalOpen(false);
      setGradeMarks("");
      setGradeFeedback("");
      setSelectedSubmission(null);
    } catch (err) {
      alert("Failed to grade submission. Please try again.");
    }
  };

  // Delete Assignment Action
  const handleDeleteAssignment = async (id) => {
    if (confirm("Are you sure you want to delete this assignment?")) {
      try {
        await assignmentsService.delete(id);
        setAssignments(assignments.filter((as) => as.id !== id));
        if (selectedAssignment?.id === id) {
          setSelectedAssignment(null);
        }
      } catch (err) {
        alert("Failed to delete assignment");
      }
    }
  };

  // Helpers
  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const isOverdue = (dueDateStr) => {
    return new Date(dueDateStr) < new Date();
  };

  // Filtered assignments
  const filteredAssignments = assignments.filter((assign) => {
    const matchesSearch =
      assign.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (assign.course && assign.course.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (assign.batch?.batchCode && assign.batch.batchCode.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (statusFilter === "All") return matchesSearch;
    return matchesSearch && assign.status === statusFilter;
  });

  return (
    <div className="space-y-8 bg-slate-50 min-h-screen p-1 sm:p-2">
      {/* Header Panel */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-indigo-50 rounded-lg text-indigo-600">
              <ClipboardList size={20} />
            </div>
            <span className="text-xs font-semibold text-indigo-600 tracking-wider uppercase">Academic Administration</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Assignment Portal</h1>
          <p className="text-gray-500 text-sm mt-1">Publish, evaluate, and track student task submissions</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold rounded-2xl border border-gray-200/60 transition-all duration-300 active:scale-95"
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin text-indigo-600" : ""} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all duration-300 active:scale-95"
          >
            <Plus size={20} />
            <span>Create Assignment</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-amber-50 border border-amber-100 text-amber-800 px-5 py-4 rounded-2xl flex items-center gap-3">
          <AlertCircle size={20} className="text-amber-600" />
          <span className="text-xs font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            title: "Active Assignments",
            value: assignments.filter((a) => a.status === "Active").length,
            desc: "Tasks currently open for student submission",
            icon: BookOpen,
            color: "from-blue-500 to-indigo-500",
            bg: "bg-blue-50/50"
          },
          {
            title: "Total Submissions",
            value: assignments.reduce((acc, curr) => acc + (curr.submissionsCount || 0), 0),
            desc: "Across all active course batches",
            icon: FileText,
            color: "from-violet-500 to-purple-500",
            bg: "bg-purple-50/50"
          },
          {
            title: "Pending Evaluation",
            value: submissions.filter((s) => s.status === "Submitted").length,
            desc: "Submissions awaiting score & feedback",
            icon: Clock,
            color: "from-amber-500 to-orange-500",
            bg: "bg-amber-50/50"
          },
          {
            title: "Completion Rate",
            value: `${Math.round(
              (assignments.reduce((acc, curr) => acc + (curr.submissionsCount || 0), 0) /
                Math.max(1, assignments.reduce((acc, curr) => acc + (curr.totalStudents || 15), 0))) *
                100
            )}%`,
            desc: "Average compliance ratio across batches",
            icon: CheckCircle2,
            color: "from-emerald-500 to-teal-500",
            bg: "bg-emerald-50/50"
          }
        ].map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-gray-100/10 to-gray-200/5 rounded-bl-full pointer-events-none" />
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl bg-gradient-to-br ${card.color} text-white shadow-md`}>
                  <Icon size={22} />
                </div>
              </div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{card.title}</p>
              <p className="text-3xl font-extrabold text-gray-900 mt-2 mb-1">{card.value}</p>
              <p className="text-xs text-gray-400">{card.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Assignments List & Submissions Checker */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: List of Assignments */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <span>Assignments Register</span>
              <span className="px-2.5 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full font-semibold">
                {filteredAssignments.length}
              </span>
            </h2>

            {/* Filter controls */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Search size={18} className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by title, course, or batch..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                />
              </div>
              <div className="flex gap-2">
                {["All", "Active", "Closed"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all ${
                      statusFilter === st
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Assignments Table/List */}
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <LoaderWidget />
              </div>
            ) : filteredAssignments.length === 0 ? (
              <div className="text-center py-20 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                <FileText size={40} className="mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500 font-medium">No assignments found</p>
                <p className="text-gray-400 text-xs mt-1">Try relaxing filters or post a new assignment</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAssignments.map((assign) => {
                  const isSel = selectedAssignment?.id === assign.id;
                  const totalSt = assign.totalStudents || 15;
                  const ratio = (assign.submissionsCount || 0) / totalSt;
                  const percent = Math.round(ratio * 100);

                  return (
                    <div
                      key={assign.id}
                      onClick={() => setSelectedAssignment(assign)}
                      className={`p-5 rounded-2xl border transition-all cursor-pointer group ${
                        isSel
                          ? "bg-indigo-50/40 border-indigo-300 ring-1 ring-indigo-300/40"
                          : "bg-white border-gray-200/80 hover:border-gray-300 hover:shadow-sm"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md">
                              {assign.batch?.batchCode || "FSWD-2026"}
                            </span>
                            <span className="text-xs text-gray-400 font-medium">{assign.course || "Technical Course"}</span>
                          </div>
                          <h3 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors mt-2 text-base">
                            {assign.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              assign.status === "Active"
                                ? "bg-green-50 text-green-700 border border-green-100"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {assign.status}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteAssignment(assign.id);
                            }}
                            className="p-1 text-gray-400 hover:text-rose-500 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <p className="text-gray-500 text-xs line-clamp-2 mt-2 leading-relaxed">
                        {assign.description || "No description provided."}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 mt-4 border-t border-gray-100 text-xs text-gray-500 font-medium">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={14} className="text-gray-400" />
                          <span>Due: {formatDate(assign.dueDate)}</span>
                          {assign.status === "Active" && isOverdue(assign.dueDate) && (
                            <span className="text-rose-500 font-bold ml-1">(Overdue)</span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Sparkles size={14} className="text-gray-400" />
                          <span>Max Marks: {assign.maxMarks}</span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                            <span>Submissions</span>
                            <span className="font-semibold text-gray-700">
                              {assign.submissionsCount || 0}/{totalSt} ({percent}%)
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Submissions Board */}
        <div className="space-y-5">
          <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Submissions Inspector</h2>
                <p className="text-xs text-gray-400 mt-0.5">Evaluate and grade submissions</p>
              </div>
              <FileText size={20} className="text-indigo-500" />
            </div>

            {!selectedAssignment ? (
              <div className="text-center py-16 px-4 bg-slate-50/50 rounded-2xl border border-dashed border-gray-200">
                <FileText className="mx-auto text-gray-300 mb-3" size={36} />
                <p className="text-gray-700 font-semibold text-sm">No Assignment Selected</p>
                <p className="text-gray-400 text-xs mt-1.5 max-w-[200px] mx-auto">
                  Click on any assignment card in the register list to audit submissions.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-indigo-50/30 border border-indigo-100 p-4 rounded-2xl">
                  <p className="text-[11px] font-bold text-indigo-600 uppercase tracking-wide">Selected Task</p>
                  <h4 className="font-bold text-gray-900 text-sm mt-1">{selectedAssignment.title}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">{selectedAssignment.batch?.batchCode} • Due {formatDate(selectedAssignment.dueDate)}</p>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Submissions List</p>
                  {submissions.length === 0 ? (
                    <p className="text-xs text-gray-400 italic py-4 text-center">No submissions recorded yet for this batch.</p>
                  ) : (
                    submissions.map((sub) => {
                      return (
                        <div
                          key={sub.id}
                          className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-gray-50 transition"
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <h5 className="font-bold text-gray-900 text-xs flex items-center gap-1">
                                <User size={12} className="text-gray-400" />
                                {sub.student?.fullName || "Student"}
                              </h5>
                              <p className="text-[10px] text-gray-400">{sub.student?.email}</p>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                sub.status === "Graded"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {sub.status}
                            </span>
                          </div>

                          {sub.submissionUrl && (
                            <div className="mt-2.5">
                              <a
                                href={sub.submissionUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-indigo-600 hover:text-indigo-700 hover:underline font-semibold break-all"
                              >
                                {sub.submissionUrl}
                              </a>
                            </div>
                          )}

                          <div className="text-[10px] text-gray-400 mt-1">
                            Submitted: {formatDate(sub.submittedAt)}
                          </div>

                          {sub.status === "Graded" ? (
                            <div className="mt-3 p-2 bg-white rounded-lg border border-gray-100 text-[11px] space-y-1">
                              <div className="flex justify-between font-bold text-gray-700">
                                <span>Marks:</span>
                                <span>{sub.marks} / {selectedAssignment.maxMarks}</span>
                              </div>
                              {sub.feedback && (
                                <p className="text-gray-500 italic mt-0.5">"{sub.feedback}"</p>
                              )}
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setSelectedSubmission(sub);
                                setIsGradeModalOpen(true);
                              }}
                              className="w-full mt-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] rounded-lg transition-colors"
                            >
                              Evaluate & Grade
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CREATE ASSIGNMENT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setIsAddModalOpen(false)}
          />
          <div className="relative bg-white rounded-3xl shadow-xl w-full max-w-xl overflow-hidden border border-gray-100">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">Post New Assignment</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-700 transition"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateAssignment} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Assignment Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ReactJS Hooks & Lifecycle Project"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Target Batch Code
                </label>
                <select
                  required
                  value={newBatchId}
                  onChange={(e) => setNewBatchId(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition bg-white"
                >
                  <option value="">Select Batch</option>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.batchCode} ({b.course?.name || "N/A"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Due Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Max Marks
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newMaxMarks}
                    onChange={(e) => setNewMaxMarks(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Assignment Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Provide context and summary of the assignment task..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Submission Instructions
                </label>
                <textarea
                  rows={2}
                  placeholder="Add specific guidelines for students (e.g. submit github repository url)..."
                  value={newInst}
                  onChange={(e) => setNewInst(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold rounded-xl border border-gray-200 transition text-sm text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/10 transition text-sm text-center"
                >
                  Post Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GRADE EVALUATION MODAL */}
      {isGradeModalOpen && selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setIsGradeModalOpen(false)}
          />
          <div className="relative bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden border border-gray-100">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Evaluate Submission</h3>
                <p className="text-xs text-gray-400 mt-0.5">{selectedSubmission.student?.fullName}</p>
              </div>
              <button
                onClick={() => setIsGradeModalOpen(false)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-700 transition"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleGradeSubmission} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Marks Awarded (Max {selectedAssignment?.maxMarks})
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={selectedAssignment?.maxMarks}
                  placeholder={`Enter score 0 - ${selectedAssignment?.maxMarks}`}
                  value={gradeMarks}
                  onChange={(e) => setGradeMarks(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Evaluation Feedback
                </label>
                <textarea
                  rows={4}
                  placeholder="Share feedback on code structure, optimization, UX quality, or missing requirements..."
                  value={gradeFeedback}
                  onChange={(e) => setGradeFeedback(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsGradeModalOpen(false)}
                  className="flex-1 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold rounded-xl border border-gray-200 transition text-sm text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/10 transition text-sm text-center"
                >
                  Submit Grades
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function LoaderWidget() {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-100 animate-pulse" />
        <div className="w-12 h-12 rounded-full border-t-4 border-indigo-600 absolute inset-0 animate-spin" />
      </div>
      <span className="text-sm font-semibold text-indigo-600 tracking-wide">Syncing data...</span>
    </div>
  );
}
