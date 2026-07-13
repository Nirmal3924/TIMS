"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  TrendingUp,
  Award
} from "lucide-react";
import api from "@/services/api";
import studentAttendanceService from "@/services/studentAttendance.service";
import AnalyticsCard from "@/shared/components/dashboard/AnalyticsCard";
import useAuthStore from "@/store/authStore";

// Dynamically import ApexCharts to prevent Next.js SSR document-not-defined errors
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function StudentAttendancePage() {
  const { user } = useAuthStore();

  // ============================================
  // STATE MANAGEMENT
  // ============================================
  const [currentDate, setCurrentDate] = useState(new Date());
  const [attendance, setAttendance] = useState([]);
  const [studentId, setStudentId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [stats, setStats] = useState({
    total: 0,
    present: 0,
    late: 0,
    absent: 0,
    excused: 0,
    percentage: 0,
  });

  // ============================================
  // LIFECYCLE HOOKS
  // ============================================

  // Fetch student profile first to get student ID
  useEffect(() => {
    const fetchStudentProfile = async () => {
      try {
        const res = await api.get("/students/dashboard");
        const student = res.data?.student || res.data;
        if (student && student.id) {
          setStudentId(student.id);
        }
      } catch (err) {
        console.error("Failed to load student context:", err);
        setError("Failed to load student profile context.");
      }
    };
    fetchStudentProfile();
  }, [user]);

  // Load attendance logs and statistics when month/year changes
  useEffect(() => {
    if (studentId) {
      loadAttendanceData();
    }
  }, [studentId, currentDate]);

  // ============================================
  // API LOAD LOGIC
  // ============================================
  const loadAttendanceData = async () => {
    setIsLoading(true);
    setError(null);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1; // 1-indexed

    try {
      // 1. Fetch monthly stats
      const statsData = await studentAttendanceService.getMyAttendanceStats(studentId, year, month);
      if (statsData) {
        setStats(statsData);
      }

      // 2. Fetch monthly detailed logs
      const logs = await studentAttendanceService.getMyAttendance(studentId, year, month);
      setAttendance(logs || []);
    } catch (err) {
      console.error(err);
      setError("Failed to synchronize attendance data.");
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================
  // CHART CONFIGURATIONS (APEXCHARTS)
  // ============================================

  // Donut Chart: Status Distribution
  const donutOptions = {
    chart: {
      id: "status-donut",
      fontFamily: "Outfit, Inter, sans-serif",
    },
    labels: ["Present", "Late", "Absent"],
    colors: ["#10b981", "#f59e0b", "#ef4444"],
    legend: {
      position: "bottom",
      fontSize: "12px",
      fontWeight: 600,
      labels: {
        colors: "#475569",
      },
    },
    plotOptions: {
      pie: {
        donut: {
          size: "70%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Attendance",
              formatter: () => `${stats.percentage}%`,
              style: {
                fontSize: "16px",
                fontWeight: 900,
                color: "#1e293b",
              },
            },
          },
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
  };

  const donutSeries = [stats.present, stats.late, stats.absent];

  // Area Chart: Weekly Presence Distribution (Dynamic Mock mapping based on real logs)
  const getTrendData = () => {
    const categories = ["Week 1", "Week 2", "Week 3", "Week 4"];
    // Map actual logs to weeks
    const weeklyPresence = [0, 0, 0, 0];
    
    if (Array.isArray(attendance)) {
      attendance.forEach(log => {
        const date = new Date(log.date);
        const day = date.getDate();
        const weekIdx = Math.min(Math.floor((day - 1) / 7), 3);
        if (log.status === 'PRESENT' || log.status === 'LATE') {
          weeklyPresence[weekIdx]++;
        }
      });
    }

    return {
      series: [{
        name: "Days Attended",
        data: weeklyPresence
      }],
      options: {
        chart: {
          type: "area",
          toolbar: { show: false },
          sparkline: { enabled: false },
        },
        stroke: {
          curve: "smooth",
          width: 3,
        },
        fill: {
          type: "gradient",
          gradient: {
            shadeIntensity: 1,
            opacityFrom: 0.45,
            opacityTo: 0.05,
            stops: [0, 100]
          }
        },
        colors: ["#6366f1"],
        xaxis: {
          categories,
          labels: {
            style: {
              colors: "#94a3b8",
              fontSize: "10px",
              fontWeight: 600,
            }
          }
        },
        yaxis: {
          min: 0,
          max: 7,
          labels: {
            style: {
              colors: "#94a3b8",
              fontSize: "10px",
              fontWeight: 600,
            }
          }
        },
        grid: {
          borderColor: "#f1f5f9",
        }
      }
    };
  };

  const trend = getTrendData();

  // ============================================
  // HELPERS
  // ============================================
  const getStatusColor = (status) => {
    const colors = {
      PRESENT: "bg-emerald-100 text-emerald-800 border-emerald-300",
      ABSENT: "bg-red-100 text-red-800 border-red-300",
      LATE: "bg-amber-100 text-amber-800 border-amber-300",
    };
    return colors[status] || colors.ABSENT;
  };

  const getStatusIcon = (status) => {
    const icons = {
      PRESENT: <CheckCircle size={14} />,
      ABSENT: <XCircle size={14} />,
      LATE: <Clock size={14} />,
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
      const attendanceRecord = attendance.find((a) => a.date.split("T")[0] === dateStr);
      days.push({
        day,
        date: dateStr,
        isCurrentMonth: true,
        status: attendanceRecord?.status || null,
      });
    }
    return days;
  };

  const calendarDays = getCalendarDays();

  // Navigation handlers
  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const isCompliant = stats.percentage >= 75;

  return (
    <div className="space-y-8 pb-12 bg-gray-55/50 min-h-screen text-gray-800 antialiased">
      {/* Page Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-100/60 via-purple-100/40 to-pink-100/50 p-6 md:p-8 border border-white/60 shadow-sm backdrop-blur-md">
        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 text-[10px] font-bold text-indigo-600 border border-indigo-100/40 shadow-sm uppercase tracking-wider mb-3.5">
              <Calendar size={11} className="animate-pulse" />
              Roster overview
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
              My Attendance Dashboard
            </h1>
            <p className="mt-2 text-xs md:text-sm font-semibold text-gray-655 leading-relaxed">
              Track your weekly sessions, monthly logs, and maintain the 75% training compliance rate.
            </p>
          </div>
          <button
            onClick={loadAttendanceData}
            disabled={isLoading}
            className="px-4 py-2.5 text-xs font-bold rounded-2xl bg-white border border-gray-150 hover:bg-slate-55 transition flex items-center gap-1.5 shadow-sm text-gray-700 disabled:opacity-50"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
            Sync Logs
          </button>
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
            <XCircle size={16} />
          </button>
        </div>
      )}

      {/* Compliance Banner */}
      <div
        className={`p-5 rounded-3xl border shadow-sm ${
          isCompliant
            ? "bg-emerald-50/70 border-emerald-150 text-emerald-800"
            : "bg-rose-50/70 border-rose-150 text-rose-850"
        }`}
      >
        <div className="flex items-center gap-4">
          <div className={`p-2.5 rounded-full ${isCompliant ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"}`}>
            <UserCheck size={20} />
          </div>
          <div>
            <p className="font-extrabold text-sm md:text-base">
              {isCompliant
                ? "Attendance Status: Compliant (Above 75%)"
                : "Attendance Status: Action Required (Below 75%)"}
            </p>
            <p className="text-xs font-semibold mt-1 opacity-90 leading-relaxed">
              {isCompliant
                ? "Excellent job! You are keeping up with all training sessions and maintain full academic clearance."
                : `Your current presence rate is ${stats.percentage}%. You must attend upcoming classes to clear academic restrictions.`}
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <AnalyticsCard
          title="Total Scheduled"
          value={stats.total}
          icon={<Calendar size={20} />}
          color="blue"
        />
        <AnalyticsCard
          title="Present Days"
          value={stats.present}
          icon={<CheckCircle size={20} />}
          color="green"
        />
        <AnalyticsCard
          title="Late Days"
          value={stats.late}
          icon={<Clock size={20} />}
          color="yellow"
        />
        <AnalyticsCard
          title="Absent Days"
          value={stats.absent}
          icon={<XCircle size={20} />}
          color="red"
        />
        <AnalyticsCard
          title="Attendance Rate"
          value={`${stats.percentage}%`}
          icon={<TrendingUp size={20} />}
          color={isCompliant ? "purple" : "red"}
        />
      </div>

      {/* Modern Analytics & Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Breakdown Donut Chart */}
        <div className="lg:col-span-1 bg-white/80 border border-gray-150 rounded-3xl p-6 shadow-sm backdrop-blur-md flex flex-col justify-between">
          <h3 className="text-sm font-black text-gray-900 mb-6 uppercase tracking-wider"> Roster Allocation</h3>
          <div className="flex-1 flex items-center justify-center min-h-[220px]">
            {stats.total > 0 ? (
              <Chart
                options={donutOptions}
                series={donutSeries}
                type="donut"
                width="100%"
                height={240}
              />
            ) : (
              <p className="text-xs font-bold text-gray-400">No attendance data found for this month.</p>
            )}
          </div>
        </div>

        {/* Weekly Trend Area Chart */}
        <div className="lg:col-span-2 bg-white/80 border border-gray-150 rounded-3xl p-6 shadow-sm backdrop-blur-md flex flex-col justify-between">
          <h3 className="text-sm font-black text-gray-900 mb-6 uppercase tracking-wider">Weekly Presence Trend</h3>
          <div className="flex-1 min-h-[220px]">
            {stats.total > 0 ? (
              <Chart
                options={trend.options}
                series={trend.series}
                type="area"
                width="100%"
                height={240}
              />
            ) : (
              <p className="text-xs font-bold text-gray-400 flex items-center justify-center h-full">No active logs available to display trend.</p>
            )}
          </div>
        </div>
      </div>

      {/* Month Navigation & Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Monthly Calendar Grid (2 Cols) */}
        <div className="lg:col-span-2 bg-white/80 border border-gray-150 rounded-3xl p-6 shadow-sm backdrop-blur-md">
          {/* Calendar Header with Navigation */}
          <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
            <button
              onClick={previousMonth}
              className="p-2 border border-gray-250 hover:bg-slate-55 rounded-2xl transition shadow-sm bg-white"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="text-center">
              <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest">
                {formatFullDate(currentDate)}
              </h2>
            </div>
            <button
              onClick={nextMonth}
              className="p-2 border border-gray-250 hover:bg-slate-55 rounded-2xl transition shadow-sm bg-white"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Headers */}
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="text-center text-[10px] font-black text-gray-400 uppercase tracking-widest pb-2">
                {day}
              </div>
            ))}
            
            {/* Days */}
            {calendarDays.map((day, idx) => (
              <div
                key={idx}
                className={`
                  aspect-square flex flex-col items-center justify-center rounded-2xl border transition-all relative group
                  ${day.isCurrentMonth ? "bg-white border-gray-150 hover:border-indigo-400 hover:shadow-sm" : "bg-gray-50/50 border-transparent text-transparent"}
                  ${
                    day.day === new Date().getDate() &&
                    day.isCurrentMonth &&
                    currentDate.getMonth() === new Date().getMonth() &&
                    currentDate.getFullYear() === new Date().getFullYear()
                      ? "ring-2 ring-indigo-500 border-indigo-400"
                      : ""
                  }
                `}
              >
                {day.isCurrentMonth && (
                  <>
                    <span className="text-xs font-bold text-gray-800">{day.day}</span>
                    {day.status && ["PRESENT", "ABSENT", "LATE"].includes(day.status) && (
                      <div className="absolute bottom-2">
                        <span className={`w-2 h-2 rounded-full block ${
                          day.status === "PRESENT" ? "bg-emerald-500 shadow-sm shadow-emerald-500/30" :
                          day.status === "ABSENT" ? "bg-rose-500 shadow-sm shadow-rose-500/30" :
                          "bg-amber-500 shadow-sm shadow-amber-500/30"
                        }`} />
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Detailed Logs Table (1 Col) */}
        <div className="lg:col-span-1 bg-white/80 border border-gray-150 rounded-3xl p-6 shadow-sm backdrop-blur-md flex flex-col">
          <h3 className="text-sm font-black text-gray-900 mb-4 uppercase tracking-wider">Roster Details</h3>
          
          <div className="overflow-y-auto max-h-[360px] flex-1 pr-2 space-y-3.5 scrollbar-thin">
            {attendance.length === 0 ? (
              <p className="text-xs font-bold text-gray-400 text-center py-20">No logs found for this period.</p>
            ) : (
              [...attendance].reverse().map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-3.5 bg-gray-55/40 border border-gray-100/50 rounded-2xl hover:bg-slate-55 transition"
                >
                  <div>
                    <span className="text-xs font-bold text-gray-900 block">{formatDate(record.date)}</span>
                    <span className="text-[9px] text-gray-400 font-mono block mt-1">Ref: {record.id?.split('-')[0]}</span>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border ${getStatusColor(record.status)}`}>
                    {getStatusIcon(record.status)}
                    {record.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
