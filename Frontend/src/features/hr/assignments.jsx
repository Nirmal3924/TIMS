"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Eye,
  Trash2,
  Calendar,
  Percent,
  RefreshCw,
  EyeOff,
  ClipboardList,
  Clock,
  FileText,
  CheckCircle2,
  X,
  AlertCircle
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import assignmentsService from "@/services/assignments.service";
import batchService from "@/services/batch.service";
import api from "@/services/api";

export default function HrAssignmentsPage() {
  const { user } = useAuthStore();

  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [batches, setBatches] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [batchFilter, setBatchFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [isStudentsLoading, setIsStudentsLoading] = useState(false);
  const [activeAttemptTab, setActiveAttemptTab] = useState("completed");
  const [activeReviewSubmission, setActiveReviewSubmission] = useState(null);

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const data = await assignmentsService.getAll();
      const mcqOnly = (data || []).filter((item) => item.description?.startsWith("MCQ_QUIZ:"));
      setAssignments(mcqOnly);
      if (mcqOnly.length > 0) {
        setSelectedAssignment(mcqOnly[0]);
      }

      const response = await api.get("/batches?limit=100");
      setBatches(response.data?.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, [user]);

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
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -z-10" />
        <div className="text-center md:text-left space-y-2">
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md uppercase tracking-wider">
            MCQ Assessments Management (HR)
          </span>
          <h1 className="text-2xl font-black text-gray-900 leading-tight">MCQ Quizzes & Results</h1>
          <p className="text-gray-500 text-xs font-semibold">
            Monitor interactive MCQ quizzes created by trainers and review student scores.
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
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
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
                    <option key={b.id} value={b.id}>{b.name}</option>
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
                      <div className="space-y-1.5 flex-1">
                        <span className="text-[10px] font-black px-2 py-0.5 bg-slate-100 text-slate-700 rounded uppercase">
                          {item.batch?.name || "Shared Batch"}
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
