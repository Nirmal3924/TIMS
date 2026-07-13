"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Filter,
  Eye,
  Star,
  X,
  RefreshCw,
  Code,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Clock,
  Award,
  Send,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  BookOpen,
  CheckCircle2,
  FileText,
  User,
  GraduationCap,
  Sparkles,
  EyeOff,
  ClipboardList,
  Check,
  Percent,
  Download
} from "lucide-react";
import useProjectStore from "@/store/projectStore";
import useAuthStore from "@/store/authStore";
import useBatchStore from "@/store/batchStore";
import assignmentsService from "@/services/assignments.service";
import batchService from "@/services/batch.service";
import api from "@/services/api";
import AnalyticsCard from "@/shared/components/dashboard/AnalyticsCard";

const Github = (props) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

export default function AdminProjectsPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState("classroom"); // "classroom" | "independent"

  // ============================================
  // TAB 1: CLASSROOM PROJECTS (OLD ASSIGNMENTS) STATE
  // ============================================
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [batches, setBatches] = useState([]);
  const [classSearchQuery, setClassSearchQuery] = useState("");
  const [classStatusFilter, setClassStatusFilter] = useState("All");
  const [classBatchFilter, setClassBatchFilter] = useState("All");
  const [isClassLoading, setIsClassLoading] = useState(false);
  const [classErrorMsg, setClassErrorMsg] = useState("");

  // Modals state
  const [isAddClassModalOpen, setIsAddClassModalOpen] = useState(false);
  const [isGradeClassModalOpen, setIsGradeClassModalOpen] = useState(false);
  
  // Selected items
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  // Form Fields for New Classroom Project
  const [newTitle, setNewTitle] = useState("");
  const [newBatchId, setNewBatchId] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [newMaxMarks, setNewMaxMarks] = useState("100");
  const [newDesc, setNewDesc] = useState("");
  const [newInst, setNewInst] = useState("");

  // Form Fields for Grading Classroom Project
  const [gradeMarks, setGradeMarks] = useState("");
  const [gradeFeedback, setGradeFeedback] = useState("");

  // ============================================
  // TAB 2: INDEPENDENT PROJECTS STATE & STORE
  // ============================================
  const {
    projects,
    isLoading: isIndepLoading,
    isEvaluating,
    error: indepError,
    pagination,
    filters,
    stats,
    isViewModalOpen,
    isEvaluateModalOpen,
    fetchProjects,
    fetchStats,
    evaluateProject,
    setFilters,
    resetFilters,
    applyFilters,
    openViewModal,
    closeViewModal,
    setViewingProject,
    openEvaluateModal,
    closeEvaluateModal,
    clearErrors,
    refreshData,
  } = useProjectStore();

  const [indepEvaluationForm, setIndepEvaluationForm] = useState({
    marks: "",
    feedback: "",
  });
  const [indepViewingProject, setIndepViewingProject] = useState(null);

  // ============================================
  // LIFECYCLE HOOKS
  // ============================================

  // Fetch independent projects stats on mount
  useEffect(() => {
    fetchProjects(1);
    fetchStats();
  }, []);

  // Reset independent project evaluation form
  useEffect(() => {
    if (!isEvaluateModalOpen) {
      setIndepEvaluationForm({ marks: "", feedback: "" });
    }
  }, [isEvaluateModalOpen]);

  // Load Classroom Projects (All Batches and Assignments)
  const loadClassroomData = async () => {
    setIsClassLoading(true);
    setClassErrorMsg("");
    try {
      const data = await assignmentsService.getAll();
      const projectsOnly = (data || []).filter(item => !item.description?.startsWith("MCQ_QUIZ:"));
      setAssignments(projectsOnly);

      // Fetch all batches
      const response = await api.get("/batches?limit=100");
      const fetchedBatches = response.data?.data || [];
      setBatches(fetchedBatches);
      if (fetchedBatches && fetchedBatches.length > 0) {
        setNewBatchId(fetchedBatches[0].id);
      }
    } catch (err) {
      console.error(err);
      setClassErrorMsg("Failed to sync classroom projects. Showing offline fallbacks.");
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
      setIsClassLoading(false);
    }
  };

  useEffect(() => {
    loadClassroomData();
  }, [user]);

  // Sync default target batch with active batch filter selection
  useEffect(() => {
    if (classBatchFilter !== "All") {
      setNewBatchId(classBatchFilter);
    } else if (batches && batches.length > 0) {
      setNewBatchId(batches[0].id);
    }
  }, [classBatchFilter, batches]);

  // Fetch classroom submissions when an assignment is selected
  useEffect(() => {
    if (selectedAssignment) {
      const fetchSubmissions = async () => {
        try {
          const subs = await assignmentsService.getSubmissions(selectedAssignment.id);
          setSubmissions(subs || []);
        } catch (err) {
          console.error(err);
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

  const handleRefreshClassroom = () => {
    loadClassroomData();
    if (selectedAssignment) {
      setSelectedAssignment(null);
    }
  };

  // ============================================
  // EVENT HANDLERS
  // ============================================

  // Classroom Action handlers
  const handleCreateClassroomProject = async (e) => {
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
      setIsAddClassModalOpen(false);

      setNewTitle("");
      setNewDueDate("");
      setNewMaxMarks("100");
      setNewDesc("");
      setNewInst("");
      loadClassroomData();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to create classroom project");
    }
  };

  const handleGradeClassroomSubmission = async (e) => {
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

      setIsGradeClassModalOpen(false);
      setGradeMarks("");
      setGradeFeedback("");
      setSelectedSubmission(null);
    } catch (err) {
      alert("Failed to grade submission. Please try again.");
    }
  };

  const handleDeleteClassroomProject = async (id) => {
    if (confirm("Are you sure you want to delete this classroom project?")) {
      try {
        await assignmentsService.delete(id);
        setAssignments(assignments.filter((as) => as.id !== id));
        if (selectedAssignment?.id === id) {
          setSelectedAssignment(null);
        }
      } catch (err) {
        alert("Failed to delete classroom project");
      }
    }
  };

  // Independent search handlers
  const handleIndepSearch = (query) => {
    setFilters({ search: query });
    if (query === "" || query.length > 2) {
      applyFilters({ search: query });
    }
  };

  const handleIndepStatusFilter = (status) => {
    applyFilters({ status });
  };

  const handleViewIndepProject = (project) => {
    setIndepViewingProject(project);
    setViewingProject(project);
    openViewModal();
  };

  const handleEvaluateIndepProject = (project) => {
    setIndepViewingProject(project);
    setViewingProject(project);
    setIndepEvaluationForm({
      marks: project.marks?.toString() || "",
      feedback: project.feedback || "",
    });
    openEvaluateModal();
  };

  const handleIndepEvaluationSubmit = async (e) => {
    e.preventDefault();
    if (!indepViewingProject) return;

    try {
      await evaluateProject(
        indepViewingProject.id,
        parseInt(indepEvaluationForm.marks),
        indepEvaluationForm.feedback,
        "admin",
      );
      closeEvaluateModal();
    } catch (error) {
      console.error("Evaluation failed:", error);
    }
  };

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusBadgeStyle = (status) => {
    const styles = {
      PENDING: "bg-amber-100 text-amber-800",
      IN_PROGRESS: "bg-blue-100 text-blue-800",
      COMPLETED: "bg-emerald-100 text-emerald-800",
      EVALUATED: "bg-purple-100 text-purple-800",
    };
    return styles[status] || "bg-gray-100 text-gray-800";
  };

  const getGrade = (marks) => {
    if (marks >= 90) return { grade: "A+", color: "text-emerald-600 bg-emerald-50" };
    if (marks >= 80) return { grade: "A", color: "text-emerald-500 bg-emerald-50" };
    if (marks >= 70) return { grade: "B+", color: "text-blue-600 bg-blue-50" };
    if (marks >= 60) return { grade: "B", color: "text-blue-500 bg-blue-50" };
    if (marks >= 50) return { grade: "C", color: "text-amber-600 bg-amber-50" };
    if (marks >= 40) return { grade: "D", color: "text-orange-600 bg-orange-50" };
    return { grade: "F", color: "text-red-600 bg-red-50" };
  };

  // Filtering Classroom Projects
  const filteredClassroomAssignments = assignments.filter((item) => {
    const matchesSearch = item.title?.toLowerCase().includes(classSearchQuery.toLowerCase()) || 
                          item.description?.toLowerCase().includes(classSearchQuery.toLowerCase());
    
    const isOverdue = new Date(item.dueDate) < new Date();
    const matchesStatus = classStatusFilter === "All" || 
                         (classStatusFilter === "Active" && !isOverdue) || 
                         (classStatusFilter === "Overdue" && isOverdue);

    const matchesBatch = classBatchFilter === "All" || item.batchId === classBatchFilter || item.batch?.id === classBatchFilter;
    
    return matchesSearch && matchesStatus && matchesBatch;
  });

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Projects Administration
          </h1>
          <p className="text-gray-600 mt-1">
            Oversee assigned classroom projects and evaluate independent student submissions.
          </p>
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab("classroom")}
          className={`py-3 px-6 font-bold text-sm border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "classroom"
              ? "border-indigo-650 text-indigo-650"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <GraduationCap size={16} />
          Classroom Projects (Assigned)
        </button>
        <button
          onClick={() => setActiveTab("independent")}
          className={`py-3 px-6 font-bold text-sm border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "independent"
              ? "border-indigo-650 text-indigo-650"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <Code size={16} />
          Independent Projects (Self-Submitted)
        </button>
      </div>

      {/* RENDER ACTIVE TAB */}
      {activeTab === "classroom" ? (
        <div className="space-y-6">
          {/* Header Action Row */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -z-10" />
            <div className="text-center md:text-left space-y-1">
              <h2 className="text-xl font-bold text-gray-900 leading-tight">Classroom Project Board</h2>
              <p className="text-gray-500 text-xs font-semibold">
                Create batch-specific tasks, and grade coding repository submissions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button 
                onClick={handleRefreshClassroom}
                className="p-2.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl transition border border-gray-200"
                title="Reload Data"
              >
                <RefreshCw size={16} />
              </button>
              <button 
                onClick={() => setIsAddClassModalOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-700 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-md transition-all duration-300"
              >
                <Plus size={16} />
                <span>Assign Classroom Project</span>
              </button>
            </div>
          </div>

          {/* Classroom Projects Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Left 2 Cols: Projects list */}
            <div className="xl:col-span-2 space-y-5">
              <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="relative w-full sm:max-w-xs">
                    <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input 
                      type="text"
                      placeholder="Search classroom projects..."
                      value={classSearchQuery}
                      onChange={(e) => setClassSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 text-xs font-bold border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Batch:</span>
                      <select 
                        value={classBatchFilter}
                        onChange={(e) => setClassBatchFilter(e.target.value)}
                        className="text-xs font-bold px-3 py-2 border border-gray-200 rounded-xl outline-none bg-white focus:ring-2 focus:ring-indigo-500/20 max-w-[160px]"
                      >
                        <option value="All">All Batches</option>
                        {batches.map((b) => (
                          <option key={b.id} value={b.id}>{b.name || b.batchCode || b.batch_code || 'Unnamed Batch'}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Status:</span>
                      <select 
                        value={classStatusFilter}
                        onChange={(e) => setClassStatusFilter(e.target.value)}
                        className="text-xs font-bold px-3 py-2 border border-gray-200 rounded-xl outline-none bg-white focus:ring-2 focus:ring-indigo-500/20"
                      >
                        <option value="All">All Status</option>
                        <option value="Active">Active</option>
                        <option value="Overdue">Overdue</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-3.5">
                  {isClassLoading ? (
                    <div className="text-center py-12">
                      <RefreshCw size={24} className="animate-spin text-indigo-650 mx-auto mb-2" />
                      <span className="text-xs font-extrabold text-gray-500">Syncing classroom projects...</span>
                    </div>
                  ) : filteredClassroomAssignments.length === 0 ? (
                    <div className="text-center py-16 border-2 border-dashed border-slate-100 rounded-2xl">
                      <FileText size={36} className="text-gray-300 mx-auto mb-2" />
                      <p className="text-slate-500 text-xs font-bold">No classroom projects found</p>
                    </div>
                  ) : (
                    filteredClassroomAssignments.map((item) => {
                      const isOverdue = new Date(item.dueDate) < new Date();
                      const isSelected = selectedAssignment?.id === item.id;
                      return (
                        <div 
                          key={item.id} 
                          className={`p-5 rounded-2xl border transition-all cursor-pointer relative group flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                            isSelected 
                              ? "bg-indigo-50/50 border-indigo-250 ring-2 ring-indigo-200/40" 
                              : "bg-white border-slate-100 hover:border-indigo-150 hover:shadow-sm"
                          }`}
                          onClick={() => setSelectedAssignment(item)}
                        >
                          <div className="space-y-2 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-black px-2 py-0.5 bg-slate-100 text-slate-700 rounded uppercase">
                                {item.batch?.name || "Shared Batch"}
                              </span>
                              {isOverdue ? (
                                <span className="text-[9px] font-extrabold text-red-600 bg-red-50 border border-red-100 px-1.5 py-0.2 rounded-md">Overdue</span>
                              ) : (
                                <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.2 rounded-md">Active</span>
                              )}
                            </div>
                            <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">{item.title}</h3>
                            <p className="text-xs text-slate-500 font-semibold line-clamp-2">{item.description}</p>
                            
                            <div className="flex items-center gap-4 text-[10px] text-gray-400 font-bold pt-1">
                              <span className="flex items-center gap-1">
                                <Calendar size={12} />
                                <span>Due: {formatDate(item.dueDate)}</span>
                              </span>
                              <span className="flex items-center gap-1">
                                <Percent size={12} />
                                <span>Max Marks: {item.maxMarks}</span>
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 md:border-l md:border-slate-100 md:pl-5">
                            <div className="text-center">
                              <span className="block text-lg font-black text-indigo-650">
                                {item.submissionsCount || 0}
                              </span>
                              <span className="text-[9px] text-gray-400 font-extrabold uppercase tracking-wider">Submissions</span>
                            </div>
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteClassroomProject(item.id);
                              }}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="Delete Coursework"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Right 1 Col: Submissions detail */}
            <div className="xl:col-span-1">
              <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm space-y-5 sticky top-24">
                <div className="border-b border-gray-100 pb-4">
                  <h3 className="text-sm font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                    <ClipboardList size={16} className="text-indigo-650" />
                    <span>Submissions Panel</span>
                  </h3>
                  <p className="text-[11px] text-gray-400 font-bold mt-1">
                    {selectedAssignment 
                      ? `Reviewing: "${selectedAssignment.title}"` 
                      : "Select a classroom project to review student submissions."}
                  </p>
                </div>

                {selectedAssignment ? (
                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                    {submissions.length === 0 ? (
                      <div className="text-center py-12 text-gray-400">
                        <Clock size={32} className="mx-auto mb-2 text-gray-300" />
                        <span className="text-xs font-bold">No submissions registered yet</span>
                      </div>
                    ) : (
                      submissions.map((sub) => (
                        <div key={sub.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <h4 className="text-xs font-black text-slate-800 leading-tight">{sub.student?.fullName}</h4>
                              <span className="text-[10px] text-slate-400 font-bold">{sub.student?.email}</span>
                            </div>
                            {sub.status === "Graded" ? (
                              <span className="text-[9px] font-black px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                                {sub.marks} / {selectedAssignment.maxMarks}
                              </span>
                            ) : (
                              <span className="text-[9px] font-black px-2 py-0.5 bg-amber-100 text-amber-800 rounded">Submitted</span>
                            )}
                          </div>

                          <div className="flex items-center justify-between text-[11px] font-bold text-gray-400">
                            <span>Sent: {formatDate(sub.submittedAt)}</span>
                            {sub.submissionUrl && (
                              <a 
                                href={sub.submissionUrl} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="flex items-center gap-1 text-indigo-600 hover:underline"
                              >
                                <ExternalLink size={12} />
                                <span>Code Repository</span>
                              </a>
                            )}
                          </div>

                          {sub.feedback && (
                            <div className="bg-white border border-slate-100 rounded-xl p-2.5 text-[10px] font-bold text-slate-500">
                              <span className="text-slate-400 block mb-0.5">Feedback:</span>
                              "{sub.feedback}"
                            </div>
                          )}

                          <button 
                            onClick={() => {
                              setSelectedSubmission(sub);
                              setGradeMarks(sub.marks ? String(sub.marks) : "");
                              setGradeFeedback(sub.feedback || "");
                              setIsGradeClassModalOpen(true);
                            }}
                            className="w-full py-2 bg-white hover:bg-indigo-50/50 border border-indigo-150 text-indigo-650 font-black text-xs rounded-xl transition shadow-sm"
                          >
                            {sub.status === "Graded" ? "Update Grade" : "Evaluate & Grade"}
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <div className="text-center py-20 text-gray-300">
                    <EyeOff size={40} className="mx-auto mb-3" />
                    <p className="text-xs font-extrabold text-slate-400">No Classroom Project Selected</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Error Messages */}
          {indepError && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle size={20} />
                <span>{indepError}</span>
              </div>
              <button onClick={clearErrors} className="text-red-600 hover:text-red-800">
                <X size={18} />
              </button>
            </div>
          )}

          {/* Analytics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <AnalyticsCard
              title="Total Projects"
              value={stats.total}
              icon={<Code size={28} />}
              color="blue"
            />

            <AnalyticsCard
              title="Pending Evaluation"
              value={stats.pending + stats.completed - stats.evaluated}
              icon={<Star size={28} />}
              color="yellow"
            />

            <AnalyticsCard
              title="Evaluated"
              value={stats.evaluated}
              icon={<Award size={28} />}
              color="purple"
            />

            <AnalyticsCard
              title="Avg Marks"
              value={stats.averageMarks.toFixed(1)}
              icon={<Star size={28} />}
              color="green"
            />
          </div>

          {/* Search and Filters */}
          <div className="card bg-white border border-gray-150 rounded-3xl p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by title, technology, or student..."
                  value={filters.search}
                  onChange={(e) => handleIndepSearch(e.target.value)}
                  className="input-field pl-10"
                />
                {filters.search && (
                  <button onClick={() => handleIndepSearch("")} className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <X size={18} className="text-gray-400 hover:text-gray-600" />
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setFilters({ showFilters: !filters.showFilters })}
                  className={`btn-secondary flex items-center gap-2 ${filters.showFilters ? "bg-gray-300" : ""}`}
                >
                  <Filter size={18} />
                  Filters
                </button>
              </div>
            </div>

            {filters.showFilters && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex flex-wrap gap-2">
                  {["All", "PENDING", "IN_PROGRESS", "COMPLETED", "EVALUATED"].map((status) => (
                    <button
                      key={status}
                      onClick={() => handleIndepStatusFilter(status)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        filters.status === status
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {status === "All" ? "All" : status.replace("_", " ")}
                    </button>
                  ))}
                  <button onClick={resetFilters} className="px-4 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
                    Reset Filters
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Projects Evaluation Table */}
          <div className="card bg-white border border-gray-150 rounded-3xl p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Independent Projects ({pagination.total})
            </h2>

            {isIndepLoading && projects.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : projects.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Code size={48} className="mx-auto text-gray-400 mb-4" />
                <p className="text-lg font-medium">No projects found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-400 text-sm font-medium">
                      <th className="py-3 px-4">Project Title</th>
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Technology</th>
                      <th className="py-3 px-4">Submitted Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Score</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project) => (
                      <tr key={project.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-4 font-semibold text-gray-900">{project.title}</td>
                        <td className="py-4 px-4">{project.student?.fullName}</td>
                        <td className="py-4 px-4 text-sm">{project.technology}</td>
                        <td className="py-4 px-4 text-sm">{formatDate(project.submissionDate)}</td>
                        <td className="py-4 px-4">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeStyle(project.status)}`}>
                            {project.status.replace("_", " ")}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-sm font-bold text-gray-900">
                          {project.status === "EVALUATED" ? `${project.marks}/100` : "Pending"}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => handleViewIndepProject(project)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition">
                              <Eye size={18} />
                            </button>
                            <button onClick={() => handleEvaluateIndepProject(project)} className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition">
                              <Award size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
      // MODAL 1: ADD CLASSROOM PROJECT
      // ======================================================== */}
      {isAddClassModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-md font-black text-slate-800 tracking-tight flex items-center gap-2">
                <Plus className="text-indigo-650" size={18} />
                <span>Assign Classroom Project</span>
              </h3>
              <button onClick={() => setIsAddClassModalOpen(false)} className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateClassroomProject} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Project Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Next.js Landing Page"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-650 bg-slate-50/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Target Batch *</label>
                  <select
                    value={newBatchId}
                    onChange={(e) => setNewBatchId(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-650 bg-white"
                  >
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name || b.batchCode || b.batch_code || 'Unnamed Batch'}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Due Date *</label>
                  <input
                    type="datetime-local"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-650 bg-slate-50/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Maximum Marks</label>
                  <input
                    type="number"
                    placeholder="100"
                    value={newMaxMarks}
                    onChange={(e) => setNewMaxMarks(e.target.value)}
                    className="w-full px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-650 bg-slate-50/50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Description</label>
                <textarea
                  rows={2}
                  placeholder="Provide general description..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-650 bg-slate-50/50 resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Submission Instructions</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Host code on GitHub and post live Vercel url"
                  value={newInst}
                  onChange={(e) => setNewInst(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-650 bg-slate-50/50 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button type="button" onClick={() => setIsAddClassModalOpen(false)} className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl transition">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition">
                  Publish Coursework
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
      // MODAL 2: GRADE CLASSROOM SUBMISSION
      // ======================================================== */}
      {isGradeClassModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-md font-black text-slate-800 tracking-tight flex items-center gap-1.5">
                <Award className="text-indigo-650" size={18} />
                <span>Evaluate Coursework Submission</span>
              </h3>
              <button onClick={() => setIsGradeClassModalOpen(false)} className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleGradeClassroomSubmission} className="space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-650">Student</p>
                <p className="text-xs font-black text-slate-800">{selectedSubmission?.student?.fullName}</p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">
                  Marks Obtained (Max: {selectedAssignment?.maxMarks}) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  max={selectedAssignment?.maxMarks || 100}
                  placeholder="e.g. 85"
                  value={gradeMarks}
                  onChange={(e) => setGradeMarks(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-650 bg-slate-50/50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Feedback / Remarks</label>
                <textarea
                  rows={3}
                  placeholder="Provide feedback to student..."
                  value={gradeFeedback}
                  onChange={(e) => setGradeFeedback(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-650 bg-slate-50/50 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button type="button" onClick={() => setIsGradeClassModalOpen(false)} className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl transition">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition">
                  Submit Score
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
      // MODAL 3: VIEW INDEPENDENT PROJECT DETAIL
      // ======================================================== */}
      {isViewModalOpen && indepViewingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 border border-slate-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-xl font-bold text-gray-900">Independent Project Detail</h3>
              <button onClick={closeViewModal} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>
            <div>
              <h4 className="text-2xl font-bold text-gray-900">{indepViewingProject.title}</h4>
              <p className="text-sm mt-2 text-gray-600">{indepViewingProject.description}</p>
            </div>
            <div className="flex gap-4 border-t pt-4">
              {indepViewingProject.githubUrl && (
                <a href={indepViewingProject.githubUrl} target="_blank" rel="noreferrer" className="btn-secondary flex items-center gap-2 text-sm">
                  <Github size={18} /> Code
                </a>
              )}
              {indepViewingProject.liveUrl && (
                <a href={indepViewingProject.liveUrl} target="_blank" rel="noreferrer" className="btn-primary flex items-center gap-2 text-sm">
                  <ExternalLink size={18} /> Live
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
      // MODAL 4: EVALUATE INDEPENDENT PROJECT
      // ======================================================== */}
      {isEvaluateModalOpen && indepViewingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-100 shadow-2xl p-6">
            <form onSubmit={handleIndepEvaluationSubmit} className="space-y-4">
              <h3 className="text-xl font-bold text-gray-900">Evaluate Project</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Marks (0-100) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  max="100"
                  value={indepEvaluationForm.marks}
                  onChange={(e) => setIndepEvaluationForm({ ...indepEvaluationForm, marks: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Feedback</label>
                <textarea
                  rows={4}
                  value={indepEvaluationForm.feedback}
                  onChange={(e) => setIndepEvaluationForm({ ...indepEvaluationForm, feedback: e.target.value })}
                  className="input-field resize-none"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={closeEvaluateModal} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary bg-indigo-650 text-white" disabled={isEvaluating}>Submit Evaluation</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
