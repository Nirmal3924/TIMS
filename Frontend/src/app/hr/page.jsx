"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  UserPlus,
  FileText,
  CheckCircle,
  Clock,
  ArrowUpRight,
  MessageSquare,
  Search,
  Bell,
  Settings,
  GraduationCap,
  Star,
  Activity,
  ShieldCheck,
  AlertCircle,
  BookOpen,
  Calendar,
  Briefcase,
  RefreshCw,
  Layers,
} from "lucide-react";
import Link from "next/link";
import useStudentStore from "@/store/studentStore";
import useCourseStore from "@/store/courseStore";
import useBatchStore from "@/store/batchStore";
import trainerService from "@/services/trainer.service";

export default function HRDashboard() {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { stats: studentStats, fetchStats: fetchStudentStats, students, fetchStudents } = useStudentStore();
  const { stats: courseStats, fetchStats: fetchCourseStats } = useCourseStore();
  const { stats: batchStats, fetchStats: fetchBatchStats } = useBatchStore();
  const [trainers, setTrainers] = useState([]);
  const [loadingTrainers, setLoadingTrainers] = useState(true);

  console.log("HRDashboard render state:", { studentStats, courseStats, batchStats, students, trainers, loadingTrainers });

  useEffect(() => {
    setMounted(true);
    fetchStudentStats();
    fetchCourseStats();
    fetchBatchStats();
    fetchStudents(1, { limit: 5 });
    
    // Fetch real trainers list
    const getTrainers = async () => {
      try {
        const res = await trainerService.getAllTrainers();
        if (res.success) {
          setTrainers(res.data || []);
        }
      } catch (err) {
        console.error("Failed to load trainers for dashboard:", err);
      } finally {
        setLoadingTrainers(false);
      }
    };
    getTrainers();
  }, []);

  // Mock enrollment and feedback data for HR
  const [enrollments] = useState([
    { id: 101, studentName: "Neha Verma", course: "MERN Stack", date: "2026-06-15", status: "Pending" },
    { id: 102, studentName: "Rahul Mehta", course: "Data Science", date: "2026-06-14", status: "Approved" },
    { id: 103, studentName: "Ananya Iyer", course: "UI/UX Design", date: "2026-06-13", status: "Pending" }
  ]);

  const [feedbacks] = useState([
    { id: 201, studentName: "Arjun Patel", course: "MERN Stack", rating: 5, comment: "Excellent teaching methodology!", date: "2026-06-15" },
    { id: 202, studentName: "Sneha Reddy", course: "Data Science", rating: 4, comment: "Good course, more practice examples needed.", date: "2026-06-14" },
    { id: 203, studentName: "Vikram Singh", course: "UI/UX Design", rating: 5, comment: "Best design course I've ever taken!", date: "2026-06-13" }
  ]);

  if (!mounted) return null;

  // Filter students based on search query
  const filteredStudents = (students || []).filter(s => 
    s.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.course?.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 3);

  const filteredTrainers = trainers.filter(t =>
    t.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.specialization?.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 3);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 text-gray-800">
      {/* Header Section */}
      <div className="px-6 py-8 bg-white/70 backdrop-blur-md border-b border-blue-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-wider mb-3">
              <ShieldCheck size={14} />
              HR Portal Active
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              HR Dashboard
            </h1>
            <p className="text-sm font-semibold text-gray-600 mt-2">
              Manage student enrollments, faculty trainers, and course metrics
            </p>
          </div>
          
          {/* Search and Actions */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search students, trainers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition bg-white shadow-sm"
              />
            </div>
            <button className="p-3 rounded-2xl bg-white border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition">
              <Bell size={20} className="text-gray-600" />
            </button>
            <button className="p-3 rounded-2xl bg-white border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition">
              <Settings size={20} className="text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-6 mb-8">
          {/* Total Students */}
          <Link href="/hr/students" className="group">
            <div className="bg-white/85 backdrop-blur-md border border-blue-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
              <div className="flex justify-between items-start mb-4 relative z-10">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Total Students</span>
                <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl text-blue-600 shadow-sm group-hover:shadow-md transition-shadow">
                  <Users size={24} />
                </div>
              </div>
              <div className="relative z-10">
                <h3 className="text-3xl font-black text-gray-900 leading-none">{studentStats?.total ?? 0}</h3>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-emerald-500 text-sm font-bold flex items-center gap-1">
                    <ArrowUpRight size={14} />
                    Active Registry
                  </span>
                </div>
              </div>
            </div>
          </Link>

          {/* Active Students */}
          <Link href="/hr/students" className="group">
            <div className="bg-white/85 backdrop-blur-md border border-emerald-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
              <div className="flex justify-between items-start mb-4 relative z-10">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Active Students</span>
                <div className="p-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl text-emerald-600 shadow-sm group-hover:shadow-md transition-shadow">
                  <CheckCircle size={24} />
                </div>
              </div>
              <div className="relative z-10">
                <h3 className="text-3xl font-black text-gray-900 leading-none">{studentStats?.active ?? 0}</h3>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-emerald-500 text-sm font-bold">Currently Enrolled</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Total Trainers */}
          <Link href="/hr/trainers" className="group">
            <div className="bg-white/85 backdrop-blur-md border border-purple-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
              <div className="flex justify-between items-start mb-4 relative z-10">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Faculty Trainers</span>
                <div className="p-3 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl text-purple-600 shadow-sm group-hover:shadow-md transition-shadow">
                  <Briefcase size={24} />
                </div>
              </div>
              <div className="relative z-10">
                <h3 className="text-3xl font-black text-gray-900 leading-none">{trainers.length}</h3>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-purple-500 text-sm font-bold">Assigned Instructors</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Pending Enrollments */}
          <Link href="/hr/enrollments" className="group">
            <div className="bg-white/85 backdrop-blur-md border border-amber-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
              <div className="flex justify-between items-start mb-4 relative z-10">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Pending Enrollments</span>
                <div className="p-3 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl text-amber-600 shadow-sm group-hover:shadow-md transition-shadow">
                  <Clock size={24} />
                </div>
              </div>
              <div className="relative z-10">
                <h3 className="text-3xl font-black text-gray-900 leading-none">{enrollments.length}</h3>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-amber-500 text-sm font-bold flex items-center gap-1">
                    Action Required
                  </span>
                </div>
              </div>
            </div>
          </Link>

          {/* Total Courses */}
          <Link href="/hr/courses" className="group">
            <div className="bg-white/85 backdrop-blur-md border border-indigo-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
              <div className="flex justify-between items-start mb-4 relative z-10">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Total Courses</span>
                <div className="p-3 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl text-indigo-600 shadow-sm group-hover:shadow-md transition-shadow">
                  <BookOpen size={24} />
                </div>
              </div>
              <div className="relative z-10">
                <h3 className="text-3xl font-black text-gray-900 leading-none">{courseStats?.total ?? 0}</h3>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-indigo-500 text-sm font-bold">Programs Catalog</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Active Courses */}
          <Link href="/hr/courses" className="group">
            <div className="bg-white/85 backdrop-blur-md border border-sky-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-sky-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
              <div className="flex justify-between items-start mb-4 relative z-10">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Active Courses</span>
                <div className="p-3 bg-gradient-to-br from-sky-50 to-blue-50 rounded-2xl text-sky-600 shadow-sm group-hover:shadow-md transition-shadow">
                  <CheckCircle size={24} />
                </div>
              </div>
              <div className="relative z-10">
                <h3 className="text-3xl font-black text-gray-900 leading-none">{courseStats?.active ?? 0}</h3>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-sky-500 text-sm font-bold">Active Catalog</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Total Batches */}
          <Link href="/hr/batches" className="group">
            <div className="bg-white/85 backdrop-blur-md border border-pink-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-pink-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
              <div className="flex justify-between items-start mb-4 relative z-10">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Total Batches</span>
                <div className="p-3 bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl text-pink-600 shadow-sm group-hover:shadow-md transition-shadow">
                  <Layers size={24} />
                </div>
              </div>
              <div className="relative z-10">
                <h3 className="text-3xl font-black text-gray-900 leading-none">{batchStats?.total ?? 0}</h3>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-pink-500 text-sm font-bold">{batchStats?.active ?? 0} Active Cohorts</span>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Section - Students & Trainers */}
          <div className="lg:col-span-2 space-y-8">
            {/* Recent Students */}
            <div className="bg-white/85 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                    <Users size={20} className="text-blue-600" />
                    Recent Students
                  </h3>
                  <p className="text-xs text-gray-500 font-semibold mt-1">Students recently registered in the platform</p>
                </div>
                <Link href="/hr/students" className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-2xl shadow-sm hover:shadow-md transition-all">
                  Manage Students
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="space-y-4">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <div 
                      key={student.id} 
                      className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-100 hover:bg-blue-50/50 hover:border-blue-200 transition-all duration-200 group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-extrabold shadow-lg">
                          {student.fullName?.charAt(0)}
                        </div>
                        <div className="space-y-0.5">
                          <h4 className="text-sm font-bold text-gray-900 group-hover:text-blue-700 transition-colors">{student.fullName}</h4>
                          <p className="text-xs text-gray-600 font-semibold">{student.course} • Batch: {student.batch}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 text-xs font-black uppercase rounded-full border ${
                          student.status === "Active"
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                            : "bg-slate-100 text-slate-500 border-slate-200"
                        }`}>
                          {student.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                    <AlertCircle size={32} className="mb-2" />
                    <span className="text-xs font-semibold">No student records fetched yet.</span>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Trainers */}
            <div className="bg-white/85 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                    <Briefcase size={20} className="text-purple-600" />
                    Recent Trainers
                  </h3>
                  <p className="text-xs text-gray-500 font-semibold mt-1">Faculty instructors currently handling batches</p>
                </div>
                <Link href="/hr/trainers" className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-xs rounded-2xl shadow-sm hover:shadow-md transition-all">
                  Manage Trainers
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="space-y-4">
                {loadingTrainers ? (
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw size={24} className="animate-spin text-purple-600" />
                  </div>
                ) : filteredTrainers.length > 0 ? (
                  filteredTrainers.map((trainer) => (
                    <div 
                      key={trainer.id} 
                      className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-100 hover:bg-purple-50/50 hover:border-purple-200 transition-all duration-200 group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center text-white font-extrabold shadow-lg">
                          {trainer.fullName?.charAt(0)}
                        </div>
                        <div className="space-y-0.5">
                          <h4 className="text-sm font-bold text-gray-900 group-hover:text-purple-700 transition-colors">{trainer.fullName}</h4>
                          <p className="text-xs text-gray-600 font-semibold">{trainer.specialization} • Experience: {trainer.experience} Yrs</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 text-xs font-black uppercase rounded-full border ${
                          trainer.status === "Active"
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                            : "bg-slate-100 text-slate-500 border-slate-200"
                        }`}>
                          {trainer.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                    <AlertCircle size={32} className="mb-2" />
                    <span className="text-xs font-semibold">No trainer records fetched yet.</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Section - Quick Actions */}
          <div className="space-y-8">
            {/* Quick Navigation Grid */}
            <div className="bg-white/85 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-extrabold text-gray-900 mb-4">Quick Navigation</h3>
              <div className="grid grid-cols-1 gap-3">
                <Link href="/hr/students" className="group">
                  <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 hover:from-blue-100 hover:to-indigo-100 transition-all duration-200">
                    <div className="p-2.5 bg-white rounded-xl text-blue-600 shadow-sm">
                      <Users size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-extrabold text-gray-900 group-hover:text-blue-700 transition-colors">Student Management</h4>
                      <p className="text-xs text-gray-600 font-semibold">Add, edit, and filter students</p>
                    </div>
                    <ArrowUpRight size={16} className="text-gray-400 group-hover:text-blue-600 transition-colors" />
                  </div>
                </Link>

                <Link href="/hr/trainers" className="group">
                  <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border border-purple-100 hover:from-purple-100 hover:to-pink-100 transition-all duration-200">
                    <div className="p-2.5 bg-white rounded-xl text-purple-600 shadow-sm">
                      <Briefcase size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-extrabold text-gray-900 group-hover:text-purple-700 transition-colors">Trainer Management</h4>
                      <p className="text-xs text-gray-600 font-semibold">Add, edit, and manage faculty trainers</p>
                    </div>
                    <ArrowUpRight size={16} className="text-gray-400 group-hover:text-purple-600 transition-colors" />
                  </div>
                </Link>

                <Link href="/hr/courses" className="group">
                  <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-100 hover:from-amber-100 hover:to-orange-100 transition-all duration-200">
                    <div className="p-2.5 bg-white rounded-xl text-amber-600 shadow-sm">
                      <BookOpen size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-extrabold text-gray-900 group-hover:text-amber-700 transition-colors">Course Management</h4>
                      <p className="text-xs text-gray-600 font-semibold">Create and manage course programs</p>
                    </div>
                    <ArrowUpRight size={16} className="text-gray-400 group-hover:text-amber-600 transition-colors" />
                  </div>
                </Link>

                <Link href="/hr/batches" className="group">
                  <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border border-purple-100 hover:from-purple-100 hover:to-pink-100 transition-all duration-200">
                    <div className="p-2.5 bg-white rounded-xl text-purple-600 shadow-sm">
                      <Calendar size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-extrabold text-gray-900 group-hover:text-purple-700 transition-colors">Batch Allocation</h4>
                      <p className="text-xs text-gray-600 font-semibold">Assign batches and schedules</p>
                    </div>
                    <ArrowUpRight size={16} className="text-gray-400 group-hover:text-purple-600 transition-colors" />
                  </div>
                </Link>
              </div>
            </div>

            {/* Recent Feedbacks */}
            <div className="bg-white/85 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                    <Star size={20} className="text-purple-600" />
                    Recent Feedbacks
                  </h3>
                  <p className="text-xs text-gray-500 font-semibold mt-1">Latest student reviews</p>
                </div>
              </div>

              <div className="space-y-4">
                {feedbacks.map((feedback) => (
                  <div key={feedback.id} className="p-4 bg-gradient-to-r from-purple-50/50 to-pink-50/50 rounded-2xl border border-purple-100/50">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-bold text-gray-900">{feedback.studentName}</h4>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            size={12} 
                            className={`${i < feedback.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mb-2">{feedback.comment}</p>
                    <p className="text-[10px] text-gray-500 font-semibold">{feedback.course} • {feedback.date}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
