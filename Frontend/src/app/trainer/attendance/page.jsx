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
  Lock,
} from "lucide-react";
import attendanceService from "@/services/attendance.service";
import batchService from "@/services/batch.service";
import AnalyticsCard from "@/components/dashboard/AnalyticsCard";

export default function TrainerAttendancePage() {
  // ============================================
  // STATE MANAGEMENT
  // ============================================

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    percentage: 0,
  });
  
  // Session states
  const [session, setSession] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Remarks selector states
  const [activeRemarkStudent, setActiveRemarkStudent] = useState(null);
  const [customRemark, setCustomRemark] = useState("");
  const [selectedPredefinedRemark, setSelectedPredefinedRemark] = useState("");

  const timerRef = useRef(null);

  const PREDEFINED_REMARKS = [
    "Medical",
    "Late due to reason",
    "Emergency",
  ];

  // ============================================
  // LIFECYCLE HOOKS
  // ============================================

  // Fetch batches on mount
  useEffect(() => {
    fetchBatches();
  }, []);

  // Fetch attendance and status when date or batch changes
  useEffect(() => {
    if (selectedBatch) {
      fetchSessionStatus();
      fetchAttendance();
      fetchStudents();
    }
  }, [selectedDate, selectedBatch]);

  // Handle countdown timer
  useEffect(() => {
    if (session?.status === "ACTIVE" && session?.createdAt) {
      const updateTimer = () => {
        const created = new Date(session.createdAt).getTime();
        const elapsed = Date.now() - created;
        const limit = 15 * 60 * 1000;
        const remaining = Math.max(0, Math.floor((limit - elapsed) / 1000));
        setTimeRemaining(remaining);
        
        if (remaining <= 0 && timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
      updateTimer();
      timerRef.current = setInterval(updateTimer, 1000);
    } else {
      setTimeRemaining(0);
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [session]);

  // ============================================
  // API CALLS
  // ============================================

  // Fetch batches
  const fetchBatches = async () => {
    try {
      const response = await batchService.getAllBatches(1, 100);
      if (response && response.success && response.data && response.data.batches) {
        setBatches(response.data.batches);
        if (response.data.batches.length > 0) {
          setSelectedBatch(response.data.batches[0]);
        }
      }
    } catch (err) {
      setError("Failed to fetch batches");
      console.error(err);
    }
  };

  // Fetch session status
  const fetchSessionStatus = async () => {
    if (!selectedBatch) return;
    try {
      const dateStr = formatDateForAPI(selectedDate);
      const response = await attendanceService.getSessionStatus(selectedBatch.id, dateStr);
      if (response && response.success) {
        setSession(response.data);
      } else {
        setSession(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch attendance
  const fetchAttendance = async () => {
    if (!selectedBatch) return;
    setIsLoading(true);
    setError(null);

    try {
      const dateStr = formatDateForAPI(selectedDate);
      const response = await attendanceService.getAttendanceByDateAndBatch(
        selectedBatch.id,
        dateStr
      );

      const attendanceMap = {};
      response.data.forEach((record) => {
        attendanceMap[record.studentId] = record;
      });

      setAttendance(attendanceMap);
      calculateStats(response.data);
    } catch (err) {
      setError("Failed to fetch attendance");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch enrolled students
  const fetchStudents = async () => {
    if (!selectedBatch) return;
    try {
      const response = await batchService.getBatchById(selectedBatch.id);
      if (response && response.success && response.data && response.data.enrollments) {
        const enriched = await Promise.all(
          response.data.enrollments.map(async (item) => {
            try {
              const statsResponse = await attendanceService.getStudentAttendanceStats(item.student.id);
              return {
                ...item,
                avgAttendance: statsResponse.data?.percentage || 0,
              };
            } catch {
              return { ...item, avgAttendance: 100 };
            }
          })
        );
        setStudents(enriched);
      } else {
        setStudents([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ============================================
  // SESSION CONTROLS
  // ============================================

  const handleStartSession = async () => {
    if (!selectedBatch) return;
    try {
      const dateStr = formatDateForAPI(selectedDate);
      const response = await attendanceService.startSession(selectedBatch.id, dateStr);
      if (response && response.success) {
        setSession(response.data);
        setSuccess("Attendance session started!");
        fetchAttendance();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to start session");
    }
  };

  const handleEndSession = async () => {
    if (!selectedBatch) return;
    if (!window.confirm("Lock this session? Changes will be blocked!")) return;
    try {
      const dateStr = formatDateForAPI(selectedDate);
      const response = await attendanceService.endSession(selectedBatch.id, dateStr);
      if (response && response.success) {
        setSession(response.data);
        setSuccess("Attendance session locked successfully!");
        fetchAttendance();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to lock session");
    }
  };

  // ============================================
  // EVENT HANDLERS
  // ============================================

  // Real-time Save status change
  const handleStatusChange = async (studentId, status) => {
    if (session?.status !== "ACTIVE" || timeRemaining <= 0) return;

    const dateStr = formatDateForAPI(selectedDate);
    const updatedRecord = {
      studentId,
      batchId: selectedBatch?.id,
      date: dateStr,
      status,
      remarks: attendance[studentId]?.remarks || "",
    };

    setAttendance((prev) => ({
      ...prev,
      [studentId]: updatedRecord,
    }));

    try {
      await attendanceService.bulkMarkAttendance([updatedRecord]);
      // Update statistics live
      const currentRecords = Object.values({
        ...attendance,
        [studentId]: updatedRecord,
      });
      calculateStats(currentRecords);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to auto-save status");
      fetchAttendance();
    }
  };

  // Open Remarks Picker
  const handleOpenRemarks = (studentId) => {
    if (session?.status !== "ACTIVE" || timeRemaining <= 0) return;
    const current = attendance[studentId];
    setActiveRemarkStudent(studentId);
    setCustomRemark(current?.remarks || "");
    setSelectedPredefinedRemark(
      PREDEFINED_REMARKS.includes(current?.remarks)
        ? current.remarks
        : ""
    );
  };

  // Save Remark
  const handleSaveRemark = async () => {
    if (!activeRemarkStudent) return;
    const finalRemark = selectedPredefinedRemark === "Custom" || !selectedPredefinedRemark
      ? customRemark
      : selectedPredefinedRemark;

    const dateStr = formatDateForAPI(selectedDate);
    const updatedRecord = {
      ...attendance[activeRemarkStudent],
      studentId: activeRemarkStudent,
      batchId: selectedBatch?.id,
      date: dateStr,
      status: attendance[activeRemarkStudent]?.status || "PRESENT",
      remarks: finalRemark,
    };

    setAttendance((prev) => ({
      ...prev,
      [activeRemarkStudent]: updatedRecord,
    }));

    try {
      await attendanceService.bulkMarkAttendance([updatedRecord]);
      setActiveRemarkStudent(null);
      setSuccess("Remarks updated!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save remarks");
      fetchAttendance();
    }
  };

  // Mark all present
  const handleMarkAllPresent = async () => {
    if (session?.status !== "ACTIVE" || timeRemaining <= 0) return;
    setIsSaving(true);
    try {
      const dateStr = formatDateForAPI(selectedDate);
      const records = students.map((e) => ({
        studentId: e.student.id,
        batchId: selectedBatch?.id,
        date: dateStr,
        status: "PRESENT",
        remarks: attendance[e.student.id]?.remarks || "",
      }));

      await attendanceService.bulkMarkAttendance(records);
      const newMap = {};
      records.forEach(r => { newMap[r.studentId] = r; });
      setAttendance(newMap);
      calculateStats(records);
      setSuccess("All marked as Present!");
    } catch (err) {
      setError("Failed to mark all present");
    } finally {
      setIsSaving(false);
    }
  };

  // Mark all absent
  const handleMarkAllAbsent = async () => {
    if (session?.status !== "ACTIVE" || timeRemaining <= 0) return;
    if (!window.confirm("Mark all students as Absent?")) return;
    setIsSaving(true);
    try {
      const dateStr = formatDateForAPI(selectedDate);
      const records = students.map((e) => ({
        studentId: e.student.id,
        batchId: selectedBatch?.id,
        date: dateStr,
        status: "ABSENT",
        remarks: attendance[e.student.id]?.remarks || "",
      }));

      await attendanceService.bulkMarkAttendance(records);
      const newMap = {};
      records.forEach(r => { newMap[r.studentId] = r; });
      setAttendance(newMap);
      calculateStats(records);
      setSuccess("All marked as Absent!");
    } catch (err) {
      setError("Failed to mark all absent");
    } finally {
      setIsSaving(false);
    }
  };

  // Date Navigation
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

  // Export
  const handleExport = async (format) => {
    try {
      const startDate = new Date(selectedDate);
      startDate.setDate(1);
      const endDate = new Date(selectedDate);

      const exportMethod = `export${format}`;
      const blob = await attendanceService[exportMethod]({
        batchId: selectedBatch?.id,
        startDate: formatDateForAPI(startDate),
        endDate: formatDateForAPI(endDate),
      });

      attendanceService.downloadFile(
        blob,
        `attendance-${formatDateForAPI(selectedDate)}.${format.toLowerCase()}`
      );
    } catch (err) {
      setError("Export failed");
      console.error(err);
    }
  };

  // Refresh
  const handleRefresh = () => {
    fetchAttendance();
  };

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  const formatDateForAPI = (date) => {
    return date.toISOString().split("T")[0];
  };

  const formatDateForDisplay = (date) => {
    return date.toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const calculateStats = (attendanceRecords) => {
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter((r) => r.status === "PRESENT").length;
    const absent = attendanceRecords.filter((r) => r.status === "ABSENT").length;
    const late = attendanceRecords.filter((r) => r.status === "LATE").length;
    const excused = attendanceRecords.filter((r) => r.status === "EXCUSED").length;
    const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    setStats({ total, present, absent, late, excused, percentage });
  };

  const getStatusColor = (status) => {
    const colors = {
      PRESENT: "bg-green-100 text-green-800 border-green-300",
      ABSENT: "bg-red-100 text-red-800 border-red-300",
      LATE: "bg-yellow-100 text-yellow-800 border-yellow-300",
      EXCUSED: "bg-blue-100 text-blue-800 border-blue-300",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-300";
  };

  const getStatusIcon = (status) => {
    const icons = {
      PRESENT: <CheckCircle size={16} />,
      ABSENT: <XCircle size={16} />,
      LATE: <Clock size={16} />,
      EXCUSED: <AlertCircle size={16} />,
    };
    return icons[status] || null;
  };

  const hasAttendance = (studentId) => {
    return attendance[studentId]?.status ? true : false;
  };

  const filteredStudents = students.filter((enrollment) => {
    const student = enrollment.student;
    return (
      student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Attendance Tracking
          </h1>
          <p className="text-gray-600 mt-1">Mark and manage daily attendance</p>
        </div>
        <div className="flex gap-2 items-center">
          {session?.status === "ACTIVE" && timeRemaining > 0 && (
            <span className="text-sm font-semibold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
              Session window: {formatTimer(timeRemaining)}
            </span>
          )}
          {session?.status === "ACTIVE" && timeRemaining <= 0 && (
            <span className="text-sm font-semibold text-red-600 bg-red-50 px-3 py-1.5 rounded-lg border border-red-200">
              Window Expired (Locked)
            </span>
          )}
          
          <button
            onClick={handleRefresh}
            className="btn-secondary flex items-center gap-2"
            disabled={isLoading}
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>
          <div className="relative group">
            <button className="btn-secondary flex items-center gap-2">
              <Download size={18} />
              Export
            </button>
            <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
              <button
                onClick={() => handleExport("CSV")}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 rounded-t-lg"
              >
                Export as CSV
              </button>
              <button
                onClick={() => handleExport("Excel")}
                className="w-full px-4 py-2 text-left hover:bg-gray-100"
              >
                Export as Excel
              </button>
              <button
                onClick={() => handleExport("PDF")}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 rounded-b-lg"
              >
                Export as PDF
              </button>
            </div>
          </div>

          {!session && (
            <button
              onClick={handleStartSession}
              className="btn-primary flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Play size={18} />
              Start Attendance Session
            </button>
          )}

          {session?.status === "ACTIVE" && (
            <button
              onClick={handleEndSession}
              className="btn-primary flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white"
            >
              <Lock size={18} />
              End Session
            </button>
          )}

          {session?.status === "LOCKED" && (
            <span className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold flex items-center gap-2 border border-gray-300">
              <Lock size={16} /> Locked
            </span>
          )}
        </div>
      </div>

      {/* Message Notifications */}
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

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <AnalyticsCard
          title="Total Marked"
          value={stats.total}
          icon={<Users size={28} />}
          color="blue"
        />

        <AnalyticsCard
          title="Present"
          value={stats.present}
          icon={<CheckCircle size={28} />}
          color="green"
        />

        <AnalyticsCard
          title="Absent"
          value={stats.absent}
          icon={<XCircle size={28} />}
          color="red"
        />

        <AnalyticsCard
          title="Late"
          value={stats.late}
          icon={<Clock size={28} />}
          color="yellow"
        />

        <AnalyticsCard
          title="Attendance %"
          value={`${stats.percentage}%`}
          icon={<TrendingUp size={28} />}
          color="purple"
        />
      </div>

      {/* Date Navigation & Batch Selection */}
      <div className="card">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          {/* Date Navigation */}
          <div className="flex items-center gap-4">
            <button
              onClick={handlePreviousDay}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="text-center">
              <p className="text-sm text-gray-500">Selected Date</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatDateForDisplay(selectedDate)}
              </p>
            </div>
            <button
              onClick={handleNextDay}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight size={20} />
            </button>
            <button
              onClick={handleGoToToday}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Today
            </button>
          </div>

          {/* Batch Selection */}
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Select Batch
              </label>
              <select
                value={selectedBatch?.id || ""}
                onChange={(e) => {
                  const batch = batches.find((b) => b.id === e.target.value);
                  setSelectedBatch(batch);
                }}
                className="input-field"
              >
                <option value="">Select a batch</option>
                {batches.map((batch) => (
                  <option key={batch.id} value={batch.id}>
                    {batch.batchCode} - {batch.course?.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Actions Bar */}
      {selectedBatch && (
        <div className="card">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search
                size={20}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search by student name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-10"
              />

              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  <X size={18} className="text-gray-400 hover:text-gray-600" />
                </button>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={handleMarkAllPresent}
                disabled={session?.status !== "ACTIVE" || timeRemaining <= 0 || isSaving}
                className="btn-secondary flex items-center gap-2 disabled:opacity-50"
              >
                <CheckCircle size={18} />
                Mark All Present
              </button>
              <button
                onClick={handleMarkAllAbsent}
                disabled={session?.status !== "ACTIVE" || timeRemaining <= 0 || isSaving}
                className="btn-secondary flex items-center gap-2 disabled:opacity-50"
              >
                <XCircle size={18} />
                Mark All Absent
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Attendance Grid */}
      {selectedBatch ? (
        <div className="card">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : !session ? (
            <div className="text-center py-12 text-gray-500">
              <Play size={48} className="mx-auto mb-4 text-gray-400" />
              <p className="text-lg">Please click "Start Attendance Session" to initialize today's attendance sheet.</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No students found</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                        Student
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                        Student ID
                      </th>
                      <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                        Attendance Status (Avg Rate)
                      </th>
                      <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                        Current Status
                      </th>
                      <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                        Remarks
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((enrollment) => {
                      const student = enrollment.student;
                      const currentStatus = attendance[student.id]?.status;
                      const avg = enrollment.avgAttendance || 100;
                      const isLow = avg < 75;

                      return (
                        <tr
                          key={student.id}
                          className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                            hasAttendance(student.id) ? "bg-green-50/40" : ""
                          } ${isLow ? "bg-red-50/20 border-l-4 border-l-red-500" : ""}`}
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              {student.photo ? (
                                <img
                                  src={student.photo}
                                  alt={student.fullName}
                                  className="w-10 h-10 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                                  <span className="text-gray-700 font-semibold">
                                    {student.fullName.charAt(0)}
                                  </span>
                                </div>
                              )}
                              <div>
                                <p className="font-medium text-gray-900">
                                  {student.fullName}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {student.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-mono text-sm text-gray-700">
                              {student.studentId}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-col items-center justify-center gap-1">
                              <div className="flex items-center justify-center gap-2">
                                {["PRESENT", "ABSENT", "LATE"].map(
                                  (status) => {
                                    const isDisabled = session?.status !== "ACTIVE" || timeRemaining <= 0;
                                    return (
                                      <button
                                        key={status}
                                        disabled={isDisabled}
                                        onClick={() =>
                                          handleStatusChange(student.id, status)
                                        }
                                        className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                                          currentStatus === status
                                            ? getStatusColor(status)
                                            : "bg-gray-50 text-gray-600 border-gray-300 hover:bg-gray-100 disabled:opacity-50"
                                        }`}
                                        title={status}
                                      >
                                        {getStatusIcon(status)}
                                      </button>
                                    );
                                  }
                                )}
                              </div>
                              <span className={`text-[11px] font-semibold mt-1 ${isLow ? "text-red-600" : "text-gray-500"}`}>
                                Avg: {avg}% {isLow && "(Low Attendance)"}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {currentStatus && (
                              <span
                                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                  currentStatus,
                                )}`}
                              >
                                {getStatusIcon(currentStatus)}
                                {currentStatus}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex flex-col items-center justify-center gap-1">
                              <button
                                disabled={session?.status !== "ACTIVE" || timeRemaining <= 0}
                                onClick={() => handleOpenRemarks(student.id)}
                                className="px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-100 text-gray-600 font-medium disabled:opacity-50"
                              >
                                {attendance[student.id]?.remarks ? "Edit Remarks" : "Add Remarks"}
                              </button>
                              {attendance[student.id]?.remarks && (
                                <span className="text-[10px] text-gray-500 italic max-w-[120px] truncate">
                                  {attendance[student.id].remarks}
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Summary */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  Marked:{" "}
                  <span className="font-semibold">
                    {Object.keys(attendance).length}
                  </span>{" "}
                  /{" "}
                  <span className="font-semibold">
                    {filteredStudents.length}
                  </span>{" "}
                  students
                </p>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="card text-center py-12">
          <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500 text-lg">
            Select a batch to view attendance
          </p>
        </div>
      )}

      {/* Remarks Selector Popover Modal */}
      {activeRemarkStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-gray-200 w-full max-w-md p-6 shadow-xl space-y-4 text-gray-850">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Add Student Remarks
              </h3>
              <button
                onClick={() => setActiveRemarkStudent(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                  Select Predefined Reason
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PREDEFINED_REMARKS.map((remark) => (
                    <button
                      key={remark}
                      onClick={() => setSelectedPredefinedRemark(remark)}
                      className={`px-3 py-2 border rounded text-xs font-medium ${
                        selectedPredefinedRemark === remark
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {remark}
                    </button>
                  ))}
                  <button
                    onClick={() => setSelectedPredefinedRemark("Custom")}
                    className={`px-3 py-2 border rounded text-xs font-medium ${
                      selectedPredefinedRemark === "Custom"
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    Custom Reason
                  </button>
                </div>
              </div>

              {(selectedPredefinedRemark === "Custom" || !selectedPredefinedRemark) && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                    Custom Remarks
                  </label>
                  <textarea
                    placeholder="Enter reason..."
                    value={customRemark}
                    onChange={(e) => setCustomRemark(e.target.value)}
                    className="w-full bg-slate-55 border border-gray-300 rounded px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 h-20"
                  />
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setActiveRemarkStudent(null)}
                  className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveRemark}
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded text-sm shadow-md transition-colors"
                >
                  Save Remark
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
