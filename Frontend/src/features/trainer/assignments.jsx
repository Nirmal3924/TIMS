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
  Percent,
  PlusCircle,
  MinusCircle
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import useBatchStore from "@/store/batchStore";
import assignmentsService from "@/services/assignments.service";
import batchService from "@/services/batch.service";
import api from "@/services/api";

export default function TrainerAssignmentsPage() {
  const { user } = useAuthStore();
  const { batches: storeBatches, fetchBatchesByTrainer } = useBatchStore();

  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [batches, setBatches] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [batchFilter, setBatchFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Modals / Builder State
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  // Form Fields for MCQ Quiz Builder
  const [quizTitle, setQuizTitle] = useState("");
  const [targetBatchId, setTargetBatchId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [questions, setQuestions] = useState([
    {
      id: 1,
      questionText: "",
      options: ["", ""],
      correctOptionIndex: 0,
      points: 1
    }
  ]);

  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [isStudentsLoading, setIsStudentsLoading] = useState(false);
  const [activeAttemptTab, setActiveAttemptTab] = useState("completed");
  const [activeReviewSubmission, setActiveReviewSubmission] = useState(null);

  // Load Trainer's Batches and Assignments
  const loadInitialData = async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const data = await assignmentsService.getAll();
      // Only keep MCQ assignments (description starts with "MCQ_QUIZ:")
      const mcqOnly = (data || []).filter((item) => item.description?.startsWith("MCQ_QUIZ:"));
      setAssignments(mcqOnly);
      if (mcqOnly.length > 0) {
        setSelectedAssignment(mcqOnly[0]);
      }

      const trainerId = user?.trainerProfileId || user?.id;
      let fetchedBatches = [];
      if (trainerId) {
        fetchedBatches = await fetchBatchesByTrainer(trainerId);
      }
      if (!fetchedBatches || fetchedBatches.length === 0) {
        const response = await api.get("/batches?limit=100");
        fetchedBatches = response.data?.data || [];
      }
      setBatches(fetchedBatches);
      if (fetchedBatches && fetchedBatches.length > 0) {
        setTargetBatchId(fetchedBatches[0].id);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to sync MCQ assignments.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, [user]);

  // Fetch submissions and batch students when a quiz is selected
  useEffect(() => {
    if (selectedAssignment) {
      const fetchSubmissionsAndStudents = async () => {
        setIsStudentsLoading(true);
        try {
          const subs = await assignmentsService.getSubmissions(selectedAssignment.id);
          setSubmissions(subs || []);

          const batchId = selectedAssignment.batchId || selectedAssignment.batch?.id;
          if (batchId) {
            const batchRes = await batchService.getBatchById(batchId);
            const batchDetails = batchRes?.data || batchRes;
            const studentsList = batchDetails?.enrollments?.map(e => e.student).filter(Boolean) || batchDetails?.students || [];
            setEnrolledStudents(studentsList);
          } else {
            setEnrolledStudents([]);
          }
        } catch (err) {
          console.error("Failed to load submissions or batch students:", err);
          setSubmissions([]);
          setEnrolledStudents([]);
        } finally {
          setIsStudentsLoading(false);
        }
      };
      fetchSubmissionsAndStudents();
    } else {
      setSubmissions([]);
      setEnrolledStudents([]);
    }
  }, [selectedAssignment]);

  const handleRefresh = () => {
    loadInitialData();
    if (selectedAssignment) {
      setSelectedAssignment(null);
    }
  };

  // Builder handlers
  const handleAddQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: Date.now(),
        questionText: "",
        options: ["", ""],
        correctOptionIndex: 0,
        points: 1
      }
    ]);
  };

  const handleDeleteQuestion = (id) => {
    if (questions.length === 1) return;
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleQuestionTextChange = (id, text) => {
    setQuestions(
      questions.map(q => (q.id === id ? { ...q, questionText: text } : q))
    );
  };

  const handleAddOption = (qId) => {
    setQuestions(
      questions.map(q => {
        if (q.id === qId) {
          return { ...q, options: [...q.options, ""] };
        }
        return q;
      })
    );
  };

  const handleDeleteOption = (qId, optionIdx) => {
    setQuestions(
      questions.map(q => {
        if (q.id === qId) {
          if (q.options.length <= 2) return q;
          const updatedOptions = q.options.filter((_, idx) => idx !== optionIdx);
          let updatedCorrectIndex = q.correctOptionIndex;
          if (updatedCorrectIndex >= updatedOptions.length) {
            updatedCorrectIndex = updatedOptions.length - 1;
          }
          return { ...q, options: updatedOptions, correctOptionIndex: updatedCorrectIndex };
        }
        return q;
      })
    );
  };

  const handleOptionTextChange = (qId, optionIdx, text) => {
    setQuestions(
      questions.map(q => {
        if (q.id === qId) {
          const updatedOptions = [...q.options];
          updatedOptions[optionIdx] = text;
          return { ...q, options: updatedOptions };
        }
        return q;
      })
    );
  };

  const handleCorrectOptionSelect = (qId, optionIdx) => {
    setQuestions(
      questions.map(q => (q.id === qId ? { ...q, correctOptionIndex: optionIdx } : q))
    );
  };

  const handlePointsChange = (qId, pts) => {
    setQuestions(
      questions.map(q => (q.id === qId ? { ...q, points: Number(pts) || 0 } : q))
    );
  };

  const handlePublishQuiz = async (e) => {
    e.preventDefault();
    if (!quizTitle || !targetBatchId || !dueDate) return;

    // Validate that questions are filled out
    for (const q of questions) {
      if (!q.questionText.trim()) {
        alert("Please fill in the question text for all questions.");
        return;
      }
      for (const opt of q.options) {
        if (!opt.trim()) {
          alert("Please fill in all options for all questions.");
          return;
        }
      }
    }

    const totalMarks = questions.reduce((sum, q) => sum + q.points, 0);

    try {
      const serializedDescription = "MCQ_QUIZ:" + JSON.stringify(questions);
      
      await assignmentsService.create({
        batchId: targetBatchId,
        title: quizTitle,
        description: serializedDescription,
        instructions: "Complete this online MCQ Quiz assignment.",
        maxMarks: totalMarks,
        dueDate: new Date(dueDate).toISOString()
      });

      setIsBuilderOpen(false);
      setQuizTitle("");
      setQuestions([
        {
          id: Date.now(),
          questionText: "",
          options: ["", ""],
          correctOptionIndex: 0,
          points: 1
        }
      ]);
      loadInitialData();
    } catch (err) {
      alert("Failed to create MCQ Quiz assignment.");
    }
  };

  const handleDeleteQuiz = async (id) => {
    if (confirm("Are you sure you want to delete this MCQ Quiz?")) {
      try {
        await assignmentsService.delete(id);
        setAssignments(assignments.filter((as) => as.id !== id));
        if (selectedAssignment?.id === id) {
          setSelectedAssignment(null);
        }
      } catch (err) {
        alert("Failed to delete MCQ Quiz.");
      }
    }
  };

  // Filters logic
  const filteredAssignments = assignments.filter((item) => {
    const matchesSearch = item.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBatch = batchFilter === "All" || item.batchId === batchFilter || item.batch?.id === batchFilter;
    return matchesSearch && matchesBatch;
  });

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="space-y-8 bg-slate-50 min-h-screen p-4 sm:p-6 text-left">
      {/* Top Welcome Header */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -z-10" />
        <div className="text-center md:text-left space-y-2">
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md uppercase tracking-wider">
            MCQ Assessments
          </span>
          <h1 className="text-2xl font-black text-gray-900 leading-tight">MCQ Quiz Form Builder</h1>
          <p className="text-gray-500 text-xs font-semibold">
            Build interactive multiple-choice question quizzes (Google Forms style) and track student completion scores automatically.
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
            onClick={() => setIsBuilderOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-750 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all duration-300"
          >
            <Plus size={16} />
            <span>Create MCQ Quiz</span>
          </button>
        </div>
      </div>

      {isBuilderOpen ? (
        // ========================================================
        // GOOGLE FORMS STYLE FORM BUILDER
        // ========================================================
        <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-lg max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <ClipboardList className="text-indigo-650" />
              <span>Create MCQ Quiz Assignment</span>
            </h2>
            <button 
              onClick={() => setIsBuilderOpen(false)}
              className="p-2 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handlePublishQuiz} className="space-y-6">
            {/* Meta information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Quiz Title *</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. JavaScript ES6 Concepts"
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Target Batch *</label>
                <select 
                  value={targetBatchId}
                  onChange={(e) => setTargetBatchId(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name || b.batchCode || b.batch_code || 'Unnamed Batch'}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Due Date & Time *</label>
                <input 
                  type="datetime-local" 
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            {/* Questions List */}
            <div className="space-y-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Quiz Questions</h3>
              {questions.map((q, qIdx) => (
                <div key={q.id} className="p-6 bg-white border border-slate-200 rounded-3xl shadow-sm relative group space-y-4 hover:border-indigo-200 transition">
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-xs font-black text-indigo-650 bg-indigo-50 px-2.5 py-1 rounded-lg">Question {qIdx + 1}</span>
                    <button 
                      type="button"
                      onClick={() => handleDeleteQuestion(q.id)}
                      className="p-1 text-slate-400 hover:text-red-500 rounded transition opacity-0 group-hover:opacity-100"
                      title="Delete Question"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <input 
                      type="text"
                      required
                      placeholder="Enter question text here..."
                      value={q.questionText}
                      onChange={(e) => handleQuestionTextChange(q.id, e.target.value)}
                      className="w-full px-4 py-3 text-xs font-extrabold border-b border-slate-200 focus:border-indigo-600 outline-none transition"
                    />

                    {/* Options list */}
                    <div className="space-y-2.5 pl-4">
                      {q.options.map((opt, optIdx) => (
                        <div key={optIdx} className="flex items-center gap-3">
                          <input 
                            type="radio"
                            name={`correct-ans-${q.id}`}
                            checked={q.correctOptionIndex === optIdx}
                            onChange={() => handleCorrectOptionSelect(q.id, optIdx)}
                            className="text-indigo-600 focus:ring-indigo-500"
                          />
                          <input 
                            type="text"
                            required
                            placeholder={`Option ${optIdx + 1}`}
                            value={opt}
                            onChange={(e) => handleOptionTextChange(q.id, optIdx, e.target.value)}
                            className="flex-1 px-3 py-1.5 text-xs font-bold border border-slate-200 rounded-lg outline-none focus:border-indigo-550"
                          />
                          {q.options.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteOption(q.id, optIdx)}
                              className="text-slate-400 hover:text-red-500 transition"
                            >
                              <MinusCircle size={16} />
                            </button>
                          )}
                        </div>
                      ))}
                      <button 
                        type="button"
                        onClick={() => handleAddOption(q.id)}
                        className="flex items-center gap-1.5 text-[11px] font-black text-indigo-650 hover:underline pt-1"
                      >
                        <PlusCircle size={14} />
                        <span>Add Option</span>
                      </button>
                    </div>
                  </div>

                  {/* Points Setup */}
                  <div className="flex items-center gap-2 justify-end border-t border-slate-100 pt-3">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Question Marks:</span>
                    <input 
                      type="number"
                      min="1"
                      value={q.points}
                      onChange={(e) => handlePointsChange(q.id, e.target.value)}
                      className="w-16 px-2 py-1 text-xs font-black border border-slate-200 rounded-lg outline-none text-center"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center border-t border-slate-100 pt-4">
              <button 
                type="button"
                onClick={handleAddQuestion}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-extrabold text-xs rounded-xl transition"
              >
                <Plus size={16} />
                <span>Add Question</span>
              </button>

              <div className="flex items-center gap-2">
                <button 
                  type="button" 
                  onClick={() => setIsBuilderOpen(false)}
                  className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition"
                >
                  Save & Publish MCQ Quiz
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : (
        // ========================================================
        // QUIZZES LIST & SUBMISSIONS DETAIL VIEW
        // ========================================================
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left List */}
          <div className="xl:col-span-2 space-y-5">
            <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-full sm:max-w-xs">
                  <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input 
                    type="text"
                    placeholder="Search quizzes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 text-xs font-bold border border-gray-200 rounded-xl outline-none bg-slate-50/50"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Batch:</span>
                  <select 
                    value={batchFilter}
                    onChange={(e) => setBatchFilter(e.target.value)}
                    className="text-xs font-bold px-3 py-2 border border-gray-200 rounded-xl outline-none bg-white max-w-[160px]"
                  >
                    <option value="All">All Batches</option>
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name || b.batchCode || b.batch_code || 'Unnamed Batch'}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3.5">
                {isLoading ? (
                  <div className="text-center py-12">
                    <RefreshCw size={24} className="animate-spin text-indigo-650 mx-auto mb-2" />
                    <span className="text-xs font-extrabold text-gray-500">Loading quizzes...</span>
                  </div>
                ) : filteredAssignments.length === 0 ? (
                  <div className="text-center py-16 border-2 border-dashed border-slate-100 rounded-2xl">
                    <FileText size={36} className="text-gray-300 mx-auto mb-2" />
                    <p className="text-slate-500 text-xs font-bold">No MCQ Quizzes created yet.</p>
                  </div>
                ) : (
                  filteredAssignments.map((item) => {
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
                        <div className="space-y-1.5 flex-1 text-left">
                          <span className="text-[10px] font-black px-2 py-0.5 bg-slate-100 text-slate-700 rounded uppercase">
                            {item.batch?.name || item.batch?.batchCode || "Shared Batch"}
                          </span>
                          <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">{item.title}</h3>
                          
                          <div className="flex items-center gap-4 text-[10px] text-gray-400 font-bold pt-1">
                            <span className="flex items-center gap-1">
                              <Calendar size={12} />
                              <span>Due: {formatDate(item.dueDate)}</span>
                            </span>
                            <span className="flex items-center gap-1">
                              <Percent size={12} />
                              <span>Max Score: {item.maxMarks}</span>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 md:border-l md:border-slate-100 md:pl-5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteQuiz(item.id);
                            }}
                            className="p-2 text-gray-400 hover:text-red-650 hover:bg-red-50 rounded-lg transition"
                            title="Delete MCQ Quiz"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right Panel: Submissions list */}
          <div className="xl:col-span-1">
            <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm space-y-5 sticky top-24">
              <div className="border-b border-gray-100 pb-4 text-left">
                <h3 className="text-sm font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                  <ClipboardList size={16} className="text-indigo-650" />
                  <span>Student Attempts</span>
                </h3>
                <p className="text-[11px] text-gray-400 font-bold mt-1">
                  {selectedAssignment 
                    ? `Reviewing quiz scores: "${selectedAssignment.title}"` 
                    : "Select an MCQ Quiz to see student completion scores."}
                </p>
              </div>

              {selectedAssignment ? (
                <div className="space-y-4">
                  {/* Summary Stat Box */}
                  {(() => {
                    const submittedStudentIds = new Set(submissions.map(s => s.studentId || s.student?.id));
                    const pendingStudents = enrolledStudents.filter(student => student && !submittedStudentIds.has(student.id));

                    return (
                      <>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3 text-center">
                            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Completed</span>
                            <span className="text-lg font-black text-emerald-800">{submissions.length}</span>
                          </div>
                          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-3 text-center">
                            <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Pending</span>
                            <span className="text-lg font-black text-amber-800">
                              {isStudentsLoading ? "..." : pendingStudents.length}
                            </span>
                          </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b border-gray-100 pt-2">
                          <button
                            type="button"
                            onClick={() => setActiveAttemptTab("completed")}
                            className={`flex-1 pb-2.5 text-xs font-bold transition-all border-b-2 text-center ${
                              activeAttemptTab === "completed"
                                ? "border-indigo-600 text-indigo-600 font-black"
                                : "border-transparent text-gray-400 hover:text-gray-600"
                            }`}
                          >
                            Completed ({submissions.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveAttemptTab("pending")}
                            className={`flex-1 pb-2.5 text-xs font-bold transition-all border-b-2 text-center ${
                              activeAttemptTab === "pending"
                                ? "border-indigo-600 text-indigo-600 font-black"
                                : "border-transparent text-gray-400 hover:text-gray-600"
                            }`}
                          >
                            Pending ({isStudentsLoading ? "..." : pendingStudents.length})
                          </button>
                        </div>

                        {/* List Content */}
                        <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1 pt-1">
                          {isStudentsLoading ? (
                            <div className="text-center py-12">
                              <RefreshCw size={24} className="animate-spin text-indigo-650 mx-auto mb-2" />
                              <span className="text-xs font-bold text-gray-500">Loading details...</span>
                            </div>
                          ) : activeAttemptTab === "completed" ? (
                            submissions.length === 0 ? (
                              <div className="text-center py-12 text-gray-400">
                                <Clock size={32} className="mx-auto mb-2 text-gray-300" />
                                <span className="text-xs font-bold">No students attempted yet</span>
                              </div>
                            ) : (
                              submissions.map((sub) => (
                                  <div 
                                  key={sub.id} 
                                  onClick={() => setActiveReviewSubmission(sub)}
                                  className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-left cursor-pointer hover:border-indigo-300 hover:bg-slate-100/50 transition-all duration-200 group/item"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div>
                                      <h4 className="text-xs font-black text-slate-800 leading-tight group-hover/item:text-indigo-600 transition-colors">{sub.student?.fullName}</h4>
                                      <span className="text-[10px] text-slate-400 font-bold">{sub.student?.email}</span>
                                    </div>
                                    <span className="text-[10px] font-black px-2 py-1 bg-emerald-100 text-emerald-800 rounded-md">
                                      Score: {sub.marks} / {selectedAssignment.maxMarks}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-gray-400">
                                    <span>Completed At: {formatDate(sub.submittedAt)}</span>
                                    <span className="text-indigo-650 opacity-0 group-hover/item:opacity-100 transition-opacity flex items-center gap-0.5">
                                      View Details &rarr;
                                    </span>
                                  </div>
                                </div>
                              ))
                            )
                          ) : (
                            pendingStudents.length === 0 ? (
                              <div className="text-center py-12 text-gray-400">
                                <CheckCircle2 size={32} className="mx-auto mb-2 text-emerald-500 animate-bounce" />
                                <span className="text-xs font-bold text-slate-650">All students completed!</span>
                              </div>
                            ) : (
                              pendingStudents.map((stud) => (
                                <div key={stud.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1 text-left">
                                  <h4 className="text-xs font-black text-slate-800 leading-tight">{stud.fullName}</h4>
                                  <span className="text-[10px] text-slate-400 font-bold block">{stud.email}</span>
                                  {stud.phone && (
                                    <span className="text-[10px] text-slate-500 font-bold block">
                                      Phone: {stud.phone}
                                    </span>
                                  )}
                                </div>
                              ))
                            )
                          )}
                        </div>
                      </>
                    );
                  })()}
                </div>
              ) : (
                <div className="text-center py-20 text-gray-300">
                  <EyeOff size={40} className="mx-auto mb-3" />
                  <p className="text-xs font-extrabold text-slate-400">No MCQ Quiz Selected</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeReviewSubmission && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100 text-left">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-sm font-black text-slate-800 leading-tight">
                  {activeReviewSubmission.student?.fullName}'s Attempt Detail
                </h3>
                <span className="text-[10px] text-slate-400 font-bold block mt-1">
                  Quiz: "{selectedAssignment?.title}" | Attempted: {formatDate(activeReviewSubmission.submittedAt)}
                </span>
              </div>
              <button 
                onClick={() => setActiveReviewSubmission(null)}
                className="p-2 hover:bg-slate-200 text-slate-400 hover:text-slate-650 rounded-xl transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {/* Score Banner */}
              <div className="bg-indigo-50 border border-indigo-150 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider block">Autograded Score</span>
                  <span className="text-xl font-black text-indigo-950">
                    {activeReviewSubmission.marks} <span className="text-xs font-normal text-indigo-700">/ {selectedAssignment?.maxMarks}</span>
                  </span>
                </div>
                <span className="text-xs font-extrabold px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg">
                  {Math.round((activeReviewSubmission.marks / (selectedAssignment?.maxMarks || 1)) * 100)}% Correct
                </span>
              </div>

              {/* Questions Details */}
              {(() => {
                let quizQuestions = [];
                if (selectedAssignment?.description?.startsWith("MCQ_QUIZ:")) {
                  try {
                    quizQuestions = JSON.parse(selectedAssignment.description.substring(9));
                  } catch (e) {
                    console.error(e);
                  }
                }

                let studentAnswers = {};
                const isDetailed = activeReviewSubmission.submissionUrl?.startsWith("MCQ_ANSWERS:");
                if (isDetailed) {
                  try {
                    studentAnswers = JSON.parse(activeReviewSubmission.submissionUrl.substring(12)) || {};
                  } catch (e) {
                    console.error(e);
                  }
                }

                return (
                  <div className="space-y-4">
                    {!isDetailed && (
                      <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 flex items-start gap-2.5">
                        <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                        <p className="text-[11px] text-amber-800 font-bold leading-normal">
                          Note: Detailed question-wise option history is not available for attempts completed before this update. Showing correct answers below.
                        </p>
                      </div>
                    )}

                    {quizQuestions.length === 0 ? (
                      <p className="text-xs text-gray-400 text-center py-6 font-bold">No questions found in this quiz.</p>
                    ) : (
                      quizQuestions.map((q, idx) => {
                        const studentAnsIdx = isDetailed ? studentAnswers[q.id] : null;
                        const isCorrect = isDetailed && studentAnsIdx === q.correctOptionIndex;

                        return (
                          <div key={q.id || idx} className="p-4 bg-slate-50 border border-slate-200/60 rounded-2xl space-y-3">
                            <div className="flex items-start justify-between gap-4">
                              <h4 className="text-xs font-black text-slate-800 leading-snug">
                                {idx + 1}. {q.questionText}
                              </h4>
                              {isDetailed ? (
                                isCorrect ? (
                                  <span className="text-[9px] font-black px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md shrink-0">
                                    +{q.points} pt
                                  </span>
                                ) : (
                                  <span className="text-[9px] font-black px-2 py-0.5 bg-rose-100 text-rose-800 rounded-md shrink-0">
                                    0 / {q.points} pt
                                  </span>
                                )
                              ) : (
                                <span className="text-[9px] font-black px-2 py-0.5 bg-slate-200 text-slate-650 rounded-md shrink-0">
                                  {q.points} pt
                                </span>
                              )}
                            </div>

                            <div className="space-y-2 pl-2">
                              {q.options.map((opt, optIdx) => {
                                const isCorrectOpt = optIdx === q.correctOptionIndex;
                                const isStudentOpt = isDetailed && optIdx === studentAnsIdx;

                                let optClass = "border-slate-200 bg-white text-slate-600";
                                if (isCorrectOpt) {
                                  optClass = "border-emerald-250 bg-emerald-50 text-emerald-800 font-extrabold";
                                } else if (isStudentOpt && !isCorrectOpt) {
                                  optClass = "border-rose-250 bg-rose-50 text-rose-800 font-extrabold";
                                }

                                return (
                                  <div key={optIdx} className={`px-3 py-2 text-xs border rounded-xl flex items-center justify-between gap-3 ${optClass}`}>
                                    <span>{opt}</span>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      {isCorrectOpt && (
                                        <span className="text-[9px] font-black bg-emerald-200 text-emerald-800 px-1.5 py-0.5 rounded uppercase tracking-wider">
                                          Correct
                                        </span>
                                      )}
                                      {isStudentOpt && (
                                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider ${
                                          isCorrect ? "bg-emerald-200 text-emerald-800" : "bg-rose-200 text-rose-800"
                                        }`}>
                                          Selected
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 flex justify-end bg-slate-50/50">
              <button
                onClick={() => setActiveReviewSubmission(null)}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-750 text-white font-extrabold text-xs rounded-xl shadow-md transition"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
