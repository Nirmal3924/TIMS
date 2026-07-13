"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Calendar,
  ClipboardList,
  TrendingUp,
  IndianRupee,
  Play,
  Award,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  ChevronRight,
  User,
  GraduationCap,
  ArrowUpRight,
  Sparkles,
  Search,
  Bell,
  Volume2,
  ChevronLeft,
  XCircle
} from "lucide-react";
import { io } from "socket.io-client";
import useAuthStore from "@/store/authStore";
import studentService from "@/services/student.service";
import api from "@/services/api";

export default function StudentDashboard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const user = useAuthStore((state) => state.user);

  // Dynamic state hooks
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [todayStatus, setTodayStatus] = useState("UNMARKED");
  const [todayCheckIn, setTodayCheckIn] = useState(null);

  useEffect(() => {
    setMounted(true);

    const loadStudentData = async () => {
      try {
        setLoading(true);
        const res = await api.get("/students/dashboard");
        if (res.data?.success || res.data) {
          setDashboardData(res.data);
        }
      } catch (err) {
        console.error("Error fetching student dashboard context:", err);
      } finally {
        setLoading(false);
      }
    };

    loadStudentData();
  }, [user]);

  // Sync today's attendance state from fetched dashboard data
  useEffect(() => {
    if (dashboardData?.attendance) {
      setTodayStatus(dashboardData.attendance.todayStatus || "UNMARKED");
      setTodayCheckIn(dashboardData.attendance.todayCheckIn || null);
    }
  }, [dashboardData]);

  // Socket.io Real-Time Synchronization
  useEffect(() => {
    const batchId = dashboardData?.student?.batchId;
    const studentId = dashboardData?.student?.id;
    
    if (!batchId || !studentId) return;

    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
    const socketHost = apiBaseUrl.replace("/api/v1", "");
    const socket = io(socketHost);

    socket.emit("join_batch", batchId);

    // Socket listeners for attendance events
    socket.on("attendance_updated", (data) => {
      const studentRecord = data.records?.find(r => r.studentId === studentId);
      if (studentRecord) {
        setTodayStatus(studentRecord.status);
        setTodayCheckIn(studentRecord.checkInTime);
      }
    });

    socket.on("student_attendance_changed", (data) => {
      if (data.studentId === studentId) {
        setTodayStatus(data.status);
        if (data.record?.checkInTime) {
          setTodayCheckIn(data.record.checkInTime);
        }
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [dashboardData?.student?.batchId, dashboardData?.student?.id]);

  if (!mounted) return null;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-650"></div>
      </div>
    );
  }



  const displayProjects = dashboardData?.projects?.list || [];

  return (
    <div className="space-y-8 pb-12 relative text-gray-800 antialiased text-left">
      
      {/* Welcome Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-pink-100/60 via-yellow-100/40 to-indigo-100/50 p-6 md:p-8 border border-white/60 shadow-sm backdrop-blur-md">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 text-[10px] font-bold text-indigo-600 border border-indigo-100/40 shadow-sm uppercase tracking-wider mb-3.5">
            <Sparkles size={11} className="animate-spin duration-1000" />
            Learning Active
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
            Welcome back, {dashboardData?.student?.fullName || user?.name || ""} 👋
          </h1>
          <p className="mt-2 text-xs md:text-sm font-semibold text-gray-600 leading-relaxed">
            Keep learning and building your future. You have assignments due this week and physical laboratory sessions scheduled.
          </p>
        </div>
        
        {/* Abstract pastel decorations */}
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-yellow-200/20 blur-3xl" />
        <div className="absolute right-1/4 bottom-0 -mb-12 w-48 h-48 rounded-full bg-pink-200/20 blur-2xl" />
      </div>

      {/* Top Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {/* Enrolled Courses */}
        <div className="bg-white/80 backdrop-blur-md border border-indigo-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider">Courses</span>
            <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
              <BookOpen size={16} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">
              {String(dashboardData?.courses?.total || 0).padStart(2, '0')}
            </h3>
            <p className="text-[10px] text-gray-500 font-bold mt-1.5 flex items-center gap-1">
              <span className="text-emerald-500">{dashboardData?.courses?.total || 0} active</span> • Classroom
            </p>
          </div>
        </div>

        {/* Attendance Percentage */}
        <div className="bg-white/80 backdrop-blur-md border border-emerald-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider">Attendance</span>
            <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
              <Calendar size={16} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">
              {dashboardData?.attendance?.percentage !== undefined ? dashboardData.attendance.percentage : 0}%
            </h3>
            <p className="text-[10px] text-gray-500 font-bold mt-1.5 flex items-center gap-1">
              <span className="text-emerald-500">Regular</span> classroom presence
            </p>
          </div>
        </div>

        {/* Pending Assignments */}
        <div className="bg-white/80 backdrop-blur-md border border-pink-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-pink-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider">Pending Projects</span>
            <div className="p-2 bg-pink-50 rounded-xl text-pink-600">
              <ClipboardList size={16} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">
              {dashboardData?.projects?.pending !== undefined ? String(dashboardData.projects.pending).padStart(2, '0') : "00"}
            </h3>
            <p className="text-[10px] text-rose-500 font-black mt-1.5 flex items-center gap-1">
              <AlertCircle size={10} /> Needs Submission
            </p>
          </div>
        </div>

        {/* Overall Certificates */}
        <div className="bg-white/80 backdrop-blur-md border border-yellow-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider">Certificates</span>
            <div className="p-2 bg-yellow-50 rounded-xl text-yellow-600">
              <Award size={16} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">{dashboardData?.certificates?.earned ?? 0}</h3>
            <p className="text-[10px] text-gray-400 font-bold mt-1.5">Earned certificates</p>
          </div>
        </div>

        {/* Due Fees */}
        <div
          onClick={() => router.push("/student/fees")}
          className="bg-white/80 backdrop-blur-md border border-rose-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition duration-300 relative overflow-hidden group cursor-pointer"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider">Due Fees</span>
            <div className="p-2 bg-rose-50 rounded-xl text-rose-600">
              <IndianRupee size={16} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">
              ₹{dashboardData?.fees?.pendingAmount !== undefined ? dashboardData.fees.pendingAmount.toLocaleString("en-IN") : "0"}
            </h3>
            <p className="text-[10px] text-gray-400 font-bold mt-1.5">
              Pending Installment
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Continue Learning Large Card */}
          <div className="bg-white/85 backdrop-blur-md border border-white/60 rounded-3xl p-6 md:p-8 shadow-sm hover:shadow-md transition relative overflow-hidden group">
            <div className="absolute right-0 top-0 -mt-10 -mr-10 w-44 h-44 rounded-full bg-indigo-100/20 group-hover:scale-110 transition duration-300" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-4 flex-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-50 text-[10px] font-bold text-indigo-600 border border-indigo-100">
                  CURRENT COURSE
                </div>
                <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 leading-tight">
                  {dashboardData?.currentCourse?.title || ""}
                </h2>
                
                {/* Progress Detail */}
                <div className="space-y-2 max-w-md">
                  <div className="flex justify-between text-xs font-semibold text-gray-600">
                    <span>{dashboardData?.currentCourse?.currentModule || ""}</span>
                    <span>{dashboardData?.currentCourse?.progress || 0}% Complete</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-gradient-to-r from-indigo-500 via-pink-400 to-yellow-400 h-2 rounded-full transition-all duration-500" style={{ width: `${dashboardData?.currentCourse?.progress || 0}%` }} />
                  </div>
                </div>
                
                <p className="text-xs text-gray-400 font-medium">
                  Next up: Redux Toolkit Slices & Actions (18 mins)
                </p>
              </div>

              <div className="flex-shrink-0">
                <button
                  onClick={() => router.push("/student/courses")}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-4 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-600 hover:opacity-95 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-indigo-100 hover:shadow-xl hover:-translate-y-0.5 transition duration-200 group/btn"
                >
                  <Play size={14} fill="currentColor" className="group-hover/btn:scale-110 transition duration-200" />
                  Resume Learning
                </button>
              </div>
            </div>
          </div>

          {/* Learning Journey Timeline */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm">
            <h3 className="text-base font-extrabold text-gray-900 mb-6 flex items-center gap-2">
              <Sparkles size={16} className="text-pink-500" />
              Your Learning Journey
            </h3>
            
            {/* Horizontal Timeline Steps */}
            <div className="relative">
              {/* Connector line */}
              <div className="absolute top-4 left-4 right-4 h-1 bg-gray-100 -z-10 hidden md:block" />
              
              <div className="grid grid-cols-2 md:grid-cols-6 gap-6 md:gap-2 text-center">
                {/* Step 1 */}
                <div className="flex flex-col items-center space-y-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 border-2 border-emerald-500 flex items-center justify-center text-emerald-600 shadow-sm">
                    <CheckCircle size={14} fill="currentColor" className="text-white" />
                  </div>
                  <h4 className="text-[11px] font-black text-gray-800 leading-none">Enrolled</h4>
                  <span className="text-[9px] text-gray-400 font-bold">Jan 10, 2026</span>
                </div>

                {/* Step 2 */}
                <div className="flex flex-col items-center space-y-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 border-2 border-emerald-500 flex items-center justify-center text-emerald-600 shadow-sm">
                    <CheckCircle size={14} fill="currentColor" className="text-white" />
                  </div>
                  <h4 className="text-[11px] font-black text-gray-800 leading-none">Course Started</h4>
                  <span className="text-[9px] text-gray-400 font-bold">Jan 15, 2026</span>
                </div>

                {/* Step 3 */}
                <div className="flex flex-col items-center space-y-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 border-2 border-emerald-500 flex items-center justify-center text-emerald-600 shadow-sm">
                    <CheckCircle size={14} fill="currentColor" className="text-white" />
                  </div>
                  <h4 className="text-[11px] font-black text-gray-800 leading-none">Assignments</h4>
                  <span className="text-[9px] text-gray-400 font-bold">12 Submitted</span>
                </div>

                {/* Step 4 */}
                <div className="flex flex-col items-center space-y-2.5">
                  <div className="w-8 h-8 rounded-full bg-indigo-50 border-2 border-indigo-500 flex items-center justify-center text-indigo-600 shadow-sm relative">
                    <span className="absolute inset-0 rounded-full bg-indigo-400/20 animate-ping" />
                    <Clock size={12} className="text-indigo-600" />
                  </div>
                  <h4 className="text-[11px] font-black text-indigo-600 leading-none">Mid Test</h4>
                  <span className="text-[9px] text-indigo-500 font-bold">In Progress</span>
                </div>

                {/* Step 5 */}
                <div className="flex flex-col items-center space-y-2.5 opacity-55">
                  <div className="w-8 h-8 rounded-full bg-gray-50 border-2 border-gray-200 flex items-center justify-center text-gray-400">
                    <FileText size={12} />
                  </div>
                  <h4 className="text-[11px] font-bold text-gray-600 leading-none">Project</h4>
                  <span className="text-[9px] text-gray-400 font-bold">Pending</span>
                </div>

                {/* Step 6 */}
                <div className="flex flex-col items-center space-y-2.5 opacity-55">
                  <div className="w-8 h-8 rounded-full bg-gray-50 border-2 border-gray-200 flex items-center justify-center text-gray-400">
                    <Award size={12} />
                  </div>
                  <h4 className="text-[11px] font-bold text-gray-600 leading-none">Certificate</h4>
                  <span className="text-[9px] text-gray-400 font-bold">Pending</span>
                </div>
              </div>
            </div>
          </div>

          {/* Grid for: Recent Assignments & Quiz Results */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Recent Assignments */}
            <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between text-left">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center justify-between">
                  <span>Recent Assignments</span>
                  <span className="text-[10px] text-indigo-500 font-bold hover:underline cursor-pointer">View All</span>
                </h3>
                
                <div className="space-y-4">
                  {displayProjects.map((p, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50/75 rounded-2xl border border-gray-100/50 hover:bg-gray-50 transition">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-pink-50 rounded-xl text-pink-600">
                          <FileText size={16} />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-gray-800 leading-tight truncate w-36">{p.title}</h4>
                          <span className="text-[10px] text-gray-400 font-bold">{p.course || "Classroom Project"}</span>
                        </div>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-black border ${p.status === "PENDING" ? "bg-pink-50 text-pink-600 border-pink-100" : "bg-emerald-50 text-emerald-600 border-emerald-100"}`}>
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Quiz Results */}
            <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm text-left">
              <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center justify-between">
                <span>Recent Quiz Results</span>
                <span className="text-[10px] text-indigo-500 font-bold hover:underline cursor-pointer">View Details</span>
              </h3>
              
              <div className="space-y-4">
                {/* Quiz 1 */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-gray-800">
                    <span>JavaScript ES6+ Concepts</span>
                    <span className="text-emerald-600">92/100 (A+)</span>
                  </div>
                  <div className="w-full bg-gray-50 rounded-full h-1.5 border border-gray-100">
                    <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: "92%" }} />
                  </div>
                </div>

                {/* Quiz 2 */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-gray-800">
                    <span>Tailwind CSS Layouts</span>
                    <span className="text-indigo-600">84/100 (A)</span>
                  </div>
                  <div className="w-full bg-gray-50 rounded-full h-1.5 border border-gray-100">
                    <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: "84%" }} />
                  </div>
                </div>

                {/* Quiz 3 */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-gray-800">
                    <span>CSS Grid & Flexbox</span>
                    <span className="text-yellow-600">75/100 (B)</span>
                  </div>
                  <div className="w-full bg-gray-50 rounded-full h-1.5 border border-gray-100">
                    <div className="bg-yellow-500 h-1.5 rounded-full" style={{ width: "75%" }} />
                  </div>
                </div>
              </div>
            </div>

          </div>
          
        </div>

        {/* Right 1 Column */}
        <div className="space-y-8">
          
          {/* Attendance Overview Gauge */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm text-center">
            <h3 className="text-sm font-extrabold text-gray-900 text-left mb-6">Attendance Overview</h3>
            
            <div className="relative inline-flex items-center justify-center mb-4">
              <svg className="w-36 h-36 transform -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r="60"
                  className="stroke-gray-100"
                  strokeWidth="10"
                  fill="transparent"
                />
                <circle
                  cx="72"
                  cy="72"
                  r="60"
                  className="stroke-emerald-500 transition-all duration-1000"
                  strokeWidth="10"
                  strokeDasharray={376.8}
                  strokeDashoffset={376.8 - (376.8 * (dashboardData?.attendance?.percentage || 0)) / 100}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-gray-900">
                  {dashboardData?.attendance?.percentage !== undefined ? dashboardData.attendance.percentage : 0}%
                </span>
                <span className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">Present</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-gray-50 pt-4 mt-2">
              <div className="text-left">
                <span className="text-[10px] text-gray-400 font-bold block leading-none uppercase">Present Days</span>
                <span className="text-base font-black text-gray-800 block mt-1.5">
                  {dashboardData?.attendance?.present !== undefined ? dashboardData.attendance.present : 0} Days
                </span>
              </div>
              <div className="text-left border-l border-gray-50 pl-4">
                <span className="text-[10px] text-gray-400 font-bold block leading-none uppercase">Absent Days</span>
                <span className="text-base font-black text-gray-505 block mt-1.5">
                  {dashboardData?.attendance?.absent !== undefined ? dashboardData.attendance.absent : 0} Days
                </span>
              </div>
            </div>
          </div>

          {/* Today's Attendance Status Widget */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm relative overflow-hidden group text-left">
            <h3 className="text-sm font-extrabold text-gray-900 mb-4">Today's Attendance</h3>
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-2xl ${
                todayStatus === 'PRESENT' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                todayStatus === 'LATE' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                todayStatus === 'ABSENT' ? 'bg-rose-50 text-rose-650 border border-rose-100' :
                'bg-gray-50 text-gray-400 border border-gray-100'
              }`}>
                {todayStatus === 'PRESENT' && <CheckCircle size={24} />}
                {todayStatus === 'LATE' && <Clock size={24} />}
                {todayStatus === 'ABSENT' && <XCircle size={24} />}
                {todayStatus === 'UNMARKED' && <AlertCircle size={24} />}
              </div>
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Status</span>
                <span className={`text-base font-black ${
                  todayStatus === 'PRESENT' ? 'text-emerald-600' :
                  todayStatus === 'LATE' ? 'text-amber-500' :
                  todayStatus === 'ABSENT' ? 'text-rose-600' :
                  'text-gray-500'
                }`}>
                  {todayStatus === 'PRESENT' ? 'Present' :
                   todayStatus === 'LATE' ? 'Late' :
                   todayStatus === 'ABSENT' ? 'Absent' :
                   'Not Marked Yet'}
                </span>
                {todayCheckIn && (
                  <span className="text-[9px] text-gray-400 font-bold block mt-0.5">
                    Checked in at: {new Date(todayCheckIn).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Today's Classes timeline */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-5 flex items-center justify-between">
              <span>Today's Classes</span>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-[9px] font-black text-emerald-600 border border-emerald-100">
                Active Batch
              </span>
            </h3>

            <div className="space-y-5 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[1.5px] before:bg-gray-100 text-left">
              
              {/* Class 1 (Upcoming) */}
              <div className="relative pl-7 group">
                <div className="absolute left-1.5 top-1.5 w-3.5 h-3.5 rounded-full bg-indigo-500 border-2 border-white shadow-sm ring-4 ring-indigo-50 transition group-hover:scale-110" />
                <div className="space-y-1.5">
                  <span className="text-[9px] text-indigo-600 font-black tracking-wider uppercase bg-indigo-50 px-1.5 py-0.5 rounded">
                    Starts in 45m
                  </span>
                  <h4 className="text-xs font-black text-gray-800 leading-tight">Advanced React Concepts</h4>
                  <p className="text-[10px] text-gray-400 font-bold flex items-center gap-1">
                    Trainer: <span className="text-gray-600">{dashboardData?.student?.trainerName || ""}</span> • Room 402
                  </p>
                  <p className="text-[10px] text-gray-505 font-extrabold">10:30 AM - 12:30 PM</p>
                </div>
              </div>

              {/* Class 2 (Later today) */}
              <div className="relative pl-7 group">
                <div className="absolute left-2.5 top-1.5 w-1.5 h-1.5 rounded-full bg-gray-400 border border-white shadow-sm transition group-hover:scale-110" />
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-gray-700 leading-tight">MERN Stack Lab Practicals</h4>
                  <p className="text-[10px] text-gray-400 font-bold flex items-center gap-1">
                    Trainer: <span className="text-gray-600">Vikas Kumar</span> • Lab 3
                  </p>
                  <p className="text-[10px] text-gray-500 font-bold">02:00 PM - 04:30 PM</p>
                </div>
              </div>

            </div>
          </div>

          {/* My Batch Info Card */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center gap-2">
              <GraduationCap size={16} className="text-yellow-500" />
              My Batch Information
            </h3>

            <div className="space-y-4 text-left">
              <div className="p-3 bg-gradient-to-br from-yellow-50/50 to-amber-50/50 border border-yellow-100/50 rounded-2xl">
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Batch Name</span>
                    <span className="text-xs font-black text-gray-800 block mt-1.5">
                      {dashboardData?.student?.batch || ""}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Trainer</span>
                    <span className="text-xs font-black text-gray-800 block mt-1.5">
                      {dashboardData?.student?.trainerName || ""}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Timing</span>
                    <span className="text-xs font-black text-gray-800 block mt-1.5">10:30 - 12:30</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Room</span>
                    <span className="text-xs font-black text-gray-800 block mt-1.5">Room 402</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-4 text-left">Quick Actions</h3>
            
            <div className="grid grid-cols-2 gap-3.5">
              <button className="flex flex-col items-start p-3 bg-pink-50/40 hover:bg-pink-50 border border-pink-100/30 rounded-2xl transition duration-200 text-left group">
                <div className="p-2 bg-white rounded-xl text-pink-500 shadow-sm mb-3">
                  <ClipboardList size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 flex items-center gap-1 group-hover:text-pink-600 transition">
                  Upload Task
                  <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition" />
                </span>
              </button>

              <button className="flex flex-col items-start p-3 bg-yellow-50/40 hover:bg-yellow-50 border border-yellow-100/30 rounded-2xl transition duration-200 text-left group">
                <div className="p-2 bg-white rounded-xl text-yellow-500 shadow-sm mb-3">
                  <BookOpen size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 flex items-center gap-1 group-hover:text-yellow-600 transition">
                  Study Material
                  <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition" />
                </span>
              </button>

              <button
                onClick={() => router.push("/student/fees")}
                className="flex flex-col items-start p-3 bg-emerald-50/40 hover:bg-emerald-50 border border-emerald-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-emerald-500 shadow-sm mb-3">
                  <IndianRupee size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 flex items-center gap-1 group-hover:text-emerald-600 transition">
                  Pay Fees
                  <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition" />
                </span>
              </button>

              <button
                onClick={() => router.push("/student/certificates")}
                className="flex flex-col items-start p-3 bg-indigo-50/40 hover:bg-indigo-50 border border-indigo-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-indigo-500 shadow-sm mb-3">
                  <Award size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 flex items-center gap-1 group-hover:text-indigo-600 transition">
                  Get Certificate
                  <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition" />
                </span>
              </button>
            </div>
          </div>

          {/* Announcements section */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center gap-2 text-left">
              <Volume2 size={16} className="text-pink-500 animate-bounce" />
              Latest Announcements
            </h3>

            <div className="space-y-4 text-left">
              <div className="p-3 bg-gradient-to-r from-pink-50/60 to-indigo-50/60 border border-indigo-100/20 rounded-2xl">
                <h4 className="text-xs font-black text-gray-800 leading-tight">Weekly Hackathon Registration</h4>
                <p className="text-[10px] text-gray-500 mt-1 leading-normal">
                  Registration closes tonight at 11:59 PM. Winner gets a special gift voucher!
                </p>
                <span className="text-[8px] text-indigo-500 font-extrabold uppercase mt-2.5 block">Posted 2 hours ago</span>
              </div>

              <div className="p-3 bg-gray-50 border border-gray-100 rounded-2xl">
                <h4 className="text-xs font-bold text-gray-800 leading-tight">Mid-Term Assessments</h4>
                <p className="text-[10px] text-gray-500 mt-1 leading-normal">
                  The exams start next Monday. Make sure all your assignments are submitted beforehand.
                </p>
                <span className="text-[8px] text-gray-400 font-bold uppercase mt-2.5 block">Posted 1 day ago</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
