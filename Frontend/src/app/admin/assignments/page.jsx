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
  FileText
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import assignmentsService from "@/services/assignments.service";
import api from "@/services/api";

export default function AdminAssignmentsPage() {
  const { user } = useAuthStore();

  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [batches, setBatches] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [batchFilter, setBatchFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);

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
      const fetchSubmissions = async () => {
        try {
          const subs = await assignmentsService.getSubmissions(selectedAssignment.id);
          setSubmissions(subs || []);
        } catch (err) {
          console.error(err);
          setSubmissions([]);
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
            MCQ Assessments Administration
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
            <div className="border-b border-gray-100 pb-4">
              <h3 className="text-sm font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                <ClipboardList size={16} className="text-indigo-650" />
                <span>Student Scores</span>
              </h3>
              <p className="text-[11px] text-gray-400 font-bold mt-1">
                {selectedAssignment 
                  ? `Reviewing quiz scores: "${selectedAssignment.title}"` 
                  : "Select an MCQ Quiz to see student scores."}
              </p>
            </div>

            {selectedAssignment ? (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {submissions.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <Clock size={32} className="mx-auto mb-2 text-gray-300" />
                    <span className="text-xs font-bold">No students attempted yet</span>
                  </div>
                ) : (
                  submissions.map((sub) => (
                    <div key={sub.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs font-black text-slate-800 leading-tight">{sub.student?.fullName}</h4>
                          <span className="text-[10px] text-slate-400 font-bold">{sub.student?.email}</span>
                        </div>
                        <span className="text-[10px] font-black px-2 py-1 bg-emerald-100 text-emerald-800 rounded-md">
                          Score: {sub.marks} / {selectedAssignment.maxMarks}
                        </span>
                      </div>
                      <p className="text-[10px] font-bold text-gray-400">
                        Completed At: {formatDate(sub.submittedAt)}
                      </p>
                    </div>
                  ))
                )}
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
    </div>
  );
}
