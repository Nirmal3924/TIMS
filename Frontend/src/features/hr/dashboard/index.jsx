"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  CheckCircle,
  Clock,
  GraduationCap,
  Star,
  BookOpen,
  Calendar,
  Briefcase,
  Layers,
  FileText
} from "lucide-react";
import Link from "next/link";
import axios from "axios";
import dynamic from "next/dynamic";
import { getAuthToken } from "@/services/api";
import useStudentStore from "@/store/studentStore";
import useCourseStore from "@/store/courseStore";
import useBatchStore from "@/store/batchStore";
import useDocumentStore from "@/store/documentStore";
import trainerService from "@/services/trainer.service";
import hrService from "@/services/hr.service";
import DashboardHeader from "@/shared/components/dashboard/DashboardHeader";
import DashboardStats from "@/shared/components/dashboard/DashboardStats";
import StatCard from "@/shared/components/dashboard/StatCard";
import DashboardTable from "@/shared/components/dashboard/DashboardTable";
import ActivityFeed from "@/shared/components/dashboard/ActivityFeed";
import QuickActions from "@/shared/components/dashboard/QuickActions";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function HRDashboard() {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { stats: studentStats, fetchStats: fetchStudentStats, students, fetchStudents } = useStudentStore();
  const { stats: courseStats, fetchStats: fetchCourseStats } = useCourseStore();
  const { stats: batchStats, fetchStats: fetchBatchStats } = useBatchStore();
  const { stats: documentStats, fetchStats: fetchDocumentStats } = useDocumentStore();
  const [trainers, setTrainers] = useState([]);
  const [loadingTrainers, setLoadingTrainers] = useState(true);
  const [activities, setActivities] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);
  const [hrStats, setHrStats] = useState(null);
  const [pendingEnrollmentsCount, setPendingEnrollmentsCount] = useState(0);
  const [feedbacks, setFeedbacks] = useState([]);

  useEffect(() => {
    setMounted(true);
    fetchStudentStats();
    fetchCourseStats();
    fetchBatchStats();
    fetchDocumentStats();
    fetchStudents(1, { limit: 5 });
    loadOverview();
    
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

    const getHRDashboardData = async () => {
      try {
        const res = await hrService.getHRDashboardSummary();
        if (res.success) {
          setHrStats(res.data);
        }
      } catch (err) {
        console.error("Failed to load HR stats summary:", err);
      }
    };

    const getPendingEnrollments = async () => {
      try {
        const res = await hrService.getAllEnrollments({ status: "Pending" });
        if (res.success) {
          setPendingEnrollmentsCount(res.data?.length || 0);
        }
      } catch (err) {
        console.error("Failed to load pending enrollments:", err);
      }
    };

    const getFeedbacksData = async () => {
      try {
        const res = await hrService.getAllFeedbacks();
        if (res.success && res.data) {
          const mapped = res.data.map(fb => ({
            id: fb.id,
            studentName: fb.student?.fullName || "Anonymous Student",
            course: fb.course?.name || "General Training",
            rating: fb.rating,
            comment: fb.comment,
            date: fb.createdAt
          }));
          setFeedbacks(mapped.slice(0, 3));
        }
      } catch (err) {
        console.error("Failed to load feedbacks:", err);
      }
    };

    getTrainers();
    getHRDashboardData();
    getPendingEnrollments();
    getFeedbacksData();
  }, []);

  const loadOverview = async () => {
    setLoadingActivity(true);
    try {
      const token = getAuthToken();
      if (!token) return;
      const res = await axios.get("http://localhost:5000/api/v1/dashboard/overview", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setActivities(res.data.data.recentActivity || []);
      }
    } catch (err) {
      console.error("Failed to load activities:", err);
    } finally {
      setLoadingActivity(false);
    }
  };

  if (!mounted) return null;

  const filteredStudents = (students || []).filter(s => 
    s.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.course?.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 3);

  const filteredTrainers = trainers.filter(t =>
    t.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.specialization?.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 3);

  const quickNavActions = [
    {
      href: "/hr/students",
      icon: Users,
      title: "Student Management",
      description: "Add, edit, and filter students",
      color: "blue"
    },
    {
      href: "/hr/trainers",
      icon: Briefcase,
      title: "Trainer Management",
      description: "Manage faculty trainers",
      color: "purple"
    },
    {
      href: "/hr/courses",
      icon: BookOpen,
      title: "Course Management",
      description: "Create and manage course programs",
      color: "amber"
    },
    {
      href: "/hr/batches",
      icon: Calendar,
      title: "Batch Allocation",
      description: "Assign batches and schedules",
      color: "indigo"
    }
  ];

  // Chart Data Configurations
  const statusChartSeries = [
    studentStats?.active ?? 0,
    studentStats?.inactive ?? 0,
    studentStats?.completed ?? 0
  ];

  const statusChartOptions = {
    labels: ["Active", "Inactive", "Completed"],
    colors: ["#10b981", "#64748b", "#3b82f6"],
    chart: {
      type: "donut",
      toolbar: { show: false }
    },
    legend: {
      position: "bottom",
      fontSize: "11px",
      fontWeight: 600,
      labels: { colors: "#475569" },
      markers: { radius: 6 }
    },
    dataLabels: { enabled: false },
    plotOptions: {
      pie: {
        donut: {
          size: "70%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Total Students",
              color: "#64748b",
              fontSize: "12px",
              fontWeight: 600,
              formatter: () => studentStats?.total ?? 0
            }
          }
        }
      }
    }
  };

  // Group students by course to populate the bar chart dynamically
  const courseCounts = {};
  students?.forEach(student => {
    if (student.course) {
      courseCounts[student.course] = (courseCounts[student.course] || 0) + 1;
    }
  });

  const courseLabels = Object.keys(courseCounts).length > 0 
    ? Object.keys(courseCounts) 
    : ["Full Stack Dev", "Data Science & AI", "UI/UX Design", "Mobile Apps"];
  const courseData = Object.keys(courseCounts).length > 0 
    ? Object.values(courseCounts) 
    : [12, 8, 5, 3];

  const courseChartSeries = [{
    name: "Enrolled Students",
    data: courseData
  }];

  const courseChartOptions = {
    chart: {
      type: "bar",
      toolbar: { show: false }
    },
    colors: ["#3b82f6"],
    plotOptions: {
      bar: {
        borderRadius: 8,
        columnWidth: "40%",
        distributed: false
      }
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: courseLabels,
      labels: {
        style: {
          colors: "#64748b",
          fontSize: "10px",
          fontWeight: 600
        }
      }
    },
    yaxis: {
      labels: {
        style: {
          colors: "#64748b",
          fontSize: "10px"
        }
      }
    },
    grid: {
      borderColor: "#f1f5f9",
      strokeDashArray: 4
    }
  };

  return (
    <div className="bg-slate-50/50 text-slate-800">
      {/* Reusable Dashboard Header */}
      <DashboardHeader
        title="HR Dashboard"
        subtitle="Manage student enrollments, faculty trainers, and course metrics"
        role="HR"
        badgeText="HR Portal Active"
        actions={
          <div className="relative flex-1 md:w-72">
            <input 
              type="text" 
              placeholder="Search students, trainers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-4 py-2.5 rounded-2xl border border-slate-250 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition bg-white text-xs font-semibold"
            />
          </div>
        }
      />

      <div className="max-w-7xl mx-auto py-2">
        {/* Reusable stats grid layout (cohesive 4 column layout) */}
        <DashboardStats>
          <StatCard
            icon={Users}
            title="Total Students"
            value={studentStats?.total ?? 0}
            change="+8%"
            trend="up"
            color="indigo"
          />
          <StatCard
            icon={CheckCircle}
            title="Active Students"
            value={studentStats?.active ?? 0}
            change="+10%"
            trend="up"
            color="emerald"
          />
          <StatCard
            icon={Briefcase}
            title="Faculty Trainers"
            value={trainers.length}
            change="0%"
            trend="up"
            color="purple"
          />
          <StatCard
            icon={Clock}
            title="Pending Enrollments"
            value={pendingEnrollmentsCount}
            change=""
            trend="up"
            color="amber"
          />
        </DashboardStats>

        {/* Secondary metric stats row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <StatCard
            icon={BookOpen}
            title="Active Courses"
            value={`${courseStats?.active ?? 0} / ${courseStats?.total ?? 0}`}
            trend="up"
            color="blue"
          />
          <StatCard
            icon={Layers}
            title="Total Batches"
            value={batchStats?.total ?? 0}
            change={`${batchStats?.active ?? 0} Active`}
            trend="up"
            color="rose"
          />
          <StatCard
            icon={FileText}
            title="Pending Documents"
            value={documentStats?.pending ?? 0}
            change="Requires action"
            trend="down"
            color="amber"
          />
        </div>

        {/* Charts & Analytics Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Enrollment Trend (Bar/Area) */}
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-extrabold text-slate-800">Course Enrollment Analytics</h3>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">Students enrolled across active training programs</p>
              </div>
            </div>
            <div className="h-[280px] w-full">
              <Chart
                options={courseChartOptions}
                series={courseChartSeries}
                type="bar"
                height="100%"
              />
            </div>
          </div>

          {/* Student Status (Pie/Donut) */}
          <div className="lg:col-span-1 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800">Student Status</h3>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">Status breakdown of current cohort</p>
            </div>
            <div className="h-[230px] my-4 flex items-center justify-center">
              <Chart
                options={statusChartOptions}
                series={statusChartSeries}
                type="donut"
                height="100%"
                width="100%"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold text-slate-500 pt-2 border-t border-slate-50">
              <div>
                <span className="block text-emerald-600 text-xs">{studentStats?.active ?? 0}</span>
                Active
              </div>
              <div>
                <span className="block text-slate-550 text-slate-500 text-xs">{studentStats?.inactive ?? 0}</span>
                Inactive
              </div>
              <div>
                <span className="block text-blue-600 text-xs">{studentStats?.completed ?? 0}</span>
                Completed
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Recent Students & Recent Trainers tables */}
          <div className="lg:col-span-2 space-y-8">
            {/* Recent Students Table */}
            <DashboardTable
              title="Recent Students"
              description="Students recently registered in the platform"
              headers={["Student", "Course & Batch", "Status"]}
            >
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-650 rounded-2xl flex items-center justify-center text-white font-black shadow-sm">
                        {student.fullName?.charAt(0)}
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-slate-800">{student.fullName}</h4>
                        <p className="text-[10px] text-slate-500 font-semibold">{student.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-xs text-slate-500 font-semibold">
                    {student.course} • Batch: {student.batch}
                  </td>
                  <td className="py-3 px-2">
                    <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded-full border ${
                      student.status === "Active"
                        ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                        : "bg-slate-100 text-slate-500 border-slate-200"
                    }`}>
                      {student.status}
                    </span>
                  </td>
                </tr>
              ))}
            </DashboardTable>

            {/* Recent Trainers Table */}
            <DashboardTable
              title="Recent Trainers"
              description="Faculty instructors handling active training cohorts"
              headers={["Trainer", "Specialization & Experience", "Status"]}
              loading={loadingTrainers}
            >
              {filteredTrainers.map((trainer) => (
                <tr key={trainer.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center text-white font-black shadow-sm">
                        {trainer.fullName?.charAt(0)}
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-slate-800">{trainer.fullName}</h4>
                        <p className="text-[10px] text-slate-500 font-semibold">{trainer.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-xs text-slate-500 font-semibold">
                    {trainer.specialization} • {trainer.experience} Yrs Exp
                  </td>
                  <td className="py-3 px-2">
                    <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded-full border ${
                      trainer.status === "Active"
                        ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                        : "bg-slate-100 text-slate-500 border-slate-200"
                    }`}>
                      {trainer.status}
                    </span>
                  </td>
                </tr>
              ))}
            </DashboardTable>
          </div>

          {/* Right Column: Quick Navigation, Feedbacks, and Recent Activities */}
          <div className="space-y-8 lg:col-span-1">
            {/* Shared Quick Actions */}
            <QuickActions actions={quickNavActions} />

            {/* Shared Activity Feed */}
            <ActivityFeed activities={activities} loading={loadingActivity} />

            {/* Recent Feedbacks Card */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
              <h3 className="text-base font-extrabold text-slate-800 mb-4 flex items-center gap-2">
                <Star size={18} className="text-amber-500 fill-amber-500" />
                Recent Reviews
              </h3>
              <div className="space-y-3">
                {feedbacks.map((feedback) => (
                  <div key={feedback.id} className="p-3 bg-slate-50/50 rounded-2xl border border-slate-100">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-xs font-bold text-slate-800">{feedback.studentName}</h4>
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            size={10} 
                            className={`${i < feedback.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-550 mb-1 leading-normal font-semibold">"{feedback.comment}"</p>
                    <p className="text-[9px] text-slate-400 font-bold">{feedback.course} • {new Date(feedback.date).toLocaleDateString()}</p>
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
