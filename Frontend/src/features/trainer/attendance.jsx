"use client";

import { useEffect, useState, useRef } from "react";
import {
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  Download,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  Save,
  TrendingUp,
  Play,
  Check
} from "lucide-react";
import { io } from "socket.io-client";
import attendanceService from "@/services/attendance.service";
import sessionService from "@/services/session.service";
import AnalyticsCard from "@/shared/components/dashboard/AnalyticsCard";
import useAuthStore from "@/store/authStore";
import useBatchStore from "@/store/batchStore";
import batchService from "@/services/batch.service";

export default function TrainerAttendancePage() {
  const { user } = useAuthStore();
  const { fetchBatchesByTrainer } = useBatchStore();

  // ============================================
  // STATE MANAGEMENT
  // ============================================
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({}); // Shape: { [studentId]: { [dateStr]: record } }
  const [currentSession, setCurrentSession] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isStartingSession, setIsStartingSession] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    percentage: 0,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState(null);

  // ============================================
  // LIFECYCLE HOOKS
  // ============================================

  // Fetch batches when user is available
  useEffect(() => {
    if (user) {
      fetchBatches();
    }
  }, [user]);

  // Fetch attendance/session and students when date or batch changes
  useEffect(() => {
    if (selectedBatch) {
      loadTodaySessionOrAttendance();
      fetchStudents();
    }
  }, [selectedDate, selectedBatch]);

  // Real-time WebSocket connection
  useEffect(() => {
    if (!selectedBatch) return;

    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
    const socketHost = apiBaseUrl.replace("/api/v1", "");
    const socket = io(socketHost);

    socket.emit('join_batch', selectedBatch.id);
    
    socket.on('attendance_updated', (data) => {
      if (data.sessionId === currentSession?.id || data.type === 'SESSION_STARTED') {
        const records = data.records || [];
        const attendanceMap = { ...attendance };
        
        records.forEach((record) => {
          const sId = record.studentId;
          const dStr = formatDateForAPI(new Date(record.date));
          if (!attendanceMap[sId]) {
            attendanceMap[sId] = {};
          }
          attendanceMap[sId][dStr] = record;
        });

        setAttendance(attendanceMap);
        calculateStats(records);
      }
    });

    socket.on('student_attendance_changed', (data) => {
      const record = data.record;
      if (record && (record.sessionId === currentSession?.id || data.sessionId === currentSession?.id)) {
        setAttendance((prev) => {
          const studentMap = prev[record.studentId] ? { ...prev[record.studentId] } : {};
          const dStr = formatDateForAPI(new Date(record.date));
          studentMap[dStr] = record;
          
          const updated = {
            ...prev,
            [record.studentId]: studentMap,
          };
          
          // Re-calculate statistics dynamically
          const allRecords = [];
          Object.values(updated).forEach(dateMap => {
            Object.values(dateMap).forEach(rec => {
              allRecords.push(rec);
            });
          });
          calculateStats(allRecords);
          
          return updated;
        });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [selectedBatch, currentSession?.id]);

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  // Format date for API: YYYY-MM-DD
  const formatDateForAPI = (date) => {
    if (!date) return "";
    return typeof date === "string" ? date.split("T")[0] : date.toISOString().split("T")[0];
  };

  // Check if selected date is today
  const isDateToday = (date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  // Format date for column headers: "Mon 06 Jul"
  const formatDateForHeader = (date) => {
    return date.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
    });
  };

  // Format date for main banner display
  const formatDateForDisplay = (date) => {
    return date.toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Calculate statistics over the nested attendance map
  const calculateStats = (records) => {
    const total = records.length;
    const present = records.filter((r) => r.status === "PRESENT").length;
    const absent = records.filter((r) => r.status === "ABSENT").length;
    const late = records.filter((r) => r.status === "LATE").length;
    const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    setStats({ total, present, absent, late, excused: 0, percentage });
  };

  // ============================================
  // API CALLS
  // ============================================

  // Fetch batches assigned to trainer
  const fetchBatches = async () => {
    try {
      const trainerId = user?.trainerProfileId || user?.id;
      let list = [];
      if (trainerId) {
        list = await fetchBatchesByTrainer(trainerId);
      }
      
      if (!list || list.length === 0) {
        const res = await batchService.getAllBatches(1, 50);
        list = res.data || [];
      }

      setBatches(list);
      if (list && list.length > 0) {
        setSelectedBatch(list[0]);
      }
    } catch (err) {
      setError("Failed to fetch batches");
      console.error(err);
    }
  };

  // Fetch today's session details or past attendance logs
  const loadTodaySessionOrAttendance = async () => {
    if (!selectedBatch) return;
    setIsLoading(true);
    setError(null);
    setAttendance({});
    setCurrentSession(null);

    try {
      const dateStr = formatDateForAPI(selectedDate);
      const isToday = isDateToday(selectedDate);

      if (isToday) {
        // 1. Fetch today's session details
        const sessionRes = await sessionService.getTodaySession(selectedBatch.id);
        const session = sessionRes?.data || null;

        if (session && session.id) {
          setCurrentSession(session);
          
          // 2. Fetch attendance logs for the active session
          const attendanceRes = await sessionService.getSessionAttendance(session.id);
          const data = attendanceRes?.data || attendanceRes;
          const records = data?.records || [];

          const attendanceMap = {};
          records.forEach((record) => {
            const sId = record.studentId;
            const dStr = formatDateForAPI(new Date(record.date));
            if (!attendanceMap[sId]) {
              attendanceMap[sId] = {};
            }
            attendanceMap[sId][dStr] = record;
          });

          setAttendance(attendanceMap);
          calculateStats(records);
        } else {
          // No session today yet
          setStats({ total: 0, present: 0, absent: 0, late: 0, excused: 0, percentage: 0 });
        }
      } else {
        // 3. Fallback: Fetch historic attendance for dates other than today
        const response = await attendanceService.getAttendanceByBatch(
          selectedBatch.id,
          dateStr,
          dateStr
        );
        
        const records = response?.data || response || [];
        const attendanceMap = {};
        records.forEach((record) => {
          const sId = record.studentId;
          const dStr = formatDateForAPI(new Date(record.date));
          if (!attendanceMap[sId]) {
            attendanceMap[sId] = {};
          }
          attendanceMap[sId][dStr] = record;
        });

        setAttendance(attendanceMap);
        calculateStats(records);
      }
    } catch (err) {
      setError("Failed to fetch attendance details");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch students for selected batch
  const fetchStudents = async () => {
    if (!selectedBatch) return;

    try {
      const res = await batchService.getBatchById(selectedBatch.id);
      const details = res?.data || res;
      if (details && details.enrollments) {
        const batchStudents = details.enrollments.map(e => ({
          student: e.student,
          enrollmentDate: e.enrollmentDate
        })).filter(e => e.student);
        setStudents(batchStudents);
      } else {
        setStudents([]);
      }
    } catch (err) {
      console.error("Failed to fetch students:", err);
      setStudents([]);
    }
  };

  // Start Session & Auto-Mark Attendance
  const handleStartSession = async () => {
    if (!selectedBatch) return;
    setIsStartingSession(true);
    setError(null);

    try {
      // 1. Create a session for the batch
      const sessionRes = await sessionService.startSession(selectedBatch.id);
      const session = sessionRes?.data || sessionRes;

      // 2. Mark trainer check-in and auto-mark student attendance
      const attendanceRes = await sessionService.markTrainerAttendance(session.id);
      
      setCurrentSession(session);
      await loadTodaySessionOrAttendance(); // Reload
      setShowSuccessPopup(true);
    } catch (err) {
      setError(err?.message || "Failed to start session and mark attendance");
      console.error(err);
    } finally {
      setIsStartingSession(false);
    }
  };

  // ============================================
  // EVENT HANDLERS
  // ============================================

  // Handle individual status change in grid
  const handleStatusChange = (studentId, dateStr, status) => {
    setAttendance((prev) => {
      const studentMap = prev[studentId] ? { ...prev[studentId] } : {};
      studentMap[dateStr] = {
        ...studentMap[dateStr],
        studentId,
        date: dateStr,
        status,
        batchId: selectedBatch?.id,
        sessionId: currentSession?.id || undefined,
      };
      return {
        ...prev,
        [studentId]: studentMap,
      };
    });
  };

  // Toggle status for a checkbox click
  const toggleStatus = (studentId, dateStr, statusName) => {
    const currentStatus = attendance[studentId]?.[dateStr]?.status || "";
    const newStatus = currentStatus === statusName ? "" : statusName;
    handleStatusChange(studentId, dateStr, newStatus);
  };

  // Mark all students present for a specific date (local override)
  const handleMarkDateAllPresent = (dateStr) => {
    setAttendance((prev) => {
      const updated = { ...prev };
      students.forEach((enrollment) => {
        const student = enrollment.student;
        const studentMap = updated[student.id] ? { ...updated[student.id] } : {};
        studentMap[dateStr] = {
          ...studentMap[dateStr],
          studentId: student.id,
          date: dateStr,
          status: "PRESENT",
          batchId: selectedBatch?.id,
          sessionId: currentSession?.id || undefined,
        };
        updated[student.id] = studentMap;
      });
      return updated;
    });
  };

  // Save/Commit attendance records
  const handleSaveAttendance = async () => {
    setIsSaving(true);
    setError(null);

    try {
      const recordsToSave = [];
      Object.keys(attendance).forEach((studentId) => {
        const studentMap = attendance[studentId];
        Object.keys(studentMap).forEach((dateStr) => {
          const record = studentMap[dateStr];
          if (record && record.status) {
            recordsToSave.push({
              id: record.id || undefined,
              studentId: record.studentId,
              batchId: record.batchId || selectedBatch?.id,
              sessionId: record.sessionId || currentSession?.id || undefined,
              date: record.date,
              status: record.status,
              remarks: record.remarks || "",
              markedBy: user?.name || user?.id || "Trainer",
            });
          }
        });
      });

      if (recordsToSave.length === 0) {
        setError("No attendance records to save");
        setIsSaving(false);
        return;
      }

      await attendanceService.bulkMarkAttendance(recordsToSave);
      setShowSuccessPopup(true);
      loadTodaySessionOrAttendance(); // Refresh
    } catch (err) {
      setError("Failed to save attendance records");
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  // Navigation handlers
  const handlePreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const handleNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  const handleGoToToday = () => {
    setSelectedDate(new Date());
  };

  const handleRefresh = () => {
    loadTodaySessionOrAttendance();
  };

  const handleExport = async (format) => {
    try {
      const dateStr = formatDateForAPI(selectedDate);
      const exportMethod = `export${format}`;
      const blob = await attendanceService[exportMethod]({
        batchId: selectedBatch?.id,
        startDate: dateStr,
        endDate: dateStr,
      });

      attendanceService.downloadFile(
        blob,
        `attendance-${dateStr}.${format.toLowerCase()}`
      );
    } catch (err) {
      setError("Export failed");
      console.error(err);
    }
  };

  // Filter students based on search query
  const filteredStudents = students.filter((enrollment) => {
    const student = enrollment.student;
    return (
      student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // ============================================
  // RENDER
  // ============================================
  return (
    <div className="space-y-8 pb-12 bg-gray-55/50 min-h-screen text-gray-800 antialiased relative">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-100/60 via-purple-100/40 to-pink-100/50 p-6 md:p-8 border border-white/60 shadow-sm backdrop-blur-md">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 text-[10px] font-bold text-indigo-600 border border-indigo-100/40 shadow-sm uppercase tracking-wider mb-3.5">
              <Calendar size={11} className="animate-pulse" />
              Daily Register
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
              Daily Attendance Roster
            </h1>
            <p className="mt-2 text-xs md:text-sm font-semibold text-gray-655 leading-relaxed">
              Mark and override attendance for daily sessions. All student records sync dynamically.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <button
              onClick={handleRefresh}
              className="px-4 py-2.5 text-xs font-bold rounded-2xl bg-white border border-gray-150 hover:bg-slate-55 transition flex items-center gap-1.5 shadow-sm text-gray-700"
              disabled={isLoading}
            >
              <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
              Refresh
            </button>
            <div className="relative group">
              <button className="px-4 py-2.5 text-xs font-bold rounded-2xl bg-white border border-gray-150 hover:bg-slate-55 transition flex items-center gap-1.5 shadow-sm text-gray-700">
                <Download size={14} />
                Export
              </button>
              <div className="absolute right-0 mt-2 w-40 bg-white rounded-2xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 overflow-hidden font-semibold text-xs">
                <button
                  onClick={() => handleExport("CSV")}
                  className="w-full px-4 py-3 text-left hover:bg-indigo-50 hover:text-indigo-600 border-b border-gray-50"
                >
                  Export CSV
                </button>
                <button
                  onClick={() => handleExport("Excel")}
                  className="w-full px-4 py-3 text-left hover:bg-indigo-50 hover:text-indigo-600 border-b border-gray-50"
                >
                  Export Excel
                </button>
                <button
                  onClick={() => handleExport("PDF")}
                  className="w-full px-4 py-3 text-left hover:bg-indigo-50 hover:text-indigo-600"
                >
                  Export PDF
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-purple-200/20 blur-3xl" />
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-800 px-5 py-4 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="text-rose-600" />
            <span className="text-sm font-semibold">{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-600 hover:text-rose-800">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <AnalyticsCard
          title="Total Marked"
          value={stats.total}
          icon={<Users size={20} />}
          color="blue"
        />
        <AnalyticsCard
          title="Present"
          value={stats.present}
          icon={<CheckCircle size={20} />}
          color="green"
        />
        <AnalyticsCard
          title="Absent"
          value={stats.absent}
          icon={<XCircle size={20} />}
          color="red"
        />
        <AnalyticsCard
          title="Late"
          value={stats.late}
          icon={<Clock size={20} />}
          color="yellow"
        />
        <AnalyticsCard
          title="Average %"
          value={`${stats.percentage}%`}
          icon={<TrendingUp size={20} />}
          color="purple"
        />
      </div>

      {/* Control panel: Dates navigation and Batch selector */}
      <div className="bg-white/80 border border-gray-150 rounded-3xl p-6 shadow-sm backdrop-blur-md">
        <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
          
          {/* Daily date navigator */}
          <div className="flex items-center gap-3">
            <button
              onClick={handlePreviousDay}
              className="p-2.5 border border-gray-200 hover:bg-slate-55 rounded-2xl transition shadow-sm bg-white"
              title="Previous Day"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="text-left px-1">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Selected Date</span>
              <span className="text-xs font-black text-gray-900">
                {formatDateForDisplay(selectedDate)}
              </span>
            </div>
            <button
              onClick={handleNextDay}
              className="p-2.5 border border-gray-200 hover:bg-slate-55 rounded-2xl transition shadow-sm bg-white"
              title="Next Day"
            >
              <ChevronRight size={16} />
            </button>
            <button
              onClick={handleGoToToday}
              className="px-4 py-2 border border-gray-200 bg-white text-xs font-extrabold rounded-2xl hover:bg-slate-55 transition shadow-sm text-indigo-655"
            >
              Today
            </button>
          </div>

          {/* Batch Selector & Search */}
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            <div className="flex-1 sm:w-64">
              <select
                value={selectedBatch?.id || ""}
                onChange={(e) => {
                  const batch = batches.find((b) => b.id === e.target.value);
                  setSelectedBatch(batch);
                }}
                className="w-full px-4 py-2.5 text-xs font-bold rounded-2xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-sm"
              >
                <option value="" disabled>Select Batch</option>
                {batches.map((batch) => (
                  <option key={batch.id} value={batch.id}>
                    {batch.batchCode} - {batch.course?.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedBatch && (
              <div className="relative w-full sm:w-64">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search student..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs font-semibold rounded-2xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-sm focus:bg-white transition"
                />
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Main content display based on session state */}
      {selectedBatch ? (
        <div className="bg-white/80 border border-gray-150 rounded-3xl p-6 shadow-sm backdrop-blur-md">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs font-bold text-gray-500">Loading daily register...</p>
            </div>
          ) : isDateToday(selectedDate) && !currentSession ? (
            /* START SESSION banner if no active session today */
            <div className="text-center py-16 px-6 max-w-xl mx-auto space-y-6">
              <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto border border-indigo-100 shadow-sm">
                <Play size={40} className="ml-1 text-indigo-550 fill-indigo-500" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-black text-gray-900">Start Today's Training Session</h3>
                <p className="text-xs text-gray-500 font-semibold leading-relaxed">
                  Trainer attendance is linked to student attendance. Starting the session checks you in and automatically marks all {students.length} enrolled students present in the roster.
                </p>
              </div>
              <button
                onClick={handleStartSession}
                disabled={isStartingSession}
                className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-bold rounded-2xl shadow-md active:scale-95 transition flex items-center gap-2 mx-auto disabled:opacity-50"
              >
                {isStartingSession ? "Initializing Session..." : "Start Session & Mark Attendance"}
              </button>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-12 text-xs text-gray-400 font-semibold">
              No students found matching current filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-[10px] text-gray-400 font-black uppercase tracking-wider">
                    <th className="pb-3 pl-2 min-w-[200px]">Student Info</th>
                    <th className="pb-3 text-center min-w-[120px] border-l border-gray-50">
                      <span className="block text-emerald-700 font-black mb-1">Present</span>
                      <button
                        onClick={() => handleMarkDateAllPresent(formatDateForAPI(selectedDate))}
                        className="px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-[8px] text-emerald-600 font-extrabold uppercase border border-emerald-100 tracking-tighter"
                        title="Mark all present for today"
                      >
                        Mark All P
                      </button>
                    </th>
                    <th className="pb-3 text-center min-w-[120px] border-l border-gray-50">
                      <span className="block text-rose-700 font-black">Absent</span>
                    </th>
                    <th className="pb-3 text-center min-w-[120px] border-l border-gray-50">
                      <span className="block text-amber-700 font-black">Late</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredStudents.map((enrollment) => {
                    const student = enrollment.student;
                    const dStr = formatDateForAPI(selectedDate);
                    const currentRecord = attendance[student.id]?.[dStr];
                    const currentStatus = currentRecord?.status || "";

                    return (
                      <tr key={student.id} className="hover:bg-gray-55/30 transition duration-200">
                        {/* Student Details */}
                        <td className="py-4 pl-2">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-xs font-black text-indigo-600 border border-indigo-100">
                              {student.fullName?.charAt(0) || "S"}
                            </div>
                            <div>
                              <span className="text-xs font-bold text-gray-900 block leading-tight">{student.fullName}</span>
                              <span className="text-[9px] text-gray-400 font-mono block mt-0.5">{student.studentId}</span>
                            </div>
                          </div>
                        </td>

                        {/* Present Checkbox */}
                        <td className="py-4 text-center border-l border-gray-50/60 px-2">
                          <div className="flex justify-center">
                            <button
                              onClick={() => toggleStatus(student.id, dStr, "PRESENT")}
                              className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${
                                currentStatus === "PRESENT"
                                  ? "bg-emerald-500 border-emerald-600 text-white shadow-sm shadow-emerald-500/20"
                                  : "border-gray-200 hover:border-emerald-350 hover:bg-emerald-50/30 text-transparent"
                              }`}
                            >
                              <CheckCircle size={14} className={currentStatus === "PRESENT" ? "block" : "hover:text-emerald-450"} />
                            </button>
                          </div>
                        </td>

                        {/* Absent Checkbox */}
                        <td className="py-4 text-center border-l border-gray-50/60 px-2">
                          <div className="flex justify-center">
                            <button
                              onClick={() => toggleStatus(student.id, dStr, "ABSENT")}
                              className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${
                                currentStatus === "ABSENT"
                                  ? "bg-rose-500 border-rose-600 text-white shadow-sm shadow-rose-500/20"
                                  : "border-gray-200 hover:border-rose-350 hover:bg-rose-50/30 text-transparent"
                              }`}
                            >
                              <XCircle size={14} className={currentStatus === "ABSENT" ? "block" : ""} />
                            </button>
                          </div>
                        </td>

                        {/* Late Checkbox */}
                        <td className="py-4 text-center border-l border-gray-50/60 px-2">
                          <div className="flex justify-center">
                            <button
                              onClick={() => toggleStatus(student.id, dStr, "LATE")}
                              className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${
                                currentStatus === "LATE"
                                  ? "bg-amber-500 border-amber-600 text-white shadow-sm shadow-amber-500/20"
                                  : "border-gray-200 hover:border-amber-350 hover:bg-amber-50/30 text-transparent"
                              }`}
                            >
                              <Clock size={14} className={currentStatus === "LATE" ? "block" : ""} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Grid Legend & Actions */}
              <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row gap-6 items-center justify-between">
                <div className="flex flex-wrap gap-4 items-center text-[10px] text-gray-450 font-bold uppercase">
                  <span className="text-gray-400">Legend:</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-emerald-500 block" /> P = Present</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-rose-500 block" /> A = Absent</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-amber-500 block" /> L = Late</span>
                </div>
                
                <button
                  onClick={handleSaveAttendance}
                  disabled={isSaving}
                  className="w-full sm:w-auto px-6 py-3 text-xs font-bold rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-md hover:shadow-indigo-600/20 transition flex items-center justify-center gap-1.5"
                >
                  <Save size={14} />
                  {isSaving ? "Saving..." : "Save Overrides / Changes"}
                </button>
              </div>

            </div>
          )}
        </div>
      ) : (
        <div className="bg-white/80 border border-gray-150 rounded-3xl p-12 text-center shadow-sm max-w-lg mx-auto">
          <Calendar size={40} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-sm font-extrabold text-gray-900">No Batch Selected</h3>
          <p className="text-[11px] text-gray-550 mt-1.5 font-medium leading-relaxed">
            Please choose one of your allocated batches from the dropdown menu to load the student attendance roster.
          </p>
        </div>
      )}

      {/* Success Popup Modal */}
      {showSuccessPopup && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 transition-all duration-300">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full mx-4 shadow-2xl border border-gray-100 text-center space-y-5">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 border border-emerald-250">
              <CheckCircle size={36} className="animate-bounce" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black text-gray-900">Roster Synchronized</h3>
              <p className="text-xs text-gray-500 font-semibold leading-relaxed">
                Student attendance records have been successfully saved and synchronized in real-time.
              </p>
            </div>
            <button
              onClick={() => setShowSuccessPopup(false)}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-2xl shadow-md active:scale-95 transition"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
