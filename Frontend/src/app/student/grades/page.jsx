"use client";

import { useState, useEffect } from "react";
import { 
  Award, RefreshCw, AlertCircle, Calendar, BookOpen, User, Checklist
} from "lucide-react";
import marksService from "@/services/marks.service";

export default function StudentGradesPage() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchResults = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await marksService.getStudentResults();
      setResults(data);
    } catch (err) {
      setError(err?.message || "Failed to load grade report card");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  const getGradeColor = (grade) => {
    switch (grade) {
      case "A+":
      case "A":
        return "text-emerald-700 bg-emerald-50 border-emerald-200";
      case "B":
      case "C":
        return "text-blue-700 bg-blue-50 border-blue-200";
      case "D":
        return "text-amber-700 bg-amber-50 border-amber-200";
      default:
        return "text-rose-700 bg-rose-50 border-rose-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-3">
          <Award className="text-pink-500" size={28} /> Marks & Grade Sheet
        </h1>
        <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mt-1">
          Review your grades, score sheets, and feedback details
        </p>
      </div>

      {/* Main List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-gray-100">
          <RefreshCw className="animate-spin text-pink-500 mb-4" size={32} />
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Loading grade sheet...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-white rounded-3xl border border-gray-100">
          <AlertCircle className="text-rose-500 mx-auto mb-3" size={36} />
          <h3 className="text-sm font-bold text-gray-800">Error Loading Results</h3>
          <p className="text-xs text-gray-500 mt-1">{error}</p>
        </div>
      ) : results.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-gray-100">
          <Award className="text-gray-300 mx-auto mb-3" size={40} />
          <h3 className="text-sm font-bold text-gray-800">No Grades Released</h3>
          <p className="text-xs text-gray-500 mt-1">Results have not been published by your batch instructor yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {results.map((r) => (
            <div 
              key={r.id}
              className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition duration-200 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-pink-600 bg-pink-50 px-2 py-0.5 rounded-md">
                    {r.assessment?.type || "Exam"}
                  </span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getGradeColor(r.grade)}`}>
                    Grade: {r.grade}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-black text-gray-900">{r.assessment?.title}</h3>
                  <p className="text-xs text-gray-500 mt-1">Course: {r.assessment?.course?.name || "General Course"}</p>
                </div>

                <div className="pt-3 border-t border-gray-50 grid grid-cols-2 gap-4 text-xs text-gray-600">
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 uppercase">Obtained Marks</p>
                    <p className="font-bold text-gray-900 text-sm">{r.obtainedMarks} / {r.assessment?.totalMarks}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 uppercase">Percentage</p>
                    <p className="font-bold text-gray-900 text-sm">{r.percentage}%</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 uppercase">Result Status</p>
                    <p className={`font-black text-sm ${r.result === 'Pass' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {r.result}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 uppercase">Exam Date</p>
                    <p className="font-bold text-gray-800 text-sm">
                      {r.assessment?.examDate ? new Date(r.assessment.examDate).toLocaleDateString() : "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {r.remarks && (
                <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100 text-xs text-gray-600">
                  <p className="font-bold text-gray-500 mb-0.5">Instructor Notes</p>
                  <p className="italic">"{r.remarks}"</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
