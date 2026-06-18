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
  LayoutDashboard,
  GraduationCap,
  BriefcaseBusiness,
  Star,
  Activity,
  ShieldCheck,
  Filter
} from "lucide-react";
import Link from "next/link";

export default function HRDashboard() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");

  // Mock data for the dashboard
  const [stats, setStats] = useState({
    totalTrainers: 12,
    pendingEnrollments: 24,
    recentFeedbacks: 89,
    activeStudents: 156
  });

  const [recentTrainers, setRecentTrainers] = useState([
    { id: 1, name: "Rajesh Kumar", specialization: "Full Stack Development", students: 32, status: "Active" },
    { id: 2, name: "Priya Singh", specialization: "Data Science", students: 28, status: "Active" },
    { id: 3, name: "Amit Sharma", specialization: "UI/UX Design", students: 18, status: "Active" }
  ]);

  const [enrollments, setEnrollments] = useState([
    { id: 101, studentName: "Neha Verma", course: "MERN Stack", trainer: "Rajesh Kumar", date: "2026-06-15", status: "Pending" },
    { id: 102, studentName: "Rahul Mehta", course: "Data Science", trainer: "Priya Singh", date: "2026-06-14", status: "Approved" },
    { id: 103, studentName: "Ananya Iyer", course: "UI/UX Design", trainer: "Amit Sharma", date: "2026-06-13", status: "Pending" }
  ]);

  const [feedbacks, setFeedbacks] = useState([
    { id: 201, studentName: "Arjun Patel", course: "MERN Stack", rating: 5, comment: "Excellent teaching methodology!", date: "2026-06-15" },
    { id: 202, studentName: "Sneha Reddy", course: "Data Science", rating: 4, comment: "Good course, more practice examples needed.", date: "2026-06-14" },
    { id: 203, studentName: "Vikram Singh", course: "UI/UX Design", rating: 5, comment: "Best design course I've ever taken!", date: "2026-06-13" }
  ]);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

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
              Manage trainers, enrollments, and feedback efficiently
            </p>
          </div>
          
          {/* Search and Actions */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search trainers, students..."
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Trainers */}
          <Link href="/hr/trainers" className="group">
            <div className="bg-white/85 backdrop-blur-md border border-blue-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
              <div className="flex justify-between items-start mb-4 relative z-10">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Total Trainers</span>
                <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl text-blue-600 shadow-sm group-hover:shadow-md transition-shadow">
                  <BriefcaseBusiness size={24} />
                </div>
              </div>
              <div className="relative z-10">
                <h3 className="text-3xl font-black text-gray-900 leading-none">{stats.totalTrainers}</h3>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-emerald-500 text-sm font-bold flex items-center gap-1">
                    <ArrowUpRight size={14} />
                    12%
                  </span>
                  <span className="text-xs text-gray-500 font-semibold">vs last month</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Pending Enrollments */}
          <Link href="/hr/enrollments" className="group">
            <div className="bg-white/85 backdrop-blur-md border border-amber-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
              <div className="flex justify-between items-start mb-4 relative z-10">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Pending Enrollments</span>
                <div className="p-3 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl text-amber-600 shadow-sm group-hover:shadow-md transition-shadow">
                  <UserPlus size={24} />
                </div>
              </div>
              <div className="relative z-10">
                <h3 className="text-3xl font-black text-gray-900 leading-none">{stats.pendingEnrollments}</h3>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-amber-500 text-sm font-bold flex items-center gap-1">
                    <Clock size={14} />
                    Action Required
                  </span>
                </div>
              </div>
            </div>
          </Link>

          {/* Recent Feedbacks */}
          <Link href="/hr/feedbacks" className="group">
            <div className="bg-white/85 backdrop-blur-md border border-purple-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-full group-hover:scale-110 transition-transform duration-300" />
              <div className="flex justify-between items-start mb-4 relative z-10">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Recent Feedbacks</span>
                <div className="p-3 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl text-purple-600 shadow-sm group-hover:shadow-md transition-shadow">
                  <Star size={24} />
                </div>
              </div>
              <div className="relative z-10">
                <h3 className="text-3xl font-black text-gray-900 leading-none">{stats.recentFeedbacks}</h3>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-purple-500 text-sm font-bold flex items-center gap-1">
                    <Activity size={14} />
                    +8 this week
                  </span>
                </div>
              </div>
            </div>
          </Link>

          {/* Active Students */}
          <div className="bg-white/85 backdrop-blur-md border border-emerald-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full transition-transform duration-300" />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Active Students</span>
              <div className="p-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl text-emerald-600 shadow-sm transition-shadow">
                <GraduationCap size={24} />
              </div>
            </div>
            <div className="relative z-10">
              <h3 className="text-3xl font-black text-gray-900 leading-none">{stats.activeStudents}</h3>
              <div className="flex items-center gap-2 mt-3">
                <span className="text-emerald-500 text-sm font-bold flex items-center gap-1">
                  <CheckCircle size={14} />
                  All Active
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Section - Trainers & Enrollments */}
          <div className="lg:col-span-2 space-y-8">
            {/* Recent Trainers */}
            <div className="bg-white/85 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                    <BriefcaseBusiness size={20} className="text-blue-600" />
                    Recent Trainers
                  </h3>
                  <p className="text-xs text-gray-500 font-semibold mt-1">Active trainers currently managing batches</p>
                </div>
                <Link href="/hr/trainers" className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-2xl shadow-sm hover:shadow-md transition-all">
                  View All Trainers
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="space-y-4">
                {recentTrainers.map((trainer) => (
                  <Link 
                    key={trainer.id} 
                    href={`/hr/trainers/${trainer.id}`}
                    className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-100 hover:bg-blue-50/50 hover:border-blue-200 transition-all duration-200 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-extrabold shadow-lg">
                        {trainer.name.charAt(0)}
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-sm font-bold text-gray-900 group-hover:text-blue-700 transition-colors">{trainer.name}</h4>
                        <p className="text-xs text-gray-600 font-semibold">{trainer.specialization}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-xs text-gray-500 font-semibold">Students</p>
                        <p className="text-sm font-extrabold text-gray-900">{trainer.students}</p>
                      </div>
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-black uppercase rounded-full border border-emerald-100">
                        {trainer.status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent Enrollments */}
            <div className="bg-white/85 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                    <FileText size={20} className="text-amber-600" />
                    Recent Enrollments
                  </h3>
                  <p className="text-xs text-gray-500 font-semibold mt-1">Pending and approved student enrollments</p>
                </div>
                <Link href="/hr/enrollments" className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs rounded-2xl shadow-sm hover:shadow-md transition-all">
                  View All Enrollments
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-xs font-bold text-gray-500 uppercase tracking-wider pb-3 text-left">Student</th>
                      <th className="text-xs font-bold text-gray-500 uppercase tracking-wider pb-3 text-left">Course</th>
                      <th className="text-xs font-bold text-gray-500 uppercase tracking-wider pb-3 text-left">Trainer</th>
                      <th className="text-xs font-bold text-gray-500 uppercase tracking-wider pb-3 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {enrollments.map((enrollment) => (
                      <tr key={enrollment.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 text-sm font-semibold text-gray-800">{enrollment.studentName}</td>
                        <td className="py-4 text-sm text-gray-600">{enrollment.course}</td>
                        <td className="py-4 text-sm text-gray-600">{enrollment.trainer}</td>
                        <td className="py-4">
                          <span className={`px-3 py-1 text-xs font-black uppercase rounded-full border ${
                            enrollment.status === "Approved" 
                              ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                              : "bg-amber-50 text-amber-600 border-amber-100"
                          }`}>
                            {enrollment.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Section - Feedback & Quick Actions */}
          <div className="space-y-8">
            {/* Quick Navigation Grid */}
            <div className="bg-white/85 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-extrabold text-gray-900 mb-4">Quick Navigation</h3>
              <div className="grid grid-cols-1 gap-3">
                <Link href="/hr/trainers" className="group">
                  <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 hover:from-blue-100 hover:to-indigo-100 transition-all duration-200">
                    <div className="p-2.5 bg-white rounded-xl text-blue-600 shadow-sm">
                      <BriefcaseBusiness size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-extrabold text-gray-900 group-hover:text-blue-700 transition-colors">Trainer Management</h4>
                      <p className="text-xs text-gray-600 font-semibold">Add, edit, and manage trainers</p>
                    </div>
                    <ArrowUpRight size={16} className="text-gray-400 group-hover:text-blue-600 transition-colors" />
                  </div>
                </Link>

                <Link href="/hr/enrollments" className="group">
                  <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-100 hover:from-amber-100 hover:to-orange-100 transition-all duration-200">
                    <div className="p-2.5 bg-white rounded-xl text-amber-600 shadow-sm">
                      <UserPlus size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-extrabold text-gray-900 group-hover:text-amber-700 transition-colors">Enrollment Management</h4>
                      <p className="text-xs text-gray-600 font-semibold">Approve and track enrollments</p>
                    </div>
                    <ArrowUpRight size={16} className="text-gray-400 group-hover:text-amber-600 transition-colors" />
                  </div>
                </Link>

                <Link href="/hr/feedbacks" className="group">
                  <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border border-purple-100 hover:from-purple-100 hover:to-pink-100 transition-all duration-200">
                    <div className="p-2.5 bg-white rounded-xl text-purple-600 shadow-sm">
                      <MessageSquare size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-extrabold text-gray-900 group-hover:text-purple-700 transition-colors">Feedback System</h4>
                      <p className="text-xs text-gray-600 font-semibold">Review student feedbacks</p>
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
                <Link href="/hr/feedbacks" className="inline-flex items-center gap-1 text-xs font-extrabold text-purple-600 hover:text-purple-700 transition-colors">
                  View All
                  <ArrowUpRight size={12} />
                </Link>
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
                    <p className="text-xs text-gray-600 mb-2 line-clamp-2">{feedback.comment}</p>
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
