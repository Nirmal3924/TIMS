"use client";

import { useState } from "react";
import {
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  UserCheck,
  CheckCircle2,
} from "lucide-react";
import AnalyticsCard from "@/components/dashboard/AnalyticsCard";

// Mock data for demo
const mockAttendance = [
  {
    id: "1",
    date: "2024-06-01",
    status: "PRESENT",
    batchId: "1",
    subject: "Web Development",
  },
  {
    id: "2",
    date: "2024-06-02",
    status: "PRESENT",
    batchId: "1",
    subject: "Web Development",
  },
  {
    id: "3",
    date: "2024-06-03",
    status: "ABSENT",
    batchId: "1",
    subject: "Web Development",
  },
  {
    id: "4",
    date: "2024-06-04",
    status: "PRESENT",
    batchId: "1",
    subject: "Web Development",
  },
  {
    id: "5",
    date: "2024-06-05",
    status: "LATE",
    batchId: "1",
    subject: "Web Development",
  },
  {
    id: "6",
    date: "2024-06-06",
    status: "PRESENT",
    batchId: "1",
    subject: "Web Development",
  },
  {
    id: "7",
    date: "2024-06-07",
    status: "PRESENT",
    batchId: "1",
    subject: "Web Development",
  },
  {
    id: "8",
    date: "2024-06-08",
    status: "ABSENT",
    batchId: "1",
    subject: "Web Development",
  },
  {
    id: "9",
    date: "2024-06-10",
    status: "PRESENT",
    batchId: "1",
    subject: "Web Development",
  },
  {
    id: "10",
    date: "2024-06-11",
    status: "EXCUSED",
    batchId: "1",
    subject: "Web Development",
  },
];

