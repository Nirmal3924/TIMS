"use client";

import { useState, useEffect } from "react";
import {
  Award,
  BookOpen,
  Calendar,
  Sparkles,
  RefreshCw,
  Clock,
  FileText,
  Percent,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import assignmentsService from "@/services/assignments.service";
import api from "@/services/api";

export default function StudentGradesPage() {
  const { user } = useAuthStore();
  const [enrollment, setEnrollment] = useState(null);
  const [gradesList, setGradesList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3000);
  };

  const loadGradesData = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch student batch enrollment
      const profileRes = await api.get("/students/my-enrollments");
      const enrollments = profileRes.data?.data || [];
      
      if (enrollments.length === 0) {
        setIsLoading(false);
        return;
      }
      
      const activeEnrollment = enrollments[0];
      setEnrollment(activeEnrollment);

      // 2. Fetch all assignments in batch
      const allAssignments = await assignmentsService.getAll();
      const batchAssignments = (allAssignments || []).filter(
        a => a.batchId === activeEnrollment.batchId
      );

      // 3. Fetch student submissions for each assignment
      const resolvedGrades = await Promise.all(
        batchAssignments.map(async (ass) => {
          let score = null;
          let feedback = "";
          let status = "Not Submitted";
          let submittedAt = null;

          try {
            const subs = await assignmentsService.getSubmissions(ass.id);
            const mySub = subs.find(
              s => s.student?.email === user?.email || s.studentId === user?.studentProfileId
            );
            if (mySub) {
              score = mySub.marks;
              feedback = mySub.feedback || "";
              status = mySub.status || "Submitted";
              submittedAt = mySub.submittedAt;
            }
          } catch (err) {
            console.error(err);
          }

          return {
            id: ass.id,
            title: ass.title,
            isMCQ: ass.description?.startsWith("MCQ_QUIZ:"),
            maxMarks: ass.maxMarks,
            dueDate: ass.dueDate,
            score,
            feedback,
            status,
            submittedAt
          };
        })
      );

      setGradesList(resolvedGrades);
    } catch (err) {
      console.error(err);
      showToast("Failed to load your grades sheet.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadGradesData();
    }
  }, [user]);

  // Helper to compute grade based on percentage score
  const calculateGradeFromMarks = (score, max) => {
    if (score === null || score === undefined) return { grade: "N/A", color: "text-slate-400 bg-slate-50 border-slate-100" };
    const pct = (score / max) * 100;
    if (pct >= 90) return { grade: "A+", color: "text-emerald-600 bg-emerald-50 border-emerald-100" };
    if (pct >= 80) return { grade: "A", color: "text-emerald-500 bg-emerald-50 border-emerald-100" };
    if (pct >= 70) return { grade: "B+", color: "text-blue-600 bg-blue-50 border-blue-100" };
    if (pct >= 60) return { grade: "B", color: "text-blue-500 bg-blue-50 border-blue-100" };
    if (pct >= 50) return { grade: "C", color: "text-amber-600 bg-amber-50 border-amber-100" };
    if (pct >= 40) return { grade: "D", color: "text-orange-600 bg-orange-50 border-orange-100" };
    return { grade: "F", color: "text-rose-600 bg-rose-50 border-rose-100" };
  };

  return (
    <div className="space-y-8 bg-slate-50 min-h-screen p-4 sm:p-6 text-left">
      {/* Toast Alert */}
      {toast.show && (
        <div className="fixed top-5 right-5 z-55 flex items-center gap-2 px-4 py-3 bg-rose-50 border border-rose-100 text-rose-800 rounded-2xl shadow-xl text-xs font-bold transition-all duration-300">
          <AlertCircle size={16} />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Banner Header */}
      <div className="bg-gradient-to-br from-slate-900 via-violet-950 to-fuchsia-950 rounded-3xl p-6 sm:p-8 border border-violet-900/30 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-fuchsia-500/10 rounded-full blur-3xl -z-10" />
        
        <div className="text-center md:text-left space-y-3 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/20 text-[10px] font-black text-fuchsia-300 border border-violet-500/30 uppercase tracking-widest">
            <Award size={11} className="animate-pulse" />
            My Performance Sheet
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight bg-gradient-to-r from-white via-violet-100 to-fuchsia-200 bg-clip-text text-transparent">
            Marks & Grades Registry
          </h1>
          <p className="text-violet-200/70 text-xs sm:text-sm font-semibold max-w-xl">
            Monitor your overall batch certification, course syllabus progress, and assignment submission evaluations.
          </p>
        </div>

        <button 
          onClick={loadGradesData}
          className="p-3 bg-slate-900/95 hover:bg-slate-800 text-violet-200 hover:text-white rounded-2xl transition border border-violet-850 shadow-lg relative z-10"
          title="Reload Data"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-20">
          <RefreshCw size={28} className="animate-spin text-violet-600 mx-auto mb-2" />
          <p className="text-xs font-bold text-gray-500">Syncing gradebook...</p>
        </div>
      ) : !enrollment ? (
        <div className="text-center py-20 bg-white border border-slate-200 rounded-3xl shadow-sm">
          <Award size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 text-xs font-bold">You are not enrolled in any batch yet.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Summary Overview Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Course & Batch info */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
              <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block mb-2">Class Cohort</span>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-slate-850">{enrollment.course?.name}</h3>
                <span className="inline-block px-2.5 py-0.5 rounded bg-violet-50 text-violet-700 text-[10px] font-black border border-violet-100">
                  {enrollment.batch?.name || enrollment.batch?.batchCode}
                </span>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-3 text-[10px] text-slate-400 font-bold">
                Joined: {new Date(enrollment.enrollmentDate).toLocaleDateString()}
              </div>
            </div>

            {/* Progress Circular Accent */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Course Progress</span>
                <span className="text-2xl font-black text-slate-800">{enrollment.progress}%</span>
                <span className="text-[10px] text-slate-400 font-bold block">Syllabus Completion</span>
              </div>
              <div className="relative w-16 h-16">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-100"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-fuchsia-600"
                    strokeDasharray={`${enrollment.progress}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
              </div>
            </div>

            {/* Certification Grade */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block mb-1">Certification Grade</span>
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-black text-slate-800 bg-gradient-to-r from-violet-600 to-fuchsia-650 bg-clip-text text-transparent">
                    {enrollment.grade || "PENDING"}
                  </span>
                </div>
              </div>
              {enrollment.remarks && (
                <div className="mt-3 text-[11px] font-semibold text-slate-500 italic bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  "{enrollment.remarks}"
                </div>
              )}
            </div>
          </div>

          {/* Grades Breakdown Details Table */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-slate-850">Classroom Submissions Breakdown</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] text-slate-400 font-black uppercase tracking-wider">
                    <th className="pb-3 pl-2">Assignment</th>
                    <th className="pb-3 w-32">Type</th>
                    <th className="pb-3 w-32">Due Date</th>
                    <th className="pb-3 w-36">Submission Status</th>
                    <th className="pb-3 w-28 text-center">Score</th>
                    <th className="pb-3 w-24 text-center">Grade</th>
                    <th className="pb-3">Trainer Comments</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {gradesList.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-12 text-center text-xs text-gray-400 font-semibold">
                        No assignments published for your batch yet.
                      </td>
                    </tr>
                  ) : (
                    gradesList.map((g) => {
                      const gradeObj = calculateGradeFromMarks(g.score, g.maxMarks);
                      const isMCQ = g.isMCQ;

                      return (
                        <tr key={g.id} className="hover:bg-slate-55/30 transition duration-150">
                          <td className="py-4 pl-2">
                            <span className="text-xs font-bold text-slate-800">{g.title}</span>
                          </td>
                          <td className="py-4">
                            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border uppercase ${
                              isMCQ ? "bg-fuchsia-50 border-fuchsia-100 text-fuchsia-700" : "bg-violet-50 border-violet-100 text-violet-700"
                            }`}>
                              {isMCQ ? "MCQ QUIZ" : "PROJECT"}
                            </span>
                          </td>
                          <td className="py-4 text-xs font-semibold text-slate-500">
                            {new Date(g.dueDate).toLocaleDateString()}
                          </td>
                          <td className="py-4">
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded border uppercase ${
                              g.status === "Graded" 
                                ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                                : g.status === "Submitted"
                                ? "bg-violet-50 border-violet-100 text-violet-700"
                                : "bg-slate-50 border-slate-150 text-slate-400"
                            }`}>
                              {g.status}
                            </span>
                          </td>
                          <td className="py-4 text-xs font-black text-slate-700 text-center">
                            {g.score !== null ? `${g.score} / ${g.maxMarks}` : `- / ${g.maxMarks}`}
                          </td>
                          <td className="py-4 text-center">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${gradeObj.color}`}>
                              {gradeObj.grade}
                            </span>
                          </td>
                          <td className="py-4 text-xs font-semibold text-slate-500 italic max-w-xs truncate" title={g.feedback}>
                            {g.feedback || "—"}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
