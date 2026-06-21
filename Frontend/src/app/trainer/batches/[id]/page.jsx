"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Users,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Download,
  X,
  FileText,
  Plus,
  Trash2,
  Calendar,
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  TrendingUp,
  Settings,
  HelpCircle,
  BookOpen,
} from "lucide-react";
import trainerService from "@/services/trainer.service";
import api from "@/services/api";

export default function TrainerBatchDetailPage() {
  const params = useParams();
  const router = useRouter();
  const batchId = params.id;

  // ============================================
  // STATE MANAGEMENT
  // ============================================
  const [batch, setBatch] = useState(null);
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [isNotesLoading, setIsNotesLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Predefined batch note templates
  const NOTE_TEMPLATES = [
    "Syllabus slow progress.",
    "Batch performance low.",
    "Extra revision needed.",
    "Practical lab session conducted.",
  ];

  // ============================================
  // LIFECYCLE HOOKS
  // ============================================
  useEffect(() => {
    if (batchId) {
      fetchBatchDetails();
      fetchBatchNotes();
    }
  }, [batchId]);

  // ============================================
  // API CALLS
  // ============================================
  const fetchBatchDetails = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await trainerService.getTrainerBatchDetails("me", batchId);
      if (response && response.success) {
        setBatch(response.data);
      }
    } catch (err) {
      setError("Failed to load batch details");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchBatchNotes = async () => {
    setIsNotesLoading(true);
    try {
      const response = await trainerService.getBatchNotes("me", batchId);
      if (response && response.success) {
        setNotes(response.data);
      }
    } catch (err) {
      console.error("Failed to load batch notes", err);
    } finally {
      setIsNotesLoading(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    try {
      const response = await trainerService.addBatchNote("me", batchId, newNote);
      if (response && response.success) {
        setNewNote("");
        setSuccess("Batch note added successfully!");
        fetchBatchNotes();
      }
    } catch (err) {
      setError("Failed to add batch note");
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm("Delete this batch note?")) return;
    try {
      const response = await trainerService.deleteBatchNote("me", batchId, noteId);
      if (response && response.success) {
        setSuccess("Batch note deleted successfully!");
        fetchBatchNotes();
      }
    } catch (err) {
      setError("Failed to delete note");
    }
  };

  // Export Roster / Attendance Report
  const handleExportReport = async (format) => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const url = `${api.defaults.baseURL || "http://localhost:5000/api/v1"}/attendance/export/${format.toLowerCase()}?batchId=${batchId}`;
      
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `${batch.batchCode}_attendance_report.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
      setSuccess(`Exported report as ${format}!`);
    } catch (err) {
      setError("Export failed");
      console.error(err);
    }
  };

  // ============================================
  // HELPERS
  // ============================================
  const getAttendanceBadgeColor = (percentage) => {
    if (percentage < 75) return "bg-red-100 text-red-800 border-red-200 font-bold";
    if (percentage <= 85) return "bg-amber-100 text-amber-800 border-amber-200";
    return "bg-green-100 text-green-800 border-green-200";
  };

  const getStatusBadgeColor = (status) => {
    return status === "Active"
      ? "bg-green-100 text-green-800 border-green-200"
      : "bg-gray-100 text-gray-800 border-gray-200";
  };

  // ============================================
  // RENDERING
  // ============================================
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!batch) {
    return (
      <div className="text-center py-20 bg-white border border-gray-200 rounded-lg shadow-sm">
        <Users className="mx-auto mb-4 text-gray-300" size={48} />
        <p className="text-lg text-gray-500 font-medium">Batch not found or unauthorized.</p>
        <button onClick={() => router.push("/trainer/batches")} className="mt-4 btn-primary inline-flex items-center gap-2">
          <ArrowLeft size={16} /> Back to Batches
        </button>
      </div>
    );
  }

  // Filter students roster
  const filteredStudents = batch.students.filter((student) => {
    const matchesSearch =
      student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Low" && student.attendancePercentage < 75) ||
      (statusFilter === "Good" && student.attendancePercentage >= 75);

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 text-gray-800">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <button
            onClick={() => router.push("/trainer/batches")}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-blue-600 transition-colors font-medium mb-2"
          >
            <ArrowLeft size={14} /> Back to Batches
          </button>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <BookOpen className="text-blue-600" />
            {batch.name}
          </h1>
          <p className="text-gray-500 mt-1">
            Batch Code: <span className="font-mono font-semibold">{batch.batchCode}</span> &bull; Course: {batch.course.name}
          </p>
        </div>

        {/* Quick attendance shortcut action */}
        <button
          onClick={() => router.push("/trainer/attendance")}
          className="btn-primary flex items-center justify-center gap-2"
        >
          <Calendar size={18} />
          Go to Attendance marking
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-red-600 hover:text-red-800">
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle size={20} className="text-green-600" />
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess(null)} className="text-green-600 hover:text-green-800">
            <X size={18} />
          </button>
        </div>
      )}

      {/* Analytics Summary Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card bg-white p-5 rounded-lg border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-850 rounded-lg flex items-center justify-center font-bold">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase">Total Students</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{batch.currentStudents} / {batch.maxStudents}</p>
          </div>
        </div>

        <div className="card bg-white p-5 rounded-lg border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 text-green-855 rounded-lg flex items-center justify-center font-bold">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase">Avg Attendance</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{batch.stats.averageAttendance}%</p>
          </div>
        </div>

        <div className="card bg-white p-5 rounded-lg border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-red-100 text-red-850 rounded-lg flex items-center justify-center font-bold">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase">Students At Risk</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{batch.stats.lowAttendanceCount}</p>
          </div>
        </div>

        <div className="card bg-white p-5 rounded-lg border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-850 rounded-lg flex items-center justify-center font-bold">
            <Calendar size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase">Status</p>
            <p className="text-lg font-bold text-gray-900 mt-1 uppercase tracking-wide">{batch.status}</p>
          </div>
        </div>
      </div>

      {/* Main Roster & Control Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Roster Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-1.5">
                <Users size={18} className="text-blue-600" /> Students List
              </h2>

              <div className="flex gap-2">
                <button
                  onClick={() => handleExportReport("CSV")}
                  className="btn-secondary flex items-center justify-center gap-1.5 text-xs py-1.5 px-3 font-semibold"
                >
                  <Download size={13} /> Export CSV
                </button>
                <button
                  onClick={() => handleExportReport("PDF")}
                  className="btn-secondary flex items-center justify-center gap-1.5 text-xs py-1.5 px-3 font-semibold"
                >
                  <FileText size={13} /> Export PDF
                </button>
              </div>
            </div>

            {/* Filter controls */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search students by name or roll number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-300 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="All">All Attendance levels</option>
                <option value="Low">At Risk (&lt; 75%)</option>
                <option value="Good">Good (&gt;= 75%)</option>
              </select>
            </div>

            {/* Roster table */}
            <div className="overflow-x-auto border border-gray-150 rounded-lg">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Student Info</th>
                    <th className="py-3 px-4">Roll No</th>
                    <th className="py-3 px-4 text-center">Attendance %</th>
                    <th className="py-3 px-4 text-center">Roster Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-sm">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-gray-505">
                        No students match current search filters.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student) => (
                      <tr
                        key={student.id}
                        className={`hover:bg-slate-50 transition-colors ${
                          student.attendancePercentage < 75 ? "bg-red-50/20" : ""
                        }`}
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            {student.photo ? (
                              <img
                                src={student.photo}
                                alt={student.fullName}
                                className="w-8 h-8 rounded-full object-cover border border-gray-155"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-blue-55 text-blue-800 flex items-center justify-center font-bold text-xs">
                                {student.fullName.charAt(0)}
                              </div>
                            )}
                            <div>
                              <p className="font-semibold text-gray-900">{student.fullName}</p>
                              <p className="text-[11px] text-gray-400">{student.email}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 text-xs font-mono text-gray-605">
                          {student.studentId}
                        </td>

                        <td className="py-3 px-4 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs border font-semibold ${getAttendanceBadgeColor(student.attendancePercentage)}`}>
                            {student.attendancePercentage}%
                          </span>
                        </td>

                        <td className="py-3 px-4 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded text-xs border uppercase tracking-wide font-medium ${getStatusBadgeColor(student.status)}`}>
                            {student.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Schedule & Batch Notes Sidebar */}
        <div className="space-y-6">
          {/* Schedule card */}
          <div className="card bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-1.5">
              <Calendar size={18} className="text-blue-600" /> Batch Schedule
            </h2>

            <div className="text-sm space-y-3 text-gray-700">
              <div className="flex justify-between border-b border-gray-100 pb-2">
                <span className="font-medium text-gray-400">Class Timings</span>
                <span className="font-semibold">{batch.schedule.timing}</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-2">
                <span className="font-medium text-gray-400">Class Days</span>
                <span className="font-semibold">{batch.schedule.daysOfWeek}</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-2">
                <span className="font-medium text-gray-400">Start Date</span>
                <span className="font-semibold">{new Date(batch.startDate).toLocaleDateString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-2">
                <span className="font-medium text-gray-400">End Date</span>
                <span className="font-semibold">{new Date(batch.endDate).toLocaleDateString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-400">Room Number</span>
                <span className="font-semibold font-mono">{batch.schedule.roomNumber}</span>
              </div>
            </div>
          </div>

          {/* Batch Remarks & Notes */}
          <div className="card bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-1.5">
              <FileText size={18} className="text-blue-600" /> Batch Remarks
            </h2>

            {/* Notes List */}
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {isNotesLoading ? (
                <div className="flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                </div>
              ) : notes.length === 0 ? (
                <p className="text-xs text-slate-450 italic">No notes added to this batch yet.</p>
              ) : (
                notes.map((note) => (
                  <div key={note.id} className="bg-slate-50 border border-gray-150 p-2.5 rounded-lg text-xs space-y-1.5">
                    <div className="flex justify-between items-center text-slate-450">
                      <span className="font-semibold text-slate-650">{note.trainer?.fullName || "Trainer"}</span>
                      <div className="flex items-center gap-2">
                        <span>{new Date(note.createdAt).toLocaleDateString('en-IN')}</span>
                        <button
                          onClick={() => handleDeleteNote(note.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p className="text-gray-750 leading-relaxed font-medium">"{note.note}"</p>
                  </div>
                ))
              )}
            </div>

            {/* Note Creation Form */}
            <form onSubmit={handleAddNote} className="space-y-2.5 pt-2 border-t border-gray-150">
              <textarea
                placeholder="Add a batch remark (e.g. syllabus delay, extra revision needed)..."
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 h-16 bg-slate-50"
              />
              <div className="flex flex-wrap gap-1">
                {NOTE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => setNewNote(tpl)}
                    className="px-2 py-1 bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded text-[10px] text-gray-600 font-medium transition-colors"
                  >
                    {tpl.split(" ")[0]} {tpl.split(" ")[1] || ""}...
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={!newNote.trim()}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-lg text-xs flex items-center justify-center gap-1 shadow-sm transition-colors"
              >
                <Plus size={14} /> Add Batch Note
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
