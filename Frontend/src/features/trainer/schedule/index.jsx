"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  RefreshCw,
  AlertCircle,
  GraduationCap,
  Users,
  Search,
  Filter,
  CheckCircle2,
  X,
  Layers,
  ChevronRight,
  BookOpen,
} from "lucide-react";
import api from "@/services/api";
import useAuthStore from "@/store/authStore";

const DAYS_OF_WEEK_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

const GRADIENTS = [
  "from-blue-500/10 to-indigo-500/10 border-indigo-500/30 text-indigo-700",
  "from-emerald-500/10 to-teal-500/10 border-emerald-500/30 text-emerald-700",
  "from-amber-500/10 to-orange-500/10 border-amber-500/30 text-amber-700",
  "from-pink-500/10 to-rose-500/10 border-rose-500/30 text-rose-700",
  "from-violet-500/10 to-purple-500/10 border-purple-500/30 text-purple-700"
];

export default function TrainerSchedulePage() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("grid"); // grid or agenda
  const [selectedDayFilter, setSelectedDayFilter] = useState("All");
  const [selectedClass, setSelectedClass] = useState(null); // For detail modal

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const profileRes = await api.get("/trainers/profile");
      if (profileRes.data?.success && profileRes.data?.data) {
        const trainerData = profileRes.data.data;
        setProfile(trainerData);

        const batchesRes = await api.get(`/trainers/batches/${trainerData.id}`);
        if (batchesRes.data?.success && Array.isArray(batchesRes.data.data)) {
          setBatches(batchesRes.data.data);
        } else if (Array.isArray(batchesRes.data)) {
          setBatches(batchesRes.data);
        } else {
          setBatches([]);
        }
      } else {
        setError("Failed to fetch trainer profile.");
      }
    } catch (err) {
      console.error("Error loading trainer schedule:", err);
      setError(
        err.response?.data?.message || "Failed to load schedule. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getDaysArray = (daysString) => {
    if (!daysString) return [];
    return daysString.split(",").map((d) => d.trim()).filter(Boolean);
  };

  const runsOnDay = (batch, dayName) => {
    const days = getDaysArray(batch.daysOfWeek);
    return days.some(
      (d) =>
        d.toLowerCase() === dayName.toLowerCase() ||
        d.toLowerCase().substring(0, 3) === dayName.toLowerCase().substring(0, 3)
    );
  };

  const getClassesForDay = (dayName) => {
    return batches.filter((batch) => runsOnDay(batch, dayName) && batch.status === "Active");
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const activeBatchesCount = batches.filter((b) => b.status === "Active").length;

  return (
    <div className="space-y-8 pb-12">
      {/* Decorative background gradients */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-20 left-20 w-80 h-80 bg-purple-200/20 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white/40 backdrop-blur-md border border-white/60 p-6 rounded-2xl shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-indigo-600 animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Trainer Dashboard</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            My Timetable & Schedule
          </h1>
          <p className="text-slate-500 text-sm">
            Real-time weekly class timings and batch assignments.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-indigo-600 active:scale-95 transition-all shadow-sm"
            title="Refresh schedule"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>

          <div className="inline-flex rounded-xl border border-slate-200 p-1 bg-white/80 backdrop-blur shadow-sm">
            <button
              onClick={() => setActiveTab("grid")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === "grid"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-150"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              Weekly Grid
            </button>
            <button
              onClick={() => setActiveTab("agenda")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === "agenda"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-150"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              List Agenda
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats Bar */}
      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white/80 backdrop-blur border border-white p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-between group">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Assigned Batches</p>
              <h3 className="text-3xl font-extrabold text-slate-800 tracking-tight">{activeBatchesCount}</h3>
            </div>
            <div className="p-4 bg-indigo-50 text-indigo-600 rounded-xl group-hover:scale-110 transition-transform">
              <GraduationCap size={24} />
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur border border-white p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-between group">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Weekly Classes</p>
              <h3 className="text-3xl font-extrabold text-slate-800 tracking-tight">
                {batches.reduce((acc, curr) => acc + getDaysArray(curr.daysOfWeek).length, 0)}
              </h3>
            </div>
            <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-110 transition-transform">
              <Clock size={24} />
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {loading ? (
        <div className="bg-white/60 backdrop-blur border border-white/85 rounded-2xl flex flex-col items-center justify-center py-24 shadow-sm">
          <RefreshCw className="animate-spin text-indigo-600 mb-4" size={36} />
          <p className="text-slate-600 font-semibold">Generating your timetable view...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-50/50 backdrop-blur border border-rose-100 p-8 rounded-2xl flex items-start gap-4 shadow-sm">
          <div className="p-3 bg-rose-100 text-rose-700 rounded-xl">
            <AlertCircle size={24} />
          </div>
          <div className="space-y-2">
            <h4 className="font-bold text-rose-900 text-lg">Failed to synchronize timetable</h4>
            <p className="text-rose-700 text-sm">{error}</p>
            <button
              onClick={fetchData}
              className="mt-2 px-5 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 active:scale-95 transition-all shadow"
            >
              Try Synchronizing Again
            </button>
          </div>
        </div>
      ) : batches.length === 0 ? (
        <div className="bg-white/60 backdrop-blur border border-white/80 rounded-2xl flex flex-col items-center justify-center py-20 text-center shadow-sm">
          <div className="p-4 bg-slate-100 text-slate-400 rounded-2xl mb-4">
            <Calendar size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-900">No Allocated Classes</h3>
          <p className="text-slate-500 max-w-sm mt-1 text-sm">
            We couldn't find any active courses or batch schedules assigned to your trainer profile.
          </p>
        </div>
      ) : activeTab === "grid" ? (
        /* Weekly Spacious Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DAYS_OF_WEEK_ORDER.map((day, idx) => {
            const dayClasses = getClassesForDay(day);
            const isToday =
              new Date().toLocaleDateString("en-US", { weekday: "long" }) === day;

            return (
              <div
                key={day}
                className={`bg-white/90 backdrop-blur rounded-2xl border transition-all duration-300 hover:shadow-md relative overflow-hidden flex flex-col min-h-[280px] ${
                  isToday
                    ? "border-indigo-500 ring-2 ring-indigo-500/10 shadow-sm"
                    : "border-slate-100"
                }`}
              >
                {/* Visual Accent top ribbon */}
                <div
                  className={`h-1.5 w-full ${
                    isToday ? "bg-gradient-to-r from-indigo-500 to-purple-500" : "bg-slate-100"
                  }`}
                />

                {/* Day Header */}
                <div className="p-4 border-b border-slate-50 flex items-center justify-between bg-slate-50/20">
                  <span className="font-extrabold text-slate-800 text-lg">{day}</span>
                  {isToday && (
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full animate-pulse">
                      Today
                    </span>
                  )}
                </div>

                {/* Class Schedule Cards inside Day Column */}
                <div className="p-4 flex-1 flex flex-col gap-4">
                  {dayClasses.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
                      <p className="text-xs font-semibold text-slate-400">No Class Scheduled</p>
                    </div>
                  ) : (
                    dayClasses.map((cl, cIdx) => {
                      const gradClass = GRADIENTS[cIdx % GRADIENTS.length];
                      return (
                        <div
                          key={cl.id}
                          onClick={() => setSelectedClass(cl)}
                          className={`p-4 rounded-xl border bg-gradient-to-br transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm hover:border-slate-300 cursor-pointer text-left group ${gradClass}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold tracking-wider uppercase opacity-80">
                              {cl.batchCode}
                            </span>
                            <span className="text-[9px] font-bold bg-white/70 px-1.5 py-0.5 rounded border border-current/25 flex items-center gap-1">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block"></span>
                              Active
                            </span>
                          </div>

                          <h4 className="font-bold text-slate-800 text-sm mt-1.5 group-hover:text-indigo-950 transition-colors line-clamp-1">
                            {cl.course?.name || "Special Topic"}
                          </h4>

                          <div className="mt-4 pt-3 border-t border-slate-900/5 space-y-2">
                            <div className="flex items-center gap-2 text-slate-500 text-xs">
                              <Clock size={12} className="flex-shrink-0" />
                              <span className="font-semibold">{cl.timing}</span>
                            </div>
                            <div className="flex items-center justify-between text-slate-500 text-xs">
                              <span className="text-[10px] text-slate-400 font-bold uppercase">Enrollments</span>
                              <div className="flex items-center gap-1 bg-white/50 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                <Users size={10} />
                                <span>{cl._count?.enrollments ?? cl.currentStudents ?? 0}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Agenda Timetable View */
        <div className="space-y-6">
          {/* Day Filters */}
          <div className="bg-white/80 backdrop-blur border border-slate-100 p-4 rounded-2xl shadow-sm flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-slate-500 text-sm">
              <Filter size={16} />
              <span className="font-bold">Filter Timetable:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {["All", ...DAYS_OF_WEEK_ORDER].map((day) => (
                <button
                  key={day}
                  onClick={() => setSelectedDayFilter(day)}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                    selectedDayFilter === day
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-150"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Agenda Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {batches
              .filter((batch) => {
                if (selectedDayFilter === "All") return true;
                return runsOnDay(batch, selectedDayFilter);
              })
              .map((batch, index) => {
                return (
                  <div
                    key={batch.id}
                    onClick={() => setSelectedClass(batch)}
                    className="bg-white border border-slate-150 rounded-2xl p-6 hover:shadow-md transition-all duration-300 hover:border-indigo-200 cursor-pointer group flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50/70 border border-indigo-100 px-2.5 py-0.5 rounded-lg">
                          {batch.batchCode}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                          <span className="text-xs font-bold text-slate-600">{batch.status}</span>
                        </div>
                      </div>

                      <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {batch.course?.name || "Full Stack Web Development"}
                      </h3>
                      <p className="text-sm font-semibold text-slate-400">{batch.name || "Main Batch Section"}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-slate-55">
                      <div className="space-y-1">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Class Days</p>
                        <p className="text-sm font-bold text-slate-800">{batch.daysOfWeek}</p>
                      </div>

                      <div className="space-y-1">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Timing</p>
                        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                          <Clock size={14} className="text-slate-400" />
                          <span>{batch.timing}</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Start Date</p>
                        <p className="text-xs font-bold text-slate-600">
                          {formatDate(batch.startDate)}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">End Date</p>
                        <p className="text-xs font-bold text-slate-600">
                          {formatDate(batch.endDate)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Class Detailed Slide-over Modal */}
      {selectedClass && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-100 transform transition-all animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-slate-50 p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded">
                  {selectedClass.batchCode}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-1">Batch Schedule Details</h3>
              </div>
              <button
                onClick={() => setSelectedClass(null)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Course Name</span>
                <h4 className="text-xl font-extrabold text-slate-900 mt-0.5">
                  {selectedClass.course?.name || "N/A"}
                </h4>
                {selectedClass.course?.description && (
                  <p className="text-slate-500 text-sm mt-1.5 leading-relaxed">{selectedClass.course.description}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Class Timings</span>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                    <Clock size={14} className="text-indigo-500" />
                    <span>{selectedClass.timing}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Scheduled Days</span>
                  <p className="text-sm font-bold text-slate-800">{selectedClass.daysOfWeek}</p>
                </div>

                <div className="space-y-1 mt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Term Duration</span>
                  <p className="text-xs font-bold text-slate-700">
                    {formatDate(selectedClass.startDate)} to {formatDate(selectedClass.endDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 justify-between bg-indigo-50/50 border border-indigo-100 p-4 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-600 text-white rounded-xl">
                    <Users size={18} />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-800 text-sm">Enrolled Students</h5>
                    <p className="text-xs text-slate-500">Currently enrolled in this section</p>
                  </div>
                </div>
                <span className="text-xl font-black text-indigo-700">{selectedClass._count?.enrollments ?? selectedClass.currentStudents ?? 0}</span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedClass(null)}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-sm transition-all shadow-md active:scale-95"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
