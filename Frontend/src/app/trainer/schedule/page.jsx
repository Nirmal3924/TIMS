"use client";

import { useState, useEffect } from "react";
import { 
  Calendar as CalendarIcon, Clock, MapPin, Video, Users, Info, 
  Plus, Edit2, AlertTriangle, RefreshCw, X, Check, BookOpen, AlertCircle
} from "lucide-react";
import scheduleService from "@/services/schedule.service";
import batchService from "@/services/batch.service";
import studentService from "@/services/student.service";

export default function TrainerSchedulePage() {
  const [schedules, setSchedules] = useState([]);
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDaySchedules, setSelectedDaySchedules] = useState([]);
  const [selectedDateStr, setSelectedDateStr] = useState("");

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);

  // Forms
  const [formScheduleId, setFormScheduleId] = useState(null);
  const [formTitle, setFormTitle] = useState("");
  const [formTopic, setFormTopic] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formBatchId, setFormBatchId] = useState("");
  const [formStartTime, setFormStartTime] = useState("");
  const [formEndTime, setFormEndTime] = useState("");
  const [formType, setFormType] = useState("Offline");
  const [formLink, setFormLink] = useState("");
  const [formStatus, setFormStatus] = useState("Scheduled");
  const [formReason, setFormReason] = useState("");

  // Active Session details
  const [activeSession, setActiveSession] = useState(null);
  
  // Attendance sheet
  const [attendanceSheet, setAttendanceSheet] = useState([]);
  const [sheetLoading, setSheetLoading] = useState(false);

  // Notes Form
  const [noteContent, setNoteContent] = useState("");
  const [homeworkContent, setHomeworkContent] = useState("");
  const [attachments, setAttachments] = useState("");

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      // Fetch schedules for current month range
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const start = new Date(year, month, 1).toISOString();
      const end = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
      
      const res = await scheduleService.getAll({ startDate: start, endDate: end });
      if (res?.success) {
        setSchedules(res.data || []);
      }
    } catch (err) {
      setError(err.message || "Failed to load timetables");
    } finally {
      setLoading(false);
    }
  };

  const fetchOverviewSummary = async () => {
    try {
      const data = await scheduleService.getTrainerSummary();
      setSummary(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchBatches = async () => {
    try {
      const batchRes = await batchService.getAllBatches(1, 100);
      if (batchRes?.success) {
        setBatches(Array.isArray(batchRes.data) ? batchRes.data : batchRes.data?.batches || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, [currentDate]);

  useEffect(() => {
    fetchOverviewSummary();
    fetchBatches();
    
    // Default select today
    const today = new Date();
    setSelectedDateStr(today.toDateString());
  }, []);

  // Update selected day schedules when schedules list changes
  useEffect(() => {
    if (selectedDateStr) {
      const filtered = schedules.filter(s => {
        const d = new Date(s.startTime);
        return d.toDateString() === selectedDateStr;
      });
      setSelectedDaySchedules(filtered);
    }
  }, [schedules, selectedDateStr]);

  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    if (!formTitle || !formBatchId || !formStartTime || !formEndTime) {
      alert("Missing required fields");
      return;
    }

    const payload = {
      title: formTitle,
      topic: formTopic,
      description: formDesc,
      batchId: formBatchId,
      startTime: new Date(formStartTime).toISOString(),
      endTime: new Date(formEndTime).toISOString(),
      type: formType,
      meetingLink: formLink || undefined
    };

    if (formScheduleId) {
      payload.status = formStatus;
      payload.reason = formReason || "Schedule adjustment";
    }

    try {
      let res;
      if (formScheduleId) {
        res = await scheduleService.update(formScheduleId, payload);
      } else {
        res = await scheduleService.create(payload);
      }

      if (res?.success) {
        alert(formScheduleId ? "Session updated" : "Session scheduled successfully");
        setIsCreateModalOpen(false);
        resetForm();
        fetchSchedules();
        fetchOverviewSummary();
      } else {
        alert(res?.message || "Failed to schedule session");
      }
    } catch (err) {
      alert(err.message || "Overlap conflict detected");
    }
  };

  const resetForm = () => {
    setFormScheduleId(null);
    setFormTitle("");
    setFormTopic("");
    setFormDesc("");
    setFormBatchId("");
    setFormStartTime("");
    setFormEndTime("");
    setFormType("Offline");
    setFormLink("");
    setFormStatus("Scheduled");
    setFormReason("");
  };

  const openEditModal = (session) => {
    setFormScheduleId(session.id);
    setFormTitle(session.title);
    setFormTopic(session.topic || "");
    setFormDesc(session.description || "");
    setFormBatchId(session.batchId);
    setFormStartTime(new Date(session.startTime).toISOString().slice(0, 16));
    setFormEndTime(new Date(session.endTime).toISOString().slice(0, 16));
    setFormType(session.type);
    setFormLink(session.meetingLink || "");
    setFormStatus(session.status);
    setFormReason("");
    setIsCreateModalOpen(true);
    setIsDetailsModalOpen(false);
  };

  const handleCancelSession = async (session) => {
    const reason = prompt("Enter cancellation reason:");
    if (reason === null) return;
    if (!reason.trim()) {
      alert("Cancellation reason required");
      return;
    }

    try {
      const res = await scheduleService.update(session.id, {
        status: "Cancelled",
        reason
      });
      if (res?.success) {
        alert("Session cancelled successfully");
        fetchSchedules();
        fetchOverviewSummary();
        setIsDetailsModalOpen(false);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const openAttendanceModal = async (session) => {
    setActiveSession(session);
    setIsAttendanceModalOpen(true);
    setIsDetailsModalOpen(false);
    setSheetLoading(true);
    try {
      // Fetch students list
      const stdRes = await studentService.getAllStudents(1, 100);
      const list = Array.isArray(stdRes?.data) ? stdRes.data : stdRes?.data?.students || [];
      const matchedStudents = list.filter(s => s.batch === session.batch?.batchCode || s.studentId === session.batchId);

      // Fetch marked attendance list
      const marked = await scheduleService.getAttendanceList(session.id);
      
      const sheet = (matchedStudents.length > 0 ? matchedStudents : list).map(s => {
        const record = marked.find(m => m.studentId === s.id);
        return {
          studentId: s.id,
          fullName: s.fullName,
          studentRoll: s.studentId,
          status: record ? record.status : "Present"
        };
      });

      setAttendanceSheet(sheet);
    } catch (e) {
      alert("Failed to load attendance list: " + e.message);
    } finally {
      setSheetLoading(false);
    }
  };

  const handleSaveAttendance = async (e) => {
    e.preventDefault();
    try {
      const res = await scheduleService.saveBulkAttendance({
        scheduleId: activeSession.id,
        attendance: attendanceSheet.map(item => ({
          studentId: item.studentId,
          status: item.status
        }))
      });

      if (res?.success) {
        alert(res.message);
        setIsAttendanceModalOpen(false);
        fetchSchedules();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleAttendanceStatus = (studentId, status) => {
    setAttendanceSheet(prev => prev.map(item => {
      if (item.studentId === studentId) {
        return { ...item, status };
      }
      return item;
    }));
  };

  const openNotesModal = async (session) => {
    setActiveSession(session);
    setIsNotesModalOpen(true);
    setIsDetailsModalOpen(false);
    setNoteContent("");
    setHomeworkContent("");
    setAttachments("");

    try {
      const note = await scheduleService.getNote(session.id);
      if (note) {
        setNoteContent(note.notes || "");
        setHomeworkContent(note.homework || "");
        setAttachments(note.attachments || "");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveNotes = async (e) => {
    e.preventDefault();
    try {
      const res = await scheduleService.saveNote({
        scheduleId: activeSession.id,
        notes: noteContent,
        homework: homeworkContent,
        attachments
      });

      if (res?.success) {
        alert("Session notes and homework recorded!");
        setIsNotesModalOpen(false);
        fetchSchedules();
        fetchOverviewSummary();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  // Helper date methods
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const daysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay();

    const arr = [];
    // Pad empty slots before first day
    for (let i = 0; i < firstDayIndex; i++) {
      arr.push(null);
    }
    for (let d = 1; d <= totalDays; d++) {
      arr.push(new Date(year, month, d));
    }
    return arr;
  };

  const getDayStatusColor = (day) => {
    if (!day) return "";
    const dayStr = day.toDateString();
    const daySessions = schedules.filter(s => {
      const d = new Date(s.startTime);
      return d.toDateString() === dayStr;
    });

    if (daySessions.length === 0) return "";
    if (daySessions.some(s => s.status === 'Cancelled')) return "border-l-4 border-rose-500 bg-rose-50/20";
    if (daySessions.every(s => s.status === 'Completed')) return "border-l-4 border-emerald-500 bg-emerald-50/20";
    return "border-l-4 border-blue-500 bg-blue-50/20";
  };

  const days = daysInMonth();
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-3">
            <CalendarIcon className="text-pink-500" size={28} /> My Class Timetable
          </h1>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mt-1">
            Plan timetables, conduct online lessons, log notes and student attendance
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => { resetForm(); setIsCreateModalOpen(true); }}
            className="flex items-center gap-2 px-5 py-3 bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold rounded-2xl shadow-lg shadow-pink-100 transition duration-200"
          >
            <Plus size={16} /> Schedule Class
          </button>
        </div>
      </div>

      {/* KPI Stats summary */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 border border-gray-100 rounded-3xl shadow-sm text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase">Total Sessions</p>
            <p className="text-xl font-black text-gray-900 mt-1">{summary.totalSessions}</p>
          </div>
          <div className="bg-white p-4 border border-gray-100 rounded-3xl shadow-sm text-center">
            <p className="text-[10px] text-emerald-600 font-bold uppercase">Completed</p>
            <p className="text-xl font-black text-emerald-850 mt-1">{summary.completedSessions}</p>
          </div>
          <div className="bg-white p-4 border border-gray-100 rounded-3xl shadow-sm text-center">
            <p className="text-[10px] text-rose-600 font-bold uppercase">Cancelled</p>
            <p className="text-xl font-black text-rose-900 mt-1">{summary.cancelledSessions}</p>
          </div>
          <div className="bg-white p-4 border border-gray-100 rounded-3xl shadow-sm text-center">
            <p className="text-[10px] text-pink-600 font-bold uppercase">Avg Attendance</p>
            <p className="text-xl font-black text-pink-900 mt-1">{summary.averageAttendanceRate}%</p>
          </div>
        </div>
      )}

      {/* Calendar Split Layout */}
      <div className="flex flex-col xl:flex-row gap-6">
        
        {/* Left: Monthly Calendar Component */}
        <div className="flex-1 bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-gray-50 mb-6">
            <h3 className="text-base font-black text-gray-900">
              {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex gap-2">
              <button onClick={handlePrevMonth} className="p-2 border border-gray-100 hover:bg-gray-50 rounded-xl text-xs font-bold transition">◀</button>
              <button onClick={handleNextMonth} className="p-2 border border-gray-100 hover:bg-gray-50 rounded-xl text-xs font-bold transition">▶</button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs">
            {weekDays.map(w => (
              <div key={w} className="py-2 text-gray-400 font-bold uppercase">{w}</div>
            ))}

            {days.map((day, idx) => (
              <div key={idx} className="aspect-square p-0.5">
                {day ? (
                  <button
                    onClick={() => setSelectedDateStr(day.toDateString())}
                    className={`w-full h-full rounded-2xl flex flex-col justify-between p-2 text-left relative border hover:border-pink-300 transition duration-150 ${
                      selectedDateStr === day.toDateString()
                        ? "border-pink-400 bg-pink-50/10 shadow-sm"
                        : "border-gray-50 bg-gray-50/30"
                    } ${getDayStatusColor(day)}`}
                  >
                    <span className="font-bold text-gray-800">{day.getDate()}</span>
                  </button>
                ) : (
                  <div className="w-full h-full bg-white opacity-20" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Selected Day Sessions List View */}
        <div className="w-full xl:w-96 bg-white border border-gray-100 rounded-3xl p-6 shadow-sm self-start space-y-4">
          <div>
            <h3 className="text-base font-black text-gray-900">Sessions List</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">{selectedDateStr || "Choose a date"}</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-10"><RefreshCw className="animate-spin text-pink-500" size={24} /></div>
          ) : selectedDaySchedules.length === 0 ? (
            <div className="text-center py-10 text-xs text-gray-400">
              No sessions scheduled for this date.
            </div>
          ) : (
            <div className="space-y-3.5">
              {selectedDaySchedules.map((session) => (
                <div 
                  key={session.id}
                  onClick={() => { setActiveSession(session); setIsDetailsModalOpen(true); }}
                  className="bg-gray-50/50 hover:bg-gray-50 border border-gray-100 rounded-2xl p-4 cursor-pointer transition flex flex-col justify-between space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-black text-gray-900 text-sm line-clamp-1">{session.title}</h4>
                      <p className="text-[10px] text-gray-450 mt-0.5 flex items-center gap-1 font-bold">
                        <Users size={11} /> {session.batch?.batchCode}
                      </p>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                      session.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' :
                      session.status === 'Cancelled' ? 'bg-rose-50 text-rose-700' : 'bg-blue-50 text-blue-700'
                    }`}>
                      {session.status}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-gray-600">
                    <div className="flex items-center gap-1.5">
                      <Clock size={12} className="text-gray-400" />
                      <span>{new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(session.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {session.type === 'Online' ? <Video size={12} className="text-pink-500" /> : <MapPin size={12} className="text-gray-400" />}
                      <span>{session.type === 'Online' ? "Online Classroom" : "Institute Premises"}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 1. SCHEDULE / RESCHEDULE MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveSchedule} className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-gray-100">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-sm font-black text-gray-900">
                {formScheduleId ? "Reschedule Session" : "Schedule Class Session"}
              </h3>
              <button type="button" onClick={() => setIsCreateModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase">Session Name / Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Next.js Architecture Intro"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 rounded-2xl focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Topic Tag</label>
                  <input
                    type="text"
                    placeholder="e.g. Routing"
                    value={formTopic}
                    onChange={(e) => setFormTopic(e.target.value)}
                    className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 rounded-2xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Assign to Batch</label>
                  <select
                    required
                    value={formBatchId}
                    onChange={(e) => setFormBatchId(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl"
                    disabled={!!formScheduleId}
                  >
                    <option value="">Select Batch</option>
                    {batches.map(b => (
                      <option key={b.id} value={b.id}>{b.batchCode || b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Start Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={formStartTime}
                    onChange={(e) => setFormStartTime(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">End Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={formEndTime}
                    onChange={(e) => setFormEndTime(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Session Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl"
                  >
                    <option value="Offline">Offline (Institute)</option>
                    <option value="Online">Online (Classroom)</option>
                  </select>
                </div>

                {formScheduleId && (
                  <div className="space-y-1">
                    <label className="font-bold text-gray-500 uppercase">Session Status</label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value)}
                      className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl"
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                )}
              </div>

              {formType === "Online" && (
                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Meeting Link</label>
                  <input
                    type="url"
                    placeholder="https://meet.google.com/abc-defg-hij"
                    value={formLink}
                    onChange={(e) => setFormLink(e.target.value)}
                    className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 rounded-2xl"
                  />
                </div>
              )}

              {formScheduleId && (
                <div className="space-y-1 bg-amber-50/50 p-3 rounded-2xl border border-amber-100">
                  <label className="font-bold text-amber-800 uppercase flex items-center gap-1">
                    <AlertTriangle size={13} /> Time adjustment reason
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Rescheduled due to public holiday"
                    value={formReason}
                    onChange={(e) => setFormReason(e.target.value)}
                    className="w-full bg-white px-3 py-2 border border-gray-200 rounded-xl mt-1"
                  />
                </div>
              )}
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 border border-gray-200 rounded-xl font-bold text-gray-600">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl font-bold shadow-md shadow-pink-100">Save Session</button>
            </div>
          </form>
        </div>
      )}

      {/* 2. DETAILS MODAL */}
      {isDetailsModalOpen && activeSession && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-gray-100">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-base font-black text-gray-900">{activeSession.title}</h3>
              <button onClick={() => setIsDetailsModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-400 font-bold uppercase">Batch</p>
                  <p className="text-sm font-black text-gray-800 mt-0.5">{activeSession.batch?.batchCode}</p>
                </div>
                <div>
                  <p className="text-gray-400 font-bold uppercase">Topic Tag</p>
                  <p className="text-sm font-black text-gray-800 mt-0.5">{activeSession.topic || "General"}</p>
                </div>
              </div>

              <div>
                <p className="text-gray-400 font-bold uppercase">Timings</p>
                <p className="text-sm font-bold text-gray-850 mt-0.5">
                  {new Date(activeSession.startTime).toLocaleString()} - {new Date(activeSession.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              {activeSession.meetingLink && (
                <div>
                  <p className="text-gray-400 font-bold uppercase">Class Link</p>
                  <a href={activeSession.meetingLink} target="_blank" className="text-pink-500 hover:underline block mt-0.5 break-all">
                    {activeSession.meetingLink}
                  </a>
                </div>
              )}

              {activeSession.description && (
                <div>
                  <p className="text-gray-400 font-bold uppercase">Session Notes / Outline</p>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded-xl border border-gray-100/50 mt-1 leading-relaxed">{activeSession.description}</p>
                </div>
              )}

              {/* Action Sheet buttons */}
              <div className="pt-4 border-t border-gray-50 grid grid-cols-2 gap-2">
                <button
                  onClick={() => openAttendanceModal(activeSession)}
                  className="py-2.5 bg-gray-50 hover:bg-pink-50 hover:text-pink-600 text-gray-750 font-bold rounded-xl border border-gray-100 transition flex items-center justify-center gap-1"
                >
                  <Users size={14} /> Attendance
                </button>
                <button
                  onClick={() => openNotesModal(activeSession)}
                  className="py-2.5 bg-gray-50 hover:bg-pink-50 hover:text-pink-600 text-gray-750 font-bold rounded-xl border border-gray-100 transition flex items-center justify-center gap-1"
                >
                  <BookOpen size={14} /> Lesson Notes
                </button>
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
              <button 
                onClick={() => handleCancelSession(activeSession)}
                disabled={activeSession.status === 'Cancelled'}
                className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl font-bold transition disabled:opacity-50"
              >
                Cancel Session
              </button>
              <button 
                onClick={() => openEditModal(activeSession)}
                className="px-5 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl font-bold shadow-md shadow-pink-100 transition"
              >
                Reschedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. ATTENDANCE SHEET ENTRY */}
      {isAttendanceModalOpen && activeSession && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveAttendance} className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-gray-100 max-h-[85vh] flex flex-col">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="text-base font-black text-gray-900">Mark Batch Attendance</h3>
                <p className="text-[10px] text-gray-500 font-bold uppercase mt-0.5">{activeSession.title} (Batch: {activeSession.batch?.batchCode})</p>
              </div>
              <button type="button" onClick={() => setIsAttendanceModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {sheetLoading ? (
                <div className="flex justify-center py-10"><RefreshCw className="animate-spin text-pink-500" size={24} /></div>
              ) : attendanceSheet.length === 0 ? (
                <p className="text-center text-xs text-gray-400 py-10">No students found for this batch.</p>
              ) : (
                <div className="space-y-2">
                  {attendanceSheet.map((item) => (
                    <div key={item.studentId} className="flex items-center justify-between p-3 border border-gray-100 rounded-2xl bg-gray-50/30">
                      <div>
                        <p className="text-xs font-bold text-gray-800">{item.fullName}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{item.studentRoll}</p>
                      </div>

                      <div className="flex items-center gap-1 text-[10px] font-bold">
                        <button
                          type="button"
                          onClick={() => toggleAttendanceStatus(item.studentId, "Present")}
                          className={`px-3 py-1.5 rounded-xl border transition ${
                            item.status === 'Present' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleAttendanceStatus(item.studentId, "Absent")}
                          className={`px-3 py-1.5 rounded-xl border transition ${
                            item.status === 'Absent' ? 'bg-rose-500 text-white border-rose-500' : 'bg-white text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          Absent
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleAttendanceStatus(item.studentId, "Late")}
                          className={`px-3 py-1.5 rounded-xl border transition ${
                            item.status === 'Late' ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          Late
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button type="button" onClick={() => setIsAttendanceModalOpen(false)} className="px-4 py-2 border border-gray-200 rounded-xl font-bold text-gray-600">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl font-bold shadow-md shadow-pink-100">Save Attendance</button>
            </div>
          </form>
        </div>
      )}

      {/* 4. LESSON NOTES & HOMEWORK MODAL */}
      {isNotesModalOpen && activeSession && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveNotes} className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-gray-100 max-h-[85vh] flex flex-col">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="text-base font-black text-gray-900">Add Lesson Notes & Homework</h3>
                <p className="text-[10px] text-gray-500 font-bold uppercase mt-0.5">{activeSession.title} (Batch: {activeSession.batch?.batchCode})</p>
              </div>
              <button type="button" onClick={() => setIsNotesModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase">Lesson Class Notes</label>
                <textarea
                  placeholder="Summarize key topics taught, examples solved, reference links..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className="w-full bg-gray-50 p-3.5 border border-gray-200 rounded-2xl focus:bg-white min-h-[100px]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase">Homework Assignments</label>
                <textarea
                  placeholder="Task instructions, deadlines, practice questions..."
                  value={homeworkContent}
                  onChange={(e) => setHomeworkContent(e.target.value)}
                  className="w-full bg-gray-50 p-3.5 border border-gray-200 rounded-2xl focus:bg-white min-h-[100px]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase">Resource Attachment URL (PDF / Folder Link)</label>
                <input
                  type="text"
                  placeholder="e.g. Drive PDF link, GitHub Repo URL"
                  value={attachments}
                  onChange={(e) => setAttachments(e.target.value)}
                  className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 rounded-2xl focus:bg-white"
                />
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button type="button" onClick={() => setIsNotesModalOpen(false)} className="px-4 py-2 border border-gray-200 rounded-xl font-bold text-gray-600">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl font-bold shadow-md shadow-pink-100">Save & Complete Class</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
