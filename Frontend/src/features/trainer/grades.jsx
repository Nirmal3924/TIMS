"use client";

import { useState, useEffect } from "react";
import {
  Award,
  BookOpen,
  Users,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  RefreshCw,
  Sparkles,
  ChevronRight,
  Edit2,
  Percent,
  Check,
  Plus,
  HelpCircle,
  Calendar,
  X,
  ExternalLink
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import useBatchStore from "@/store/batchStore";
import batchService from "@/services/batch.service";
import assignmentsService from "@/services/assignments.service";
import trainerService from "@/services/trainer.service";
import api from "@/services/api";

export default function TrainerGradesPage() {
  const { user } = useAuthStore();
  const { fetchBatchesByTrainer } = useBatchStore();

  const [activeTab, setActiveTab] = useState("overall"); // "overall" | "assignments"
  const [batchesList, setBatchesList] = useState([]);
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [selectedBatch, setSelectedBatch] = useState(null);
  
  // Overall Grades Tab State
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [updatingEnrollmentId, setUpdatingEnrollmentId] = useState(null);
  const [gradeFormStates, setGradeFormStates] = useState({}); // { enrollmentId: { grade, progress, remarks } }

  // Assignment Marks Tab State
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState("");
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false);
  const [gradingSubmissionId, setGradingSubmissionId] = useState(null);
  const [gradeSubmissionMarks, setGradeSubmissionMarks] = useState("");
  const [gradeSubmissionFeedback, setGradeSubmissionFeedback] = useState("");

  // Create Assignment Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [assignmentDesc, setAssignmentDesc] = useState("");
  const [assignmentInstructions, setAssignmentInstructions] = useState("");
  const [assignmentMaxMarks, setAssignmentMaxMarks] = useState("100");
  const [assignmentDueDate, setAssignmentDueDate] = useState("");
  const [isCreatingAssignment, setIsCreatingAssignment] = useState(false);

  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3000);
  };

  // 1. Fetch batches
  useEffect(() => {
    const loadBatches = async () => {
      try {
        const trainerId = user?.trainerProfileId || user?.id;
        let list = [];
        if (trainerId) {
          list = await fetchBatchesByTrainer(trainerId);
        }
        
        if (!list || list.length === 0) {
          const res = await batchService.getAllBatches(1, 100);
          list = res.data || [];
        }

        setBatchesList(list);
        if (list && list.length > 0) {
          setSelectedBatchId(list[0].id);
        }
      } catch (err) {
        console.error("Failed to load batches", err);
      }
    };
    loadBatches();
  }, [user]);

  // 2. Fetch students & assignments when batch changes
  useEffect(() => {
    if (!selectedBatchId) return;

    const loadBatchDetails = async () => {
      setIsLoadingStudents(true);
      try {
        const res = await batchService.getBatchById(selectedBatchId);
        const details = res?.data || res;
        setSelectedBatch(details);

        // Map students
        if (details && details.enrollments) {
          const mapped = details.enrollments.map(e => ({
            enrollmentId: e.id,
            id: e.student?.id,
            studentId: e.student?.studentId,
            fullName: e.student?.fullName,
            email: e.student?.email,
            photo: e.student?.photo,
            progress: e.progress || 0,
            grade: e.grade || "PENDING",
            remarks: e.remarks || ""
          }));
          setStudents(mapped);

          // Populate form states
          const initialFormStates = {};
          mapped.forEach(st => {
            initialFormStates[st.enrollmentId] = {
              grade: st.grade,
              progress: st.progress,
              remarks: st.remarks
            };
          });
          setGradeFormStates(initialFormStates);
        } else {
          setStudents([]);
        }

        // Map assignments
        if (details && details.assignments) {
          setAssignments(details.assignments);
          if (details.assignments.length > 0) {
            setSelectedAssignmentId(details.assignments[0].id);
          } else {
            setSelectedAssignmentId("");
            setSelectedAssignment(null);
            setSubmissions([]);
          }
        } else {
          setAssignments([]);
          setSelectedAssignmentId("");
          setSelectedAssignment(null);
          setSubmissions([]);
        }
      } catch (err) {
        console.error("Failed to load batch info", err);
        showToast("Failed to load batch data", "error");
      } finally {
        setIsLoadingStudents(false);
      }
    };

    loadBatchDetails();
  }, [selectedBatchId]);

  // 3. Fetch submissions when selected assignment changes
  useEffect(() => {
    if (!selectedAssignmentId) {
      setSubmissions([]);
      setSelectedAssignment(null);
      return;
    }

    const fetchSubmissions = async () => {
      setIsLoadingSubmissions(true);
      try {
        const found = assignments.find(a => a.id === selectedAssignmentId);
        setSelectedAssignment(found);

        const subs = await assignmentsService.getSubmissions(selectedAssignmentId);
        setSubmissions(subs || []);
      } catch (err) {
        console.error("Failed to load submissions", err);
        setSubmissions([]);
      } finally {
        setIsLoadingSubmissions(false);
      }
    };

    fetchSubmissions();
  }, [selectedAssignmentId, assignments]);

  // Save overall enrollment grades
  const handleUpdateGrade = async (enrollmentId) => {
    const formState = gradeFormStates[enrollmentId];
    if (!formState) return;

    setUpdatingEnrollmentId(enrollmentId);
    try {
      await trainerService.updateEnrollmentGrade(enrollmentId, {
        grade: formState.grade,
        progress: formState.progress,
        remarks: formState.remarks
      });

      // Update local state
      setStudents(prev => prev.map(s => {
        if (s.enrollmentId === enrollmentId) {
          return {
            ...s,
            grade: formState.grade,
            progress: formState.progress,
            remarks: formState.remarks
          };
        }
        return s;
      }));

      showToast("Student grades saved successfully!");
    } catch (err) {
      console.error(err);
      showToast("Failed to update student grades.", "error");
    } finally {
      setUpdatingEnrollmentId(null);
    }
  };

  // Grade individual assignment submission
  const handleGradeSubmission = async (submissionId) => {
    if (gradeSubmissionMarks === "") {
      showToast("Please enter marks.", "error");
      return;
    }

    const marksNum = Number(gradeSubmissionMarks);
    if (isNaN(marksNum) || marksNum < 0 || (selectedAssignment && marksNum > selectedAssignment.maxMarks)) {
      showToast(`Marks must be a number between 0 and ${selectedAssignment?.maxMarks || 100}`, "error");
      return;
    }

    setGradingSubmissionId(submissionId);
    try {
      await assignmentsService.gradeSubmission(submissionId, marksNum, gradeSubmissionFeedback);
      
      // Update submissions list
      setSubmissions(prev => prev.map(s => {
        if (s.id === submissionId) {
          return {
            ...s,
            status: "Graded",
            marks: marksNum,
            feedback: gradeSubmissionFeedback,
            gradedBy: user?.name || user?.email
          };
        }
        return s;
      }));

      showToast("Submission graded successfully!");
      setGradeSubmissionMarks("");
      setGradeSubmissionFeedback("");
    } catch (err) {
      console.error(err);
      showToast("Failed to grade submission.", "error");
    } finally {
      setGradingSubmissionId(null);
    }
  };

  // Create Assignment
  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!assignmentTitle || !assignmentDueDate) {
      showToast("Title and due date are required", "error");
      return;
    }

    setIsCreatingAssignment(true);
    try {
      const created = await assignmentsService.create({
        batchId: selectedBatchId,
        title: assignmentTitle,
        description: assignmentDesc,
        instructions: assignmentInstructions,
        maxMarks: Number(assignmentMaxMarks) || 100,
        dueDate: new Date(assignmentDueDate).toISOString()
      });

      showToast("Assignment published successfully!");
      setShowCreateModal(false);
      
      // Reset fields
      setAssignmentTitle("");
      setAssignmentDesc("");
      setAssignmentInstructions("");
      setAssignmentMaxMarks("100");
      setAssignmentDueDate("");

      // Trigger batch details reload to fetch new assignment
      const res = await batchService.getBatchById(selectedBatchId);
      const details = res?.data || res;
      if (details && details.assignments) {
        setAssignments(details.assignments);
        setSelectedAssignmentId(created.id);
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to publish assignment.", "error");
    } finally {
      setIsCreatingAssignment(false);
    }
  };

  // Filter students based on search query
  const filteredStudents = students.filter(st =>
    st.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    st.studentId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    st.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 bg-slate-50 min-h-screen p-4 sm:p-6 text-left">
      {/* Toast Alert */}
      {toast.show && (
        <div className={`fixed top-5 right-5 z-55 flex items-center gap-2 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold transition-all duration-300 transform translate-y-0 ${
          toast.type === "error" 
            ? "bg-rose-50 border-rose-100 text-rose-800" 
            : "bg-emerald-50 border-emerald-100 text-emerald-800"
        }`}>
          {toast.type === "error" ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Premium Banner Header */}
      <div className="bg-gradient-to-br from-slate-900 via-violet-950 to-fuchsia-950 rounded-3xl p-6 sm:p-8 border border-violet-900/30 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden text-white">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-fuchsia-500/10 rounded-full blur-3xl -z-10" />
        
        <div className="text-center md:text-left space-y-3 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/20 text-[10px] font-black text-fuchsia-300 border border-violet-500/30 uppercase tracking-widest">
            <Sparkles size={11} className="animate-pulse" />
            Marks & Grades Registry
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight bg-gradient-to-r from-white via-violet-100 to-fuchsia-200 bg-clip-text text-transparent">
            Student Academic Roster
          </h1>
          <p className="text-violet-200/70 text-xs sm:text-sm font-semibold max-w-xl">
            Evaluate assignment submissions, set overall batch course grades, and monitor student academic performance progress.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto justify-center md:justify-end relative z-10">
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] text-violet-200/60 font-bold uppercase tracking-wider">Active Batch:</span>
            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="text-xs font-black px-4 py-3 border border-violet-850 rounded-2xl outline-none bg-slate-900/90 text-white min-w-[200px] shadow-lg focus:ring-2 focus:ring-fuchsia-500/20 cursor-pointer"
            >
              {batchesList.map((b) => (
                <option key={b.id} value={b.id} className="bg-slate-950 text-white">{b.name || b.batchCode}</option>
              ))}
            </select>
          </div>
          <button 
            onClick={() => {
              const prev = selectedBatchId;
              setSelectedBatchId("");
              setTimeout(() => setSelectedBatchId(prev), 10);
            }}
            className="p-3 bg-slate-900/95 hover:bg-slate-800 text-violet-200 hover:text-white rounded-2xl transition border border-violet-850 shadow-lg"
            title="Reload Data"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab("overall")}
          className={`flex items-center gap-2 px-6 py-3.5 text-xs font-bold border-b-2 transition -mb-px ${
            activeTab === "overall"
              ? "border-violet-650 text-violet-650 bg-violet-50/30 rounded-t-xl"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <Users size={16} />
          <span>Overall Batch Grades</span>
        </button>
        <button
          onClick={() => setActiveTab("assignments")}
          className={`flex items-center gap-2 px-6 py-3.5 text-xs font-bold border-b-2 transition -mb-px ${
            activeTab === "assignments"
              ? "border-violet-650 text-violet-650 bg-violet-50/30 rounded-t-xl"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <Award size={16} />
          <span>Assignment Marks & Evaluations</span>
        </button>
      </div>

      {/* TAB 1: OVERALL BATCH GRADES */}
      {activeTab === "overall" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-800">Student Course Progress & Grades</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">
                  Adjust overall percentage progress, final certification grades, and feedback remarks.
                </p>
              </div>
              <div className="relative w-full sm:max-w-xs">
                <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search students..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs font-bold border border-gray-200 rounded-xl outline-none bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-violet-550/15"
                />
              </div>
            </div>

            {isLoadingStudents ? (
              <div className="text-center py-16">
                <RefreshCw size={24} className="animate-spin text-violet-600 mx-auto mb-2" />
                <p className="text-xs font-bold text-gray-500">Syncing roster...</p>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="text-center py-20 border-2 border-dashed border-slate-100 rounded-2xl">
                <Users size={36} className="text-gray-300 mx-auto mb-2" />
                <p className="text-slate-500 text-xs font-bold">No students found enrolled in this batch.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[800px]">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] text-slate-400 font-black uppercase tracking-wider">
                      <th className="pb-3 pl-2">Student Info</th>
                      <th className="pb-3 w-40">Progress (%)</th>
                      <th className="pb-3 w-36">Overall Grade</th>
                      <th className="pb-3">Remarks / Feedback Log</th>
                      <th className="pb-3 pr-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredStudents.map((st) => {
                      const formState = gradeFormStates[st.enrollmentId] || { grade: "PENDING", progress: 0, remarks: "" };
                      
                      return (
                        <tr key={st.enrollmentId} className="hover:bg-slate-55/30 transition duration-205">
                          <td className="py-4 pl-2">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-violet-50 flex items-center justify-center text-xs font-black text-violet-600 border border-violet-100 uppercase">
                                {st.fullName?.charAt(0) || "S"}
                              </div>
                              <div>
                                <span className="text-xs font-extrabold text-slate-800 block">{st.fullName}</span>
                                <span className="text-[9px] text-slate-400 font-bold block">{st.studentId} • {st.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 pr-4">
                            <div className="flex items-center gap-2">
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={formState.progress}
                                onChange={(e) => setGradeFormStates(prev => ({
                                  ...prev,
                                  [st.enrollmentId]: {
                                    ...prev[st.enrollmentId],
                                    progress: Number(e.target.value)
                                  }
                                }))}
                                className="w-full accent-fuchsia-600 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                              />
                              <span className="text-[11px] font-black text-slate-700 min-w-[28px] text-right">{formState.progress}%</span>
                            </div>
                          </td>
                          <td className="py-4 pr-4">
                            <select
                              value={formState.grade}
                              onChange={(e) => setGradeFormStates(prev => ({
                                ...prev,
                                [st.enrollmentId]: {
                                  ...prev[st.enrollmentId],
                                  grade: e.target.value
                                }
                              }))}
                              className="w-full text-xs font-bold px-2 py-1.5 border border-slate-200 rounded-lg outline-none bg-white focus:border-violet-500"
                            >
                              <option value="PENDING">PENDING</option>
                              <option value="A+">A+ (Outstanding)</option>
                              <option value="A">A (Excellent)</option>
                              <option value="B+">B+ (Very Good)</option>
                              <option value="B">B (Good)</option>
                              <option value="C">C (Satisfactory)</option>
                              <option value="D">D (Pass)</option>
                              <option value="F">F (Fail)</option>
                            </select>
                          </td>
                          <td className="py-4 pr-4">
                            <input
                              type="text"
                              value={formState.remarks}
                              placeholder="e.g. Excellent coder, prompt submissions."
                              onChange={(e) => setGradeFormStates(prev => ({
                                ...prev,
                                [st.enrollmentId]: {
                                  ...prev[st.enrollmentId],
                                  remarks: e.target.value
                                }
                              }))}
                              className="w-full px-3 py-1.5 text-xs font-bold border border-slate-200 rounded-lg outline-none focus:border-violet-500 bg-white"
                            />
                          </td>
                          <td className="py-4 pr-2 text-right">
                            <button
                              disabled={updatingEnrollmentId === st.enrollmentId}
                              onClick={() => handleUpdateGrade(st.enrollmentId)}
                              className="px-3.5 py-1.5 text-[10px] font-black rounded-lg transition-all flex items-center gap-1.5 ml-auto bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white shadow-md shadow-violet-100"
                            >
                              {updatingEnrollmentId === st.enrollmentId ? (
                                <RefreshCw size={12} className="animate-spin" />
                              ) : (
                                <Check size={12} />
                              )}
                              <span>Save Grade</span>
                            </button>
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
      )}

      {/* TAB 2: ASSIGNMENT SUBMISSIONS & MARKS */}
      {activeTab === "assignments" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel: list of assignments */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-800">Assignments Published</h3>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 hover:from-violet-500/20 hover:to-fuchsia-500/20 text-violet-755 font-extrabold text-[10px] rounded-lg transition border border-violet-100"
                >
                  <Plus size={12} />
                  <span>Create Assignment</span>
                </button>
              </div>

              <div className="space-y-2">
                {assignments.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-slate-100 rounded-2xl">
                    <FileText size={28} className="text-gray-300 mx-auto mb-2" />
                    <p className="text-slate-400 text-xs font-bold">No assignments yet.</p>
                  </div>
                ) : (
                  assignments.map(as => {
                    const isSelected = selectedAssignmentId === as.id;
                    const isMCQ = as.description?.startsWith("MCQ_QUIZ:");
                    return (
                      <div
                        key={as.id}
                        onClick={() => setSelectedAssignmentId(as.id)}
                        className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                          isSelected
                            ? "bg-violet-50/40 border-violet-250 ring-2 ring-violet-100"
                            : "bg-white border-slate-100 hover:border-slate-200"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${
                            isMCQ ? "bg-fuchsia-100 text-fuchsia-800" : "bg-violet-100 text-violet-850"
                          }`}>
                            {isMCQ ? "MCQ QUIZ" : "SUBMISSION TASK"}
                          </span>
                          <span className="text-[10px] text-violet-650 font-black">Max Marks: {as.maxMarks}</span>
                        </div>
                        <h4 className="text-xs font-black text-slate-850 truncate">{as.title}</h4>
                        <div className="flex items-center gap-1 text-[9px] text-slate-400 font-semibold mt-1">
                          <Calendar size={10} />
                          <span>Due: {new Date(as.dueDate).toLocaleDateString()}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right panel: Submissions list for selected assignment */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm space-y-4">
              {selectedAssignment ? (
                <>
                  <div className="border-b border-slate-100 pb-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-850">{selectedAssignment.title}</h3>
                        <p className="text-[10px] font-bold text-slate-400 mt-1">
                          Due Date: {new Date(selectedAssignment.dueDate).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-violet-755 bg-violet-50 border border-violet-100 px-3 py-1 rounded-lg">
                          Maximum Score: {selectedAssignment.maxMarks} Points
                        </span>
                      </div>
                    </div>
                    {selectedAssignment.description && !selectedAssignment.description.startsWith("MCQ_QUIZ:") && (
                      <div className="mt-3 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs text-slate-500 font-medium whitespace-pre-wrap">
                        {selectedAssignment.description}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">Submissions & Grading</h4>
                    {isLoadingSubmissions ? (
                      <div className="text-center py-12">
                        <RefreshCw size={20} className="animate-spin text-violet-600 mx-auto mb-2" />
                        <p className="text-xs font-bold text-gray-500">Syncing student attempts...</p>
                      </div>
                    ) : submissions.length === 0 ? (
                      <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-50 rounded-2xl">
                        <Clock size={32} className="mx-auto mb-2 text-slate-250" />
                        <p className="text-xs font-bold">No student attempts recorded for this assignment yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {submissions.map(sub => {
                          const isGraded = sub.status === "Graded";
                          return (
                            <div key={sub.id} className="p-5 bg-slate-50/60 border border-slate-100 rounded-2xl text-left space-y-4 hover:border-slate-200 transition">
                              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-violet-50 flex items-center justify-center text-xs font-black text-violet-600">
                                    {sub.student?.fullName?.charAt(0) || "S"}
                                  </div>
                                  <div>
                                    <h4 className="text-xs font-black text-slate-800 leading-tight">{sub.student?.fullName}</h4>
                                    <span className="text-[10px] text-slate-400 font-semibold">{sub.student?.email}</span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className={`text-[9px] font-black px-2 py-0.5 rounded border uppercase ${
                                    isGraded 
                                      ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                                      : "bg-amber-50 border-amber-100 text-amber-700"
                                  }`}>
                                    {isGraded ? `Graded: ${sub.marks} / ${selectedAssignment.maxMarks}` : "Awaiting Evaluation"}
                                  </span>
                                </div>
                              </div>

                              {/* Submitted Content URL/Attachment */}
                              {(sub.submissionUrl || sub.attachmentUrl) && (
                                <div className="bg-white p-3 rounded-xl border border-slate-150 flex flex-wrap items-center gap-4 justify-between">
                                  <div className="space-y-0.5">
                                    <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Student Submission Link:</span>
                                    <a 
                                      href={sub.submissionUrl || sub.attachmentUrl} 
                                      target="_blank" 
                                      rel="noreferrer"
                                      className="text-xs font-bold text-violet-700 hover:underline flex items-center gap-1.5 break-all"
                                    >
                                      <ExternalLink size={12} />
                                      <span>{sub.submissionUrl || sub.attachmentUrl}</span>
                                    </a>
                                  </div>
                                </div>
                              )}

                              {/* Grading Form / Graded Feedback */}
                              {isGraded ? (
                                <div className="border-t border-slate-200/50 pt-3 space-y-1">
                                  <span className="text-[9px] text-slate-400 font-bold block uppercase">Trainer Comments:</span>
                                  <p className="text-xs font-bold text-slate-650 bg-white border border-slate-100 p-2.5 rounded-xl">
                                    {sub.feedback || "No comments entered."}
                                  </p>
                                  <span className="text-[8px] text-slate-400 block pt-1">
                                    Evaluated by: {sub.gradedBy} on {new Date(sub.gradedAt).toLocaleDateString()}
                                  </span>
                                </div>
                              ) : (
                                <div className="border-t border-slate-200/50 pt-3 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                                  <div className="sm:col-span-1 space-y-1">
                                    <label className="text-[9px] text-slate-400 font-bold block uppercase">Award Marks ({selectedAssignment.maxMarks} max):</label>
                                    <input
                                      type="number"
                                      placeholder="Score"
                                      min="0"
                                      max={selectedAssignment.maxMarks}
                                      onChange={(e) => setGradeSubmissionMarks(e.target.value)}
                                      className="w-full px-3 py-2 text-xs font-black border border-slate-250 rounded-xl bg-white outline-none focus:border-violet-500"
                                    />
                                  </div>
                                  <div className="sm:col-span-2 space-y-1">
                                    <label className="text-[9px] text-slate-400 font-bold block uppercase">Trainer Feedback Remarks:</label>
                                    <input
                                      type="text"
                                      placeholder="e.g. Good logic. Code is clean."
                                      onChange={(e) => setGradeSubmissionFeedback(e.target.value)}
                                      className="w-full px-3 py-2 text-xs font-bold border border-slate-255 rounded-xl bg-white outline-none focus:border-violet-500"
                                    />
                                  </div>
                                  <div className="sm:col-span-1">
                                    <button
                                      onClick={() => handleGradeSubmission(sub.id)}
                                      className="w-full py-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-750 hover:to-fuchsia-750 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-1.5"
                                    >
                                      {gradingSubmissionId === sub.id ? (
                                        <RefreshCw size={12} className="animate-spin" />
                                      ) : (
                                        <Check size={12} />
                                      )}
                                      <span>Submit</span>
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-24 text-slate-350">
                  <FileText size={48} className="mx-auto mb-3" />
                  <p className="text-xs font-extrabold">Select an assignment to view or evaluate student submissions.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CREATE ASSIGNMENT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-800">Publish New Assignment</h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Assignment Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. React Todo Application"
                  value={assignmentTitle}
                  onChange={(e) => setAssignmentTitle(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-550/20"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Short Description</label>
                <textarea
                  placeholder="Summarize the project requirements..."
                  value={assignmentDesc}
                  rows={2}
                  onChange={(e) => setAssignmentDesc(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-550/20 resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Detailed Instructions</label>
                <textarea
                  placeholder="Detailed layout requirements, tech stack constraints, etc."
                  value={assignmentInstructions}
                  rows={3}
                  onChange={(e) => setAssignmentInstructions(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-550/20 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Maximum Marks</label>
                  <input
                    type="number"
                    min="1"
                    value={assignmentMaxMarks}
                    onChange={(e) => setAssignmentMaxMarks(e.target.value)}
                    className="w-full px-4 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-550/20"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Due Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={assignmentDueDate}
                    onChange={(e) => setAssignmentDueDate(e.target.value)}
                    className="w-full px-4 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-550/20"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingAssignment}
                  className="px-5 py-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-755 hover:to-fuchsia-755 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center gap-1.5"
                >
                  {isCreatingAssignment && <RefreshCw size={12} className="animate-spin" />}
                  <span>Publish Assignment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
