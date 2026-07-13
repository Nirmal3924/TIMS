"use client";

import { useState, useEffect } from "react";
import {
  ClipboardList,
  Sparkles,
  HelpCircle,
  Play,
  CheckCircle,
  Clock,
  Calendar,
  Percent,
  XCircle,
  Award,
  RefreshCw,
  Eye,
  ChevronRight,
  ChevronLeft,
  Send
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import assignmentsService from "@/services/assignments.service";
import api from "@/services/api";

export default function StudentAssignmentsPage() {
  const { user } = useAuthStore();

  const [quizzes, setQuizzes] = useState([]);
  const [submissions, setSubmissions] = useState({}); // quizId -> submission
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Quiz Attempting State
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [activeQuizQuestions, setActiveQuizQuestions] = useState([]);
  const [answers, setAnswers] = useState({}); // questionId -> selectedOptionIdx
  const [isSubmittingAttempt, setIsSubmittingAttempt] = useState(false);
  const [quizFinishedScore, setQuizFinishedScore] = useState(null);

  // Load active quizzes assigned to the student's batch
  const loadQuizzesData = async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      // 1. Resolve student's batch ID
      let studentBatchId = null;
      try {
        const profileRes = await api.get("/students/my-enrollments");
        const enrollments = profileRes.data?.data || [];
        if (enrollments.length > 0) {
          studentBatchId = enrollments[0].batchId;
        }
      } catch (e) {
        console.error("Failed to fetch student profile for batch filter:", e);
      }

      // 2. Fetch all quizzes
      const allQuizzes = await assignmentsService.getAll();
      
      // Filter MCQ quizzes and check batch
      const mcqOnly = allQuizzes.filter(q => q.description?.startsWith("MCQ_QUIZ:"));
      const filtered = studentBatchId
        ? mcqOnly.filter(q => q.batchId === studentBatchId)
        : mcqOnly;

      setQuizzes(filtered);

      // 3. For each quiz, check student's submission status
      const submissionMap = {};
      await Promise.all(
        filtered.map(async (q) => {
          try {
            const subs = await assignmentsService.getSubmissions(q.id);
            const mySub = subs.find(s => s.student?.email === user?.email || s.studentId === user?.studentProfileId);
            if (mySub) {
              submissionMap[q.id] = mySub;
            }
          } catch (err) {
            console.error(err);
          }
        })
      );
      setSubmissions(submissionMap);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to sync assignments from server.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadQuizzesData();
  }, [user]);

  // Launch quiz attempt
  const handleStartQuiz = (quiz) => {
    try {
      const parsedQuestions = JSON.parse(quiz.description.replace("MCQ_QUIZ:", ""));
      setActiveQuiz(quiz);
      setActiveQuizQuestions(parsedQuestions);
      setAnswers({});
      setQuizFinishedScore(null);
    } catch (err) {
      alert("This MCQ quiz has a corrupted structure and cannot be loaded.");
    }
  };

  const handleOptionSelect = (qId, optionIdx) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: optionIdx
    }));
  };

  // Submit attempt
  const handleSubmitQuizAttempt = async (e) => {
    e.preventDefault();
    if (!activeQuiz || isSubmittingAttempt) return;

    // Check that all questions are answered
    const unanswered = activeQuizQuestions.some(q => answers[q.id] === undefined);
    if (unanswered && !confirm("You have unanswered questions. Are you sure you want to submit the quiz?")) {
      return;
    }

    setIsSubmittingAttempt(true);

    try {
      // Calculate score
      let finalScore = 0;
      activeQuizQuestions.forEach(q => {
        const studentAns = answers[q.id];
        if (studentAns === q.correctOptionIndex) {
          finalScore += q.points;
        }
      });

      // Submit autograded completion with serialized answers
      const submissionUrlValue = "MCQ_ANSWERS:" + JSON.stringify(answers);
      const result = await assignmentsService.submitWork(
        activeQuiz.id,
        submissionUrlValue,
        finalScore,
        "Graded",
        "Auto-graded MCQ Quiz attempt completed successfully."
      );

      // Update local state
      setSubmissions(prev => ({
        ...prev,
        [activeQuiz.id]: result
      }));

      setQuizFinishedScore(finalScore);
    } catch (err) {
      alert("Failed to submit quiz attempt. Please try again.");
    } finally {
      setIsSubmittingAttempt(false);
    }
  };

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
    <div className="space-y-6 bg-slate-50 min-h-screen p-4 sm:p-6 text-left">
      {/* Quiz Attempt Mode Header / Main Layout */}
      {activeQuiz ? (
        // ========================================================
        // DISTRACTION-FREE QUIZ ATTEMPT INTERFACE
        // ========================================================
        <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl space-y-6">
          {quizFinishedScore !== null ? (
            // Quiz completed view
            <div className="flex flex-col items-center justify-center py-12 text-center space-y-6">
              <div className="relative bg-emerald-50 text-emerald-600 p-8 rounded-full border border-emerald-100 shadow-sm flex items-center justify-center w-28 h-28">
                <CheckCircle size={48} className="animate-bounce" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Quiz Submitted Successfully!</h2>
                <p className="text-slate-500 text-xs font-semibold max-w-sm mx-auto">
                  Your responses have been autograded instantly. Results have been reported to the trainer dashboard.
                </p>
              </div>

              <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-6 w-full max-w-sm flex items-center justify-between">
                <div className="text-left">
                  <span className="text-[10px] text-indigo-750 font-black uppercase tracking-wider block">Autograded Score</span>
                  <span className="text-2xl font-black text-indigo-950">
                    {quizFinishedScore} <span className="text-sm font-normal text-indigo-750">/ {activeQuiz.maxMarks}</span>
                  </span>
                </div>
                <div className="bg-indigo-600 text-white font-extrabold text-xs px-4 py-2 rounded-2xl flex items-center gap-1">
                  <Award size={16} />
                  <span>Graded</span>
                </div>
              </div>

              <button 
                onClick={() => {
                  setActiveQuiz(null);
                  setQuizFinishedScore(null);
                  loadQuizzesData();
                }}
                className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition"
              >
                Back to Quiz Dashboard
              </button>
            </div>
          ) : (
            // Quiz attempting questions view
            <form onSubmit={handleSubmitQuizAttempt} className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-150 pb-4">
                <div>
                  <span className="text-[10px] font-black px-2 py-0.5 bg-indigo-55 text-indigo-650 rounded-md uppercase">Attempting Quiz</span>
                  <h2 className="text-xl font-black text-slate-800 tracking-tight mt-1">{activeQuiz.title}</h2>
                </div>
                <button 
                  type="button" 
                  onClick={() => {
                    if (confirm("Are you sure you want to exit the quiz? Your progress will be lost.")) {
                      setActiveQuiz(null);
                    }
                  }}
                  className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition"
                >
                  <XCircle size={22} />
                </button>
              </div>

              <div className="space-y-6">
                {activeQuizQuestions.map((q, idx) => (
                  <div key={q.id} className="p-6 bg-slate-50/50 border border-slate-200 rounded-3xl space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <h4 className="text-xs font-black text-slate-800">
                        {idx + 1}. {q.questionText}
                      </h4>
                      <span className="text-[9px] font-bold text-gray-400 bg-white border px-2 py-0.5 rounded uppercase">
                        {q.points} Points
                      </span>
                    </div>

                    <div className="space-y-2.5 pl-3">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = answers[q.id] === optIdx;
                        return (
                          <label 
                            key={optIdx} 
                            className={`flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition ${
                              isSelected 
                                ? "bg-white border-indigo-600 ring-2 ring-indigo-250/20" 
                                : "bg-white border-slate-200 hover:border-slate-350"
                            }`}
                          >
                            <input 
                              type="radio" 
                              name={`ans-${q.id}`} 
                              checked={isSelected}
                              onChange={() => handleOptionSelect(q.id, optIdx)}
                              className="text-indigo-600 focus:ring-indigo-500"
                            />
                            <span className="text-xs font-bold text-slate-700">{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-150">
                <button 
                  type="button" 
                  onClick={() => {
                    if (confirm("Are you sure you want to exit the quiz? Your progress will be lost.")) {
                      setActiveQuiz(null);
                    }
                  }}
                  className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmittingAttempt}
                  className="flex items-center gap-1.5 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-750 text-white font-extrabold text-xs rounded-xl shadow-lg transition"
                >
                  {isSubmittingAttempt ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Submitting Attempt...</span>
                    </>
                  ) : (
                    <>
                      <Send size={14} />
                      <span>Submit Quiz</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        // ========================================================
        // STUDENT MCQ QUIZ DASHBOARD
        // ========================================================
        <div className="space-y-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-100/60 via-purple-100/40 to-pink-100/50 p-6 md:p-8 border border-white/60 shadow-sm backdrop-blur-md">
            <div className="relative z-10 max-w-2xl text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 text-[10px] font-bold text-indigo-600 border border-indigo-100/40 shadow-sm uppercase tracking-wider mb-3.5">
                <Sparkles size={11} className="animate-spin duration-1000" />
                MCQ Assessments Active
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
                MCQ & Quiz-Based Assignments
              </h1>
              <p className="mt-2 text-xs md:text-sm font-semibold text-gray-600 leading-relaxed">
                Test your conceptual knowledge with interactive MCQ quizzes assigned by your batch trainers. Auto-graded instantly upon completion.
              </p>
            </div>
            
            <div className="absolute right-0 top-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-purple-200/20 blur-3xl" />
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center justify-between">
              <span className="text-sm font-semibold">{errorMsg}</span>
            </div>
          )}

          {/* Quizzes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="card animate-pulse h-48 bg-slate-100 rounded-2xl" />
              ))
            ) : quizzes.length === 0 ? (
              <div className="col-span-full text-center py-16 border-2 border-dashed border-slate-100 rounded-2xl bg-white">
                <ClipboardList size={48} className="mx-auto text-slate-300 mb-2" />
                <p className="text-slate-500 text-sm font-bold">No MCQ Quizzes currently assigned to your batch.</p>
              </div>
            ) : (
              quizzes.map((quiz) => {
                const submission = submissions[quiz.id];
                const isOverdue = new Date(quiz.dueDate) < new Date();
                
                return (
                  <div key={quiz.id} className="bg-white border border-slate-150 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition text-left">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black px-2 py-0.5 bg-slate-100 text-slate-700 rounded uppercase">
                          MCQ Assessment
                        </span>
                        {submission ? (
                          <span className="text-[9px] font-extrabold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100">
                            Completed
                          </span>
                        ) : isOverdue ? (
                          <span className="text-[9px] font-extrabold bg-red-50 text-red-700 border border-red-100 px-2 py-0.5 rounded">Overdue</span>
                        ) : (
                          <span className="text-[9px] font-extrabold bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded">Active</span>
                        )}
                      </div>

                      <h3 className="text-lg font-black text-slate-800 tracking-tight leading-snug">{quiz.title}</h3>
                      <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                        Complete this online multiple-choice quiz assessment. Total marks: {quiz.maxMarks}.
                      </p>
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-4 space-y-3.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-gray-400">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          <span>Due: {formatDate(quiz.dueDate)}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Percent size={12} />
                          <span>Max Marks: {quiz.maxMarks}</span>
                        </span>
                      </div>

                      {submission && (
                        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3.5 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-emerald-800 font-extrabold block">Your Graded Score</span>
                            <span className="text-md font-black text-emerald-950">
                              {submission.marks} <span className="text-xs font-normal text-emerald-800">/ {quiz.maxMarks}</span>
                            </span>
                          </div>
                          <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-xs font-black">
                            Autograded
                          </span>
                        </div>
                      )}

                      {!submission && !isOverdue && (
                        <button
                          onClick={() => handleStartQuiz(quiz)}
                          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-1.5"
                        >
                          <Play size={14} />
                          <span>Attempt MCQ Quiz</span>
                        </button>
                      )}

                      {!submission && isOverdue && (
                        <button
                          disabled
                          className="w-full py-2.5 bg-slate-100 text-slate-400 font-extrabold text-xs rounded-xl border border-slate-200 cursor-not-allowed flex items-center justify-center gap-1.5"
                        >
                          <XCircle size={14} />
                          <span>Quiz Closed</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