export default function StudentAttendancePage() {
  // ============================================
  // LOCAL STATE
  // ============================================

  const [currentDate, setCurrentDate] = useState(new Date());
  const [attendance, setAttendance] = useState(mockAttendance);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // ============================================
  // HELPERS
  // ============================================

  const getStatusColor = (status) => {
    const colors = {
      PRESENT: "bg-emerald-100 text-emerald-800 border-emerald-300",
      ABSENT: "bg-red-100 text-red-800 border-red-300",
      LATE: "bg-amber-100 text-amber-800 border-amber-300",
      EXCUSED: "bg-blue-100 text-blue-800 border-blue-300",
    };
    return colors[status] || colors.ABSENT;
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

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
    });
  };

  const formatFullDate = (date) => {
    return date.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  };

  // Calculate stats
  const calculateStats = () => {
    const total = attendance.length;
    const present = attendance.filter((a) => a.status === "PRESENT").length;
    const late = attendance.filter((a) => a.status === "LATE").length;
    const absent = attendance.filter((a) => a.status === "ABSENT").length;
    const excused = attendance.filter((a) => a.status === "EXCUSED").length;
    const percentage =
      total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    const isCompliant = percentage >= 75;
    return {
      total,
      present,
      late,
      absent,
      excused,
      percentage,
      isCompliant,
    };
  };

  const stats = calculateStats();

  // Generate calendar days
  const getCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDay = firstDay.getDay(); // 0 = Sunday
    const days = [];
    // Add empty slots for days before the month starts
    for (let i = 0; i < startDay; i++) {
      days.push({ day: null, isCurrentMonth: false });
    }
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const attendanceRecord = attendance.find((a) => a.date === dateStr);
      days.push({
        day,
        date: dateStr,
        isCurrentMonth: true,
        status: attendanceRecord?.status || null,
        subject: attendanceRecord?.subject || null,
      });
    }
    return days;
  };

  const calendarDays = getCalendarDays();

  const previousMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1),
    );
  };

  const nextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1),
    );
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Attendance</h1>
          <p className="text-gray-600 mt-1">
            Track your monthly attendance and 75% compliance
          </p>
        </div>
        <button
          onClick={() => setAttendance(mockAttendance)}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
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

      {/* Compliance Banner */}
      <div
        className={`p-4 rounded-lg border ${
          stats.isCompliant
            ? "bg-emerald-50 border-emerald-200 text-emerald-800"
            : "bg-red-50 border-red-200 text-red-800"
        }`}
      >
        <div className="flex items-center gap-3">
          {stats.isCompliant ? (
            <CheckCircle2 size={24} className="text-emerald-600" />
          ) : (
            <AlertCircle size={24} className="text-red-600" />
          )}
          <div>
            <p className="font-semibold">
              {stats.isCompliant
                ? "Attendance Compliance: On Track"
                : "Attendance Compliance: At Risk"}
            </p>
            <p className="text-sm">
              {stats.isCompliant
                ? "Your attendance is above 75%, keep it up!"
                : `You need ${Math.ceil(0.75 * stats.total - (stats.present + stats.late))} more present days to meet 75% compliance.`}
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <AnalyticsCard
          title="Total Days"
          value={stats.total}
          icon={<Calendar size={28} />}
          color="blue"
        />

        <AnalyticsCard
          title="Present"
          value={stats.present}
          icon={<CheckCircle size={28} />}
          color="emerald"
        />

        <AnalyticsCard
          title="Late"
          value={stats.late}
          icon={<Clock size={28} />}
          color="amber"
        />

        <AnalyticsCard
          title="Absent"
          value={stats.absent}
          icon={<XCircle size={28} />}
          color="red"
        />

        <AnalyticsCard
          title="Attendance %"
          value={`${stats.percentage}%`}
          icon={<UserCheck size={28} />}
          color={stats.isCompliant ? "emerald" : "red"}
        />
      </div>

      {/* Month Navigation */}
      <div className="card">
        <div className="flex items-center justify-between">
          <button
            onClick={previousMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900">
              {formatFullDate(currentDate)}
            </h2>
          </div>

          <button
            onClick={nextMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="mt-4 flex justify-center">
          <button
            onClick={goToToday}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Today
          </button>
        </div>
      </div>

      {/* Attendance Calendar */}
      <div className="card">
        {/* Legend */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-emerald-500"></div>
            <span className="text-sm text-gray-700">Present</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-amber-500"></div>
            <span className="text-sm text-gray-700">Late</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-500"></div>
            <span className="text-sm text-gray-700">Absent</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-blue-500"></div>
            <span className="text-sm text-gray-700">Excused</span>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {/* Day Headers */}
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="text-center py-2 text-sm font-semibold text-gray-500"
            >
              {day}
            </div>
          ))}

          {/* Calendar Days */}
          {calendarDays.map((day, index) => (
            <div
              key={index}
              className={`
                aspect-square flex flex-col items-center justify-center rounded-lg
                ${day.isCurrentMonth ? "bg-white border border-gray-200" : "bg-gray-50"}
                ${
                  day.day === new Date().getDate() &&
                  day.isCurrentMonth &&
                  currentDate.getMonth() === new Date().getMonth() &&
                  currentDate.getFullYear() === new Date().getFullYear()
                    ? "ring-2 ring-blue-500"
                    : ""
                }
                transition-colors
              `}
            >
              {day.isCurrentMonth && (
                <>
                  <span className="text-sm font-medium text-gray-900">
                    {day.day}
                  </span>
                  {day.status && (
                    <div className="mt-1">
                      {day.status === "PRESENT" && (
                        <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                      )}
                      {day.status === "ABSENT" && (
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      )}
                      {day.status === "LATE" && (
                        <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                      )}
                      {day.status === "EXCUSED" && (
                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Attendance Details Table */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Attendance Details
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                  Date
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                  Subject
                </th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {[...attendance].reverse().map((record) => (
                <tr
                  key={record.id}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-3 px-4">
                    <p className="text-sm text-gray-900">
                      {formatDate(record.date)}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-sm text-gray-700">
                      {record.subject || "N/A"}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-center">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}
                      >
                        {getStatusIcon(record.status)}
                        {record.status.replace("_", " ")}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Attendance Progress
        </h3>

        <div className="space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">0%</span>
            <span
              className={`font-semibold ${stats.isCompliant ? "text-emerald-600" : "text-red-600"}`}
            >
              {stats.percentage}%
            </span>
            <span className="text-gray-600">100%</span>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <div className="flex h-full">
              <div
                className={`h-full transition-all duration-500 ${
                  stats.percentage >= 75
                    ? "bg-emerald-500"
                    : stats.percentage >= 60
                      ? "bg-amber-500"
                      : "bg-red-500"
                }`}
                style={{ width: `${Math.min(100, stats.percentage)}%` }}
              ></div>
              <div
                className="h-full border-r-4 border-dashed border-blue-600 relative"
                style={{ width: "0", marginLeft: "calc(75% - 4px)" }}
              >
                <span className="absolute top-full left-1/2 -translate-x-1/2 text-xs font-semibold text-blue-600 whitespace-nowrap mt-1">
                  75% Target
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-between text-xs text-gray-500">
            <span>Current</span>
            <span>Required</span>
          </div>
        </div>
      </div>
    </div>
  );
}
