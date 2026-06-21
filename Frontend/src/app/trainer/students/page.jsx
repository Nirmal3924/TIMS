"use client";

import { useEffect, useState } from "react";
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
} from "lucide-react";
import trainerService from "@/services/trainer.service";
import authService from "@/services/auth.service";
import api from "@/services/api";

export default function MyStudentsPage() {
  // ============================================
  // STATE MANAGEMENT
  // ============================================

  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [profile, setProfile] = useState(null);
  const [newNote, setNewNote] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [attendanceRange, setAttendanceRange] = useState("All");
  const [isLoading, setIsLoading] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Predefined note templates
  const NOTE_TEMPLATES = [
    "Needs improvement in regular attendance.",
    "Frequent late arrival to classes.",
    "Medical issue reported by student.",
    "Outstanding performance and participation.",
  ];

  // ============================================
  // LIFECYCLE HOOKS
  // ============================================

  useEffect(() => {
    fetchStudents();
  }, [searchQuery, statusFilter, attendanceRange]);

  useEffect(() => {
    if (selectedStudent) {
      fetchStudentProfile(selectedStudent.id);
    }
  }, [selectedStudent]);

  // ============================================
  // API CALLS
  // ============================================

  // Fetch student roster
  const fetchStudents = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const filters = {};
      if (searchQuery) filters.search = searchQuery;
      if (statusFilter && statusFilter !== "All") filters.status = statusFilter;
      if (attendanceRange && attendanceRange !== "All") filters.attendanceRange = attendanceRange;

      const response = await trainerService.getTrainerStudents("me", filters);
      if (response && response.success) {
        setStudents(response.data);
      }
    } catch (err) {
      setError("Failed to load students list");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch full details and history for selected student
  const fetchStudentProfile = async (studentId) => {
    setIsProfileLoading(true);
    try {
      const response = await trainerService.getStudentProfile("me", studentId);
      if (response && response.success) {
        setProfile(response.data);
      }
    } catch (err) {
      setError("Failed to load student profile");
      console.error(err);
    } finally {
      setIsProfileLoading(false);
    }
  };

  // Add notes
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim() || !selectedStudent) return;
    try {
      const response = await trainerService.addStudentNote("me", selectedStudent.id, newNote);
      if (response && response.success) {
        setNewNote("");
        setSuccess("Note added successfully!");
        fetchStudentProfile(selectedStudent.id);
      }
    } catch (err) {
      setError("Failed to add note");
    }
  };

  // Delete note
  const handleDeleteNote = async (noteId) => {
    if (!window.confirm("Delete this note?")) return;
    try {
      const response = await trainerService.deleteStudentNote("me", selectedStudent.id, noteId);
      if (response && response.success) {
        setSuccess("Note deleted successfully!");
        fetchStudentProfile(selectedStudent.id);
      }
    } catch (err) {
      setError("Failed to delete note");
    }
  };

  // Export Individual Report
  const handleExportIndividual = async (format) => {
    if (!selectedStudent) return;
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const url = `${api.defaults.baseURL || "http://localhost:5000/api/v1"}/trainers/me/students/${selectedStudent.id}/export/${format.toLowerCase()}`;
      
      // Perform simple direct download with auth token mapped
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `${selectedStudent.fullName}_attendance_report.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
      setSuccess(`Exported student report as ${format}!`);
    } catch (err) {
      setError("Export failed");
      console.error(err);
    }
  };

  // ============================================
  // HELPERS
  // ============================================

  const getStatusBadgeColor = (status) => {
    return status === "Active"
      ? "bg-green-100 text-green-800 border-green-200"
      : "bg-gray-100 text-gray-800 border-gray-200";
  };

  const getAttendanceBadgeColor = (percentage) => {
    if (percentage < 75) return "bg-red-100 text-red-800 border-red-200 font-bold";
    if (percentage <= 85) return "bg-amber-100 text-amber-800 border-amber-200";
    return "bg-green-100 text-green-800 border-green-200";
  };

  const getTimelineIcon = (status) => {
    if (status === "PRESENT") return <CheckCircle size={16} className="text-green-600" />;
    if (status === "ABSENT") return <XCircle size={16} className="text-red-600" />;
    return <Clock size={16} className="text-amber-500" />;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 text-gray-800">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="text-blue-600" />
            My Students
          </h1>
          <p className="text-gray-500 mt-1">Manage assigned student roster, attendance performance, and remarks</p>
        </div>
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

      {/* Search & Filters */}
      <div className="card bg-white p-5 rounded-lg border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search bar */}
          <div className="relative w-full md:max-w-md">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by student name or roll number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-gray-300 rounded-lg pl-10 pr-8 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-500 uppercase">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* Attendance Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-500 uppercase">Attendance:</span>
              <select
                value={attendanceRange}
                onChange={(e) => setAttendanceRange(e.target.value)}
                className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="All">All Attendance Ranges</option>
                <option value="low">At Risk (&lt; 75%)</option>
                <option value="medium">Average (75% - 85%)</option>
                <option value="high">Excellent (&gt; 85%)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Roster & Details layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student list table */}
        <div className="card bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden lg:col-span-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              <Users className="mx-auto mb-4 text-gray-300" size={48} />
              <p className="text-lg">No students found matching current filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    <th className="py-4 px-6">Student Info</th>
                    <th className="py-4 px-6">Roll No</th>
                    <th className="py-4 px-6">Batch</th>
                    <th className="py-4 px-6 text-center">Attendance %</th>
                    <th className="py-4 px-6 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150">
                  {students.map((record) => {
                    const isLow = record.attendancePercentage < 75;
                    const isSelected = selectedStudent?.id === record.id;

                    return (
                      <tr
                        key={record.id}
                        onClick={() => setSelectedStudent(record)}
                        className={`hover:bg-slate-50 transition-colors cursor-pointer ${
                          isSelected ? "bg-blue-50/50 hover:bg-blue-50" : ""
                        } ${isLow ? "bg-red-50/30 border-l-4 border-l-red-500" : ""}`}
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            {record.photo ? (
                              <img
                                src={record.photo}
                                alt={record.fullName}
                                className="w-9 h-9 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-700">
                                {record.fullName.charAt(0)}
                              </div>
                            )}
                            <div>
                              <p className="font-semibold text-gray-900">{record.fullName}</p>
                              <p className="text-xs text-gray-500">{record.email}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-6 text-sm font-mono text-gray-700">
                          {record.studentId}
                        </td>

                        <td className="py-4 px-6 text-sm text-gray-700">
                          {record.batch.batchCode}
                        </td>

                        <td className="py-4 px-6 text-center">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border ${getAttendanceBadgeColor(record.attendancePercentage)}`}>
                            {record.attendancePercentage}%
                          </span>
                        </td>

                        <td className="py-4 px-6 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded text-xs border uppercase tracking-wide font-medium ${getStatusBadgeColor(record.status)}`}>
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Profile Side Sheet Pane */}
        <div className="lg:col-span-1">
          {selectedStudent ? (
            <div className="card bg-white border border-gray-200 rounded-lg shadow-sm p-6 space-y-6">
              {/* Profile Header */}
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  {selectedStudent.photo ? (
                    <img
                      src={selectedStudent.photo}
                      alt={selectedStudent.fullName}
                      className="w-16 h-16 rounded-full object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center text-xl font-bold">
                      {selectedStudent.fullName.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{selectedStudent.fullName}</h2>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">{selectedStudent.studentId}</p>
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border uppercase tracking-wide mt-1.5 ${getStatusBadgeColor(selectedStudent.status)}`}>
                      {selectedStudent.status}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={20} />
                </button>
              </div>

              {isProfileLoading ? (
                <div className="flex items-center justify-center py-10">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                profile && (
                  <div className="space-y-6">
                    {/* Contact Info */}
                    <div className="space-y-2 border-t border-gray-150 pt-4">
                      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Contact & batch details</h3>
                      <div className="text-sm space-y-1.5 text-gray-700">
                        <p><span className="font-medium text-gray-500">Email:</span> {profile.email}</p>
                        <p><span className="font-medium text-gray-500">Phone:</span> {profile.phone}</p>
                        <p><span className="font-medium text-gray-500">College:</span> {profile.college}</p>
                        {profile.batch && (
                          <>
                            <p><span className="font-medium text-gray-500">Batch Code:</span> {profile.batch.batchCode}</p>
                            <p><span className="font-medium text-gray-500">Course Name:</span> {profile.batch.courseName}</p>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Export Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleExportIndividual("CSV")}
                        className="flex-1 btn-secondary flex items-center justify-center gap-1.5 text-xs py-2"
                      >
                        <Download size={14} /> CSV Report
                      </button>
                      <button
                        onClick={() => handleExportIndividual("PDF")}
                        className="flex-1 btn-secondary flex items-center justify-center gap-1.5 text-xs py-2"
                      >
                        <FileText size={14} /> PDF Report
                      </button>
                    </div>

                    {/* Attendance Performance stats summary */}
                    <div className="bg-slate-50 border border-gray-200 rounded-lg p-4 space-y-3">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Attendance Breakdown</h4>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-white p-2 rounded border border-gray-200">
                          <p className="text-xs text-gray-400">Present</p>
                          <p className="text-lg font-bold text-green-700">{profile.attendanceStats.present}</p>
                        </div>
                        <div className="bg-white p-2 rounded border border-gray-200">
                          <p className="text-xs text-gray-400">Absent</p>
                          <p className="text-lg font-bold text-red-700">{profile.attendanceStats.absent}</p>
                        </div>
                        <div className="bg-white p-2 rounded border border-gray-200">
                          <p className="text-xs text-gray-400">Late</p>
                          <p className="text-lg font-bold text-amber-700">{profile.attendanceStats.late}</p>
                        </div>
                      </div>
                      {profile.attendanceStats.percentage < 75 && (
                        <div className="flex items-center gap-2 text-xs bg-red-100 text-red-800 p-2 rounded border border-red-200">
                          <AlertTriangle size={14} />
                          <span>Student is at risk (&lt; 75% attendance)</span>
                        </div>
                      )}
                    </div>

                    {/* Timeline */}
                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Attendance timeline</h3>
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {profile.timeline.length === 0 ? (
                          <p className="text-xs text-gray-400">No attendance records found.</p>
                        ) : (
                          profile.timeline.map((item) => (
                            <div key={item.id} className="flex items-center justify-between border-b border-gray-100 pb-1.5 text-xs text-gray-700">
                              <span className="font-medium">{new Date(item.date).toLocaleDateString('en-IN')}</span>
                              <div className="flex items-center gap-1.5 uppercase font-semibold text-[10px]">
                                {getTimelineIcon(item.status)}
                                <span>{item.status}</span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Notes/Remarks */}
                    <div className="space-y-3 border-t border-gray-150 pt-4">
                      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Trainer notes & Remarks</h3>
                      
                      {/* Notes list */}
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                        {profile.notes.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">No notes added yet.</p>
                        ) : (
                          profile.notes.map((note) => (
                            <div key={note.id} className="bg-slate-50 border border-gray-150 p-2.5 rounded-lg text-xs space-y-1.5">
                              <div className="flex justify-between items-center text-slate-400">
                                <span className="font-semibold text-slate-600">{note.trainer?.fullName || "Trainer"}</span>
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
                              <p className="text-gray-700 leading-relaxed">"{note.note}"</p>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Add note Form */}
                      <form onSubmit={handleAddNote} className="space-y-2.5">
                        <textarea
                          placeholder="Add a remark (e.g. Needs improvement, Medical issue)..."
                          value={newNote}
                          onChange={(e) => setNewNote(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 h-16 bg-slate-50"
                        />
                        {/* Note templates */}
                        <div className="flex flex-wrap gap-1.5">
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
                          <Plus size={14} /> Add Note
                        </button>
                      </form>
                    </div>
                  </div>
                )
              )}
            </div>
          ) : (
            <div className="card bg-white border border-gray-200 rounded-lg shadow-sm p-6 text-center py-20 text-gray-400">
              <Users className="mx-auto mb-3 text-gray-300" size={36} />
              <p className="text-sm font-medium">Select a student from the list to view their detailed performance profile.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
