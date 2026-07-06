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
  ClipboardList,
  Check,
  Percent
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import useBatchStore from "@/store/batchStore";
import assignmentsService from "@/services/assignments.service";
import batchService from "@/services/batch.service";

export default function TrainerAssignmentsPage() {
  const { user } = useAuthStore();
  const { batches: storeBatches, fetchBatchesByTrainer } = useBatchStore();

  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [batches, setBatches] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [batchFilter, setBatchFilter] = useState("All");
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

  // Load Trainer's Batches and Assignments
  const loadInitialData = async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      // 1. Fetch trainer-filtered assignments
      const data = await assignmentsService.getAll();
      setAssignments(data || []);

      // 2. Fetch trainer's allocated batches
      const trainerId = user?.trainerProfileId || user?.id;
      if (trainerId) {
        const fetchedBatches = await fetchBatchesByTrainer(trainerId);
        setBatches(fetchedBatches || []);
        if (fetchedBatches && fetchedBatches.length > 0) {
          setNewBatchId(fetchedBatches[0].id);
        }
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to sync assignments from server. Showing offline fallbacks.");
      // Offline fallback
      setAssignments([
        {
          id: "mock-1",
          title: "Next.js Custom Layouts",
          description: "Implement nested routing and custom layout wrappers.",
          instructions: "Push code to GitHub and host on Vercel.",
          dueDate: new Date(Date.now() + 86400000 * 3).toISOString(),
          maxMarks: 100,
          status: "Active",
          submissionsCount: 1,
          totalStudents: 15,
          batch: { name: "MERN Stack Batch A", batchCode: "FSD-2026-01" }
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, [user]);

  // Sync default target batch with active batch filter selection
  useEffect(() => {
    if (batchFilter !== "All") {
      setNewBatchId(batchFilter);
    } else if (batches && batches.length > 0) {
      setNewBatchId(batches[0].id);
    }
  }, [batchFilter, batches]);

  // Fetch submissions when an assignment is selected
  useEffect(() => {
    if (selectedAssignment) {
      const fetchSubmissions = async () => {
        try {
          const subs = await assignmentsService.getSubmissions(selectedAssignment.id);
          setSubmissions(subs || []);
        } catch (err) {
          console.error(err);
          // Fallback mock submissions
          setSubmissions([
            {
              id: "sub-mock-1",
              assignmentId: selectedAssignment.id,
              student: { fullName: "Aarav Roy", email: "aarav@gmail.com" },
              submittedAt: new Date().toISOString(),
              submissionUrl: "https://github.com/aarav-roy/nextjs-routing",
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
      setNewDueDate("");
      setNewMaxMarks("100");
      setNewDesc("");
      setNewInst("");
      loadInitialData();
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

  // Filters logic
  const filteredAssignments = assignments.filter((item) => {
    const matchesSearch = item.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const isOverdue = new Date(item.dueDate) < new Date();
    const matchesStatus = statusFilter === "All" || 
                         (statusFilter === "Active" && !isOverdue) || 
                         (statusFilter === "Overdue" && isOverdue);

    const matchesBatch = batchFilter === "All" || item.batchId === batchFilter || item.batch?.id === batchFilter;
    
    return matchesSearch && matchesStatus && matchesBatch;
  });

  return (
    <div className="space-y-8 bg-slate-50 min-h-screen p-4 sm:p-6">
      {/* Top Welcome Header */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-pink-50 rounded-full blur-3xl -z-10" />
        <div className="text-center md:text-left space-y-2">
          <span className="text-xs font-bold text-pink-600 bg-pink-50 px-2.5 py-0.5 rounded-md uppercase tracking-wider">
            Manage Assignments
          </span>
          <h1 className="text-2xl font-black text-gray-900 leading-tight">Student Assignments Portal</h1>
          <p className="text-gray-500 text-xs font-semibold">
            Create learning coursework, review GitHub/URL code submissions, and grade students dynamically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={handleRefresh}
            className="p-2.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl transition border border-gray-200"
            title="Reload Data"
          >
            <RefreshCw size={16} />
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all duration-300"
          >
            <Plus size={16} />
            <span>Create Assignment</span>
          </button>
        </div>
      </div>

      {/* Main Grid split: Assignments List vs Submissions Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Assignments list */}
        <div className="xl:col-span-2 space-y-5">
          <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:max-w-xs">
                <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input 
                  type="text"
                  placeholder="Search assignments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs font-bold border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 bg-slate-50/50"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Batch:</span>
                  <select 
                    value={batchFilter}
                    onChange={(e) => setBatchFilter(e.target.value)}
                    className="text-xs font-bold px-3 py-2 border border-gray-200 rounded-xl outline-none bg-white focus:ring-2 focus:ring-pink-500/20 max-w-[160px]"
                  >
                    <option value="All">All Batches</option>
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name || `Batch - ${b.batchCode}`}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Status:</span>
                  <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="text-xs font-bold px-3 py-2 border border-gray-200 rounded-xl outline-none bg-white focus:ring-2 focus:ring-pink-500/20"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-center gap-2 text-amber-800 text-xs font-semibold">
                <AlertCircle size={16} className="text-amber-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {isLoading ? (
              <div className="text-center py-12 text-sm text-gray-400 font-bold">
                Fetching assignments from backend...
              </div>
            ) : filteredAssignments.length === 0 ? (
              <div className="text-center py-12 text-sm text-gray-400 font-bold">
                No assignments found. Click "Create Assignment" to publish your first coursework.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredAssignments.map((as) => {
                  const isSelected = selectedAssignment?.id === as.id;
                  const isOverdue = new Date(as.dueDate) < new Date();
                  return (
                    <div 
                      key={as.id} 
                      onClick={() => setSelectedAssignment(isSelected ? null : as)}
                      className={`cursor-pointer rounded-2xl border p-5 transition-all duration-300 relative group flex flex-col justify-between ${
                        isSelected 
                          ? "border-pink-500 bg-pink-50/10 shadow-md ring-2 ring-pink-500/10" 
                          : "border-gray-150 bg-white hover:border-gray-300 hover:shadow-sm"
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <span className="text-[9px] font-black uppercase tracking-wider bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                            {as.batch?.name || as.batch?.batchCode || "Assigned Batch"}
                          </span>
                          <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${
                            isOverdue 
                              ? "bg-rose-50 border-rose-100 text-rose-600" 
                              : "bg-emerald-50 border-emerald-100 text-emerald-600"
                          }`}>
                            {isOverdue ? "Overdue" : "Active"}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-sm font-black text-gray-900 group-hover:text-pink-600 transition">
                            {as.title}
                          </h3>
                          <p className="text-xs text-gray-500 font-medium line-clamp-2 mt-1">
                            {as.description || "No description provided."}
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-gray-100 pt-3 mt-4 flex items-center justify-between text-[10px] text-gray-400 font-semibold">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} className="text-gray-400" />
                          Due: {new Date(as.dueDate).toLocaleDateString("en-IN")}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded font-black">
                            Max: {as.maxMarks} Marks
                          </span>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteAssignment(as.id);
                            }}
                            className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Submissions Viewer */}
        <div className="space-y-5">
          <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm min-h-[400px]">
            {selectedAssignment ? (
              <div className="space-y-6">
                <div className="border-b border-gray-100 pb-4 flex justify-between items-start gap-4">
                  <div>
                    <span className="text-[9px] font-black uppercase text-pink-600">Submissions Roster</span>
                    <h2 className="text-sm font-black text-gray-900 mt-0.5 leading-snug">
                      {selectedAssignment.title}
                    </h2>
                  </div>
                  <button 
                    onClick={() => setSelectedAssignment(null)}
                    className="p-1 text-gray-400 hover:text-gray-600 rounded-lg"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="space-y-3">
                  {submissions.length === 0 ? (
                    <div className="text-center py-12 text-xs text-gray-400 font-bold">
                      No submissions uploaded yet for this assignment.
                    </div>
                  ) : (
                    submissions.map((sub) => {
                      const isGraded = sub.status === "Graded";
                      return (
                        <div key={sub.id} className="p-4 rounded-2xl bg-slate-50 border border-gray-150 space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-xs font-black text-gray-900">{sub.student?.fullName}</h4>
                              <p className="text-[10px] text-gray-400 font-medium">{sub.student?.email}</p>
                            </div>
                            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${
                              isGraded 
                                ? "bg-emerald-50 border-emerald-100 text-emerald-600" 
                                : "bg-blue-50 border-blue-100 text-blue-600"
                            }`}>
                              {sub.status}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-gray-500">
                            <span className="font-semibold">Submitted: {new Date(sub.submittedAt).toLocaleDateString("en-IN")}</span>
                            {sub.submissionUrl && (
                              <a 
                                href={sub.submissionUrl} 
                                target="_blank" 
                                rel="noreferrer"
                                className="text-indigo-600 hover:underline font-bold"
                              >
                                View Repo / URL 🔗
                              </a>
                            )}
                          </div>

                          {isGraded ? (
                            <div className="bg-white p-3 rounded-xl border border-gray-200 text-[10px] space-y-1.5">
                              <div className="flex justify-between items-center text-gray-700 font-bold">
                                <span>Marks Awarded:</span>
                                <span className="text-emerald-600 font-black">{sub.marks} / {selectedAssignment.maxMarks}</span>
                              </div>
                              {sub.feedback && (
                                <p className="text-gray-500 font-medium italic">"{sub.feedback}"</p>
                              )}
                            </div>
                          ) : (
                            <button 
                              onClick={() => {
                                setSelectedSubmission(sub);
                                setGradeMarks(selectedAssignment.maxMarks.toString());
                                setGradeFeedback("");
                                setIsGradeModalOpen(true);
                              }}
                              className="w-full py-2 bg-pink-500 hover:opacity-95 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition"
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
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-3">
                <div className="p-4 bg-slate-50 border border-gray-100 rounded-full text-gray-400">
                  <ClipboardList size={32} />
                </div>
                <h3 className="text-xs font-black text-gray-800">No Assignment Selected</h3>
                <p className="text-[10px] text-gray-400 font-semibold max-w-[180px]">
                  Select an active assignment from the roster list to check and grade student submissions.
                </p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* CREATE ASSIGNMENT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-150 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gradient-to-r from-pink-50 to-indigo-50/60">
              <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                <BookOpen size={16} className="text-pink-600" />
                Publish Coursework / Assignment
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600 rounded-lg">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleCreateAssignment} className="p-6 space-y-4">
              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Assignment Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Next.js Routing & Layouts"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Target Allocated Batch</label>
                <select 
                  value={newBatchId}
                  onChange={(e) => setNewBatchId(e.target.value)}
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition bg-white"
                >
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name || `Batch - ${b.batchCode}`}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Max Marks</label>
                  <input 
                    type="number" 
                    required
                    value={newMaxMarks}
                    onChange={(e) => setNewMaxMarks(e.target.value)}
                    className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Submission Deadline</label>
                  <input 
                    type="datetime-local"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Description / Problem Statement</label>
                <textarea 
                  rows={3}
                  placeholder="Describe the coursework tasks..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition outline-none resize-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Submission Instructions</label>
                <textarea 
                  rows={2}
                  placeholder="e.g. Upload your project on GitHub and host on Vercel"
                  value={newInst}
                  onChange={(e) => setNewInst(e.target.value)}
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition outline-none resize-none"
                />
              </div>

              <div className="border-t border-gray-50 pt-4 mt-6 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl text-xs font-bold text-gray-500 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-lg transition"
                >
                  Publish Coursework
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GRADE SUBMISSION MODAL */}
      {isGradeModalOpen && selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-150 w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gradient-to-r from-emerald-50 to-teal-50/60">
              <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                <Percent size={16} className="text-emerald-600" />
                Grade Student Submission
              </h3>
              <button onClick={() => setIsGradeModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600 rounded-lg">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleGradeSubmission} className="p-6 space-y-4">
              <div className="p-3 bg-emerald-50/40 border border-emerald-100 rounded-xl text-xs">
                <p className="font-bold text-emerald-800">Student: {selectedSubmission.student?.fullName}</p>
                <p className="text-[10px] text-gray-500 font-semibold mt-0.5">Max Marks possible: {selectedAssignment.maxMarks}</p>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Marks Scored</label>
                <input 
                  type="number" 
                  required
                  max={selectedAssignment.maxMarks}
                  min={0}
                  value={gradeMarks}
                  onChange={(e) => setGradeMarks(e.target.value)}
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Feedback / Remarks</label>
                <textarea 
                  rows={3}
                  placeholder="Provide guidance and review feedback..."
                  value={gradeFeedback}
                  onChange={(e) => setGradeFeedback(e.target.value)}
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition outline-none resize-none"
                />
              </div>

              <div className="border-t border-gray-50 pt-4 mt-6 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsGradeModalOpen(false)}
                  className="px-4 py-2.5 bg-gray-55 hover:bg-gray-100 rounded-xl text-xs font-bold text-gray-500 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-500 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-lg transition"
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
