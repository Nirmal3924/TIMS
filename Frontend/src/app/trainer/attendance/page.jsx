"use client";

import { useEffect, useState } from "react";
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
} from "lucide-react";
import attendanceService from "@/services/attendance.service";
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
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [error, setError] = useState(null);

  // ============================================
  // LIFECYCLE HOOKS
  // ============================================

  // Fetch batches on mount
  useEffect(() => {
    fetchBatches();
  }, []);

  // Fetch attendance when date or batch changes
  useEffect(() => {
    if (selectedBatch) {
      fetchAttendance();
      fetchStudents();
    }
  }, [selectedDate, selectedBatch]);

  // ============================================
  // API CALLS
  // ============================================

  // Fetch batches assigned to trainer
  const fetchBatches = async () => {
    try {
      // TODO: Replace with actual trainer batch service call
      // For now, we'll use mock data
      const mockBatches = [
        {
          id: "1",
          batchCode: "WEBDEV-2025-01",
          course: { name: "Full Stack Web Development" },
        },
        {
          id: "2",
          batchCode: "DSA-2025-02",
          course: { name: "Data Structures & Algorithms" },
        },
      ];
      setBatches(mockBatches);
      // Auto-select first batch
      if (mockBatches.length > 0) {
        setSelectedBatch(mockBatches[0]);
      }
    } catch (err) {
      setError("Failed to fetch batches");
      console.error(err);
    }
  };

  // Fetch attendance for selected date and batch
  const fetchAttendance = async () => {
    if (!selectedBatch) return;
    setIsLoading(true);
    setError(null);

    try {
      const dateStr = formatDateForAPI(selectedDate);
      const response = await attendanceService.getAttendanceByDateAndBatch(
        selectedBatch.id,
        dateStr,
      );

      // Build attendance map
      const attendanceMap = {};
      response.data.forEach((record) => {
        attendanceMap[record.studentId] = record;
      });

      setAttendance(attendanceMap);

      // Calculate stats
      calculateStats(response.data);
    } catch (err) {
      setError("Failed to fetch attendance");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch students for selected batch
  const fetchStudents = async () => {
    if (!selectedBatch) return;

    try {
      // TODO: Replace with actual API call
      const mockStudents = [
        {
          student: {
            id: "1",
            fullName: "Raj Patel",
            studentId: "STU2025001",
            email: "raj.patel@example.com",
          },
        },
        {
          student: {
            id: "2",
            fullName: "Priya Sharma",
            studentId: "STU2025002",
            email: "priya.sharma@example.com",
          },
        },
        {
          student: {
            id: "3",
            fullName: "Amit Singh",
            studentId: "STU2025003",
            email: "amit.singh@example.com",
          },
        },
      ];
      setStudents(mockStudents);
    } catch (err) {
      console.error("Failed to fetch students:", err);
    }
  };

  // ============================================
  // EVENT HANDLERS
  // ============================================

  // Handle status change
  const handleStatusChange = (studentId, status) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        studentId,
        status,
        batchId: selectedBatch?.id,
        date: formatDateForAPI(selectedDate),
      },
    }));
  };

  // Save attendance
  const handleSaveAttendance = async () => {
    const attendanceRecords = Object.values(attendance).filter(
      (record) => record.status,
    );

    if (attendanceRecords.length === 0) {
      setError("No attendance records to save");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      await attendanceService.bulkMarkAttendance(attendanceRecords);
      alert("Attendance saved successfully!");
      fetchAttendance(); // Refresh
    } catch (err) {
      setError("Failed to save attendance");
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  // Mark all as present
  const handleMarkAllPresent = () => {
    const attendanceMap = {};
    students.forEach((enrollment) => {
      const student = enrollment.student;
      attendanceMap[student.id] = {
        studentId: student.id,
        batchId: selectedBatch?.id,
        date: formatDateForAPI(selectedDate),
        status: "PRESENT",
        markedBy: "current-user-id", // TODO: Get from auth
      };
    });
    setAttendance(attendanceMap);
  };

  // Navigate to previous day
  const handlePreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  // Navigate to next day
  const handleNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  // Go to today
  const handleGoToToday = () => {
    setSelectedDate(new Date());
  };

  // Handle export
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
        `attendance-${formatDateForAPI(selectedDate)}.${format.toLowerCase()}`,
      );
    } catch (err) {
      setError("Export failed");
      console.error(err);
    }
  };

  // Handle refresh
  const handleRefresh = () => {
    fetchAttendance();
  };

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  // Format date for API
  const formatDateForAPI = (date) => {
    return date.toISOString().split("T")[0];
  };

  // Format date for display
  const formatDateForDisplay = (date) => {
    return date.toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Calculate statistics
  const calculateStats = (attendanceRecords) => {
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(
      (r) => r.status === "PRESENT",
    ).length;
    const absent = attendanceRecords.filter(
      (r) => r.status === "ABSENT",
    ).length;
    const late = attendanceRecords.filter((r) => r.status === "LATE").length;
    const excused = attendanceRecords.filter(
      (r) => r.status === "EXCUSED",
    ).length;
    const percentage =
      total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    setStats({ total, present, absent, late, excused, percentage });
  };

  // Get status color
  const getStatusColor = (status) => {
    const colors = {
      PRESENT: "bg-green-100 text-green-800 border-green-300",
      ABSENT: "bg-red-100 text-red-800 border-red-300",
      LATE: "bg-yellow-100 text-yellow-800 border-yellow-300",
      EXCUSED: "bg-blue-100 text-blue-800 border-blue-300",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-300";
  };

  // Get status icon
  const getStatusIcon = (status) => {
    const icons = {
      PRESENT: <CheckCircle size={16} />,
      ABSENT: <XCircle size={16} />,
      LATE: <Clock size={16} />,
      EXCUSED: <AlertCircle size={16} />,
    };
    return icons[status] || null;
  };

  // Check if student has attendance
  const hasAttendance = (studentId) => {
    return attendance[studentId]?.status ? true : false;
  };

  // Filter students by search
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
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Attendance Tracking
          </h1>
          <p className="text-gray-600 mt-1">Mark and manage daily attendance</p>
        </div>
        <div className="flex gap-2">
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
          <button
            onClick={handleSaveAttendance}
            disabled={isSaving || Object.keys(attendance).length === 0}
            className="btn-primary flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={18} />
            {isSaving ? "Saving..." : "Save Attendance"}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-red-600 hover:text-red-800"
          >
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
                className="btn-secondary flex items-center gap-2"
              >
                <CheckCircle size={18} />
                Mark All Present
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
                        Status
                      </th>
                      <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((enrollment) => {
                      const student = enrollment.student;
                      const currentStatus = attendance[student.id]?.status;

                      return (
                        <tr
                          key={student.id}
                          className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                            hasAttendance(student.id) ? "bg-green-50" : ""
                          }`}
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
                            <div className="flex items-center justify-center gap-2">
                              {["PRESENT", "ABSENT", "LATE", "EXCUSED"].map(
                                (status) => (
                                  <button
                                    key={status}
                                    onClick={() =>
                                      handleStatusChange(student.id, status)
                                    }
                                    className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                                      currentStatus === status
                                        ? getStatusColor(status)
                                        : "bg-gray-50 text-gray-600 border-gray-300 hover:bg-gray-100"
                                    }`}
                                    title={status}
                                  >
                                    {getStatusIcon(status)}
                                  </button>
                                ),
                              )}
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
    </div>
  );
}
