"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  FileBarChart,
  RefreshCw,
  Search,
  Filter,
  Calendar,
  Users,
  IndianRupee,
  Clock,
  CheckCircle,
  TrendingUp,
  Download,
  BookOpen,
  Award,
  Layers,
  ChevronDown,
} from "lucide-react";
import useReportStore from "@/store/reportStore";
import useCourseStore from "@/store/courseStore";
import useBatchStore from "@/store/batchStore";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function HRReportsDashboard() {
  const {
    dashboardData,
    studentAnalytics,
    studentTrend,
    feeAnalytics,
    feeAging,
    revenueTrend,
    attendanceAnalytics,
    attendanceByBatch,
    batchPerformance,
    isLoading,
    error,
    filters,
    setFilters,
    clearFilters,
    fetchAllReports,
  } = useReportStore();

  const { courses, fetchCourses } = useCourseStore();
  const { batches, fetchBatches } = useBatchStore();

  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    setMounted(true);
    fetchCourses(1);
    fetchBatches(1);
    fetchAllReports();
  }, []);

  if (!mounted) return null;

  const handleFilterChange = (field, value) => {
    setFilters({ [field]: value });
    fetchAllReports();
  };

  const handleClearFilters = () => {
    clearFilters();
    fetchAllReports();
  };

  // CSV Export Engine
  const exportToCSV = (data, filename) => {
    if (!data || data.length === 0) {
      alert("No data available for export.");
      return;
    }
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map((row) =>
      Object.values(row)
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleExportData = () => {
    if (activeTab === "students" && studentAnalytics?.byCourse) {
      exportToCSV(studentAnalytics.byCourse, "student_course_distribution.csv");
    } else if (activeTab === "fees" && feeAnalytics?.byFeeType) {
      exportToCSV(feeAnalytics.byFeeType, "fee_type_reports.csv");
    } else if (activeTab === "attendance" && attendanceByBatch) {
      exportToCSV(
        attendanceByBatch.map((row) => ({
          batchId: row.batchId,
          status: row.status,
          count: row._count?.id || row._count || 0,
        })),
        "attendance_by_batch.csv"
      );
    } else if (activeTab === "batches" && batchPerformance) {
      exportToCSV(
        batchPerformance.map((batch) => ({
          name: batch.name,
          batchCode: batch.batchCode,
          course: batch.course?.name || "N/A",
          trainer: batch.trainer?.fullName || "N/A",
          enrollments: batch._count?.enrollments || 0,
          capacity: batch.maxStudents || 0,
        })),
        "batch_performance_report.csv"
      );
    } else {
      // Export Overview summary
      exportToCSV(
        [
          { Metric: "Total Students", Value: dashboardData?.students?.total || 0 },
          { Metric: "Active Students", Value: dashboardData?.students?.active || 0 },
          { Metric: "Total Revenue Collected", Value: dashboardData?.fees?.totalPaidAmount || 0 },
          { Metric: "Remaining Fees Dues", Value: dashboardData?.fees?.totalRemainingAmount || 0 },
          { Metric: "Attendance Rate", Value: `${dashboardData?.attendance?.attendanceRate || 0}%` },
          { Metric: "Total Certificates Issued", Value: dashboardData?.certificates?.issuedCertificates || 0 },
        ],
        "institute_overall_summary.csv"
      );
    }
  };

  // ----------------------------------------------------
  // Chart Configs
  // ----------------------------------------------------

  // 1. Student growth options
  const studentGrowthOptions = {
    chart: {
      id: "student-growth-reports",
      toolbar: { show: false },
      fontFamily: "inherit",
    },
    stroke: { curve: "smooth", width: 3 },
    colors: ["#ec4899"],
    xaxis: {
      categories: studentTrend.map((t) => t.bucket) || [],
      labels: { style: { colors: "#9ca3af" } },
    },
    yaxis: { labels: { style: { colors: "#9ca3af" } } },
    grid: { borderColor: "#f3f4f6", strokeDashArray: 4 },
  };

  const studentGrowthSeries = [
    {
      name: "Enrollments",
      data: studentTrend.map((t) => t.count) || [],
    },
  ];

  // 2. Revenue trend options
  const revenueTrendOptions = {
    chart: {
      id: "revenue-trend-reports",
      toolbar: { show: false },
      fontFamily: "inherit",
    },
    stroke: { curve: "smooth", width: 3 },
    colors: ["#6366f1"],
    xaxis: {
      categories: revenueTrend.map((t) => t.bucket) || [],
      labels: { style: { colors: "#9ca3af" } },
    },
    yaxis: { labels: { style: { colors: "#9ca3af" } } },
    grid: { borderColor: "#f3f4f6", strokeDashArray: 4 },
  };

  const revenueTrendSeries = [
    {
      name: "Revenue (INR)",
      data: revenueTrend.map((t) => t.amount) || [],
    },
  ];

  // 3. Attendance rate options
  const attendanceBreakdown = dashboardData?.attendance?.statusBreakdown || [];
  const attendanceOptions = {
    chart: { type: "donut", fontFamily: "inherit" },
    colors: ["#10b981", "#ef4444", "#f59e0b", "#6366f1"],
    labels: attendanceBreakdown.map((s) => s.status) || ["PRESENT", "ABSENT", "LATE", "EXCUSED"],
    legend: { show: true, position: "bottom" },
    dataLabels: { enabled: false },
    stroke: { width: 0 },
  };

  const attendanceSeries = attendanceBreakdown.map((s) => s.count) || [100, 5, 2, 1];

  // 4. Overdue Aging options
  const feeAgingOptions = {
    chart: { type: "bar", toolbar: { show: false } },
    colors: ["#f43f5e"],
    plotOptions: { bar: { borderRadius: 8, columnWidth: "50%" } },
    xaxis: {
      categories: feeAging.map((f) => f.bucket) || ["0-30 days", "30-60 days", "60-90 days", "90+ days"],
    },
  };

  const feeAgingSeries = [
    {
      name: "Overdue Amount (INR)",
      data: feeAging.map((f) => f.amount) || [0, 0, 0, 0],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-pink-50 text-gray-800">
      {/* Header */}
      <div className="px-6 py-8 bg-white/70 backdrop-blur-md border-b border-pink-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-pink-600 to-indigo-600 bg-clip-text text-transparent">
              Reports & Analytics
            </h1>
            <p className="text-sm font-semibold text-gray-600 mt-2">
              Institute intelligence system — review metrics, track enrollments, revenue trends, and export reports
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleExportData}
              className="px-5 py-2.5 bg-gradient-to-r from-pink-600 to-indigo-600 text-white rounded-2xl text-sm font-bold shadow-md hover:shadow-lg transition flex items-center gap-2"
            >
              <Download size={16} /> Export Active Data
            </button>
            <button
              onClick={fetchAllReports}
              className="p-3 rounded-2xl bg-white border border-gray-200 hover:border-pink-300 hover:bg-pink-50 transition shadow-sm"
              disabled={isLoading}
            >
              <RefreshCw size={18} className={isLoading ? "animate-spin text-pink-600" : "text-gray-600"} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Filters Panel */}
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search report values..."
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
              />
            </div>

            {/* Course Filter */}
            <select
              value={filters.course}
              onChange={(e) => handleFilterChange("course", e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm bg-white"
            >
              <option value="">All Courses</option>
              {courses.map((course) => (
                <option key={course.id} value={course.name}>
                  {course.name}
                </option>
              ))}
            </select>

            {/* Batch Filter */}
            <select
              value={filters.batch}
              onChange={(e) => handleFilterChange("batch", e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm bg-white"
            >
              <option value="">All Batches</option>
              {batches.map((batch) => (
                <option key={batch.id} value={batch.batchCode}>
                  {batch.name} ({batch.batchCode})
                </option>
              ))}
            </select>

            {/* Start Date */}
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange("startDate", e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
            />

            {/* End Date */}
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange("endDate", e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
            />

            {(filters.search || filters.course || filters.batch || filters.startDate || filters.endDate) && (
              <button
                onClick={handleClearFilters}
                className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-slate-50 transition text-sm font-semibold flex items-center gap-1.5"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Dashboard Tabs */}
        <div className="flex border-b border-gray-200 gap-6 overflow-x-auto">
          {[
            { id: "overview", label: "Overview Summary" },
            { id: "students", label: "Student Analytics" },
            { id: "fees", label: "Fee & Revenue" },
            { id: "attendance", label: "Attendance Analysis" },
            { id: "batches", label: "Batches & Courses" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 font-bold text-sm border-b-2 transition-all duration-200 whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-pink-600 text-pink-600"
                  : "border-transparent text-gray-500 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dynamic Analytics View */}
        {isLoading ? (
          <div className="py-20 text-center text-gray-500 font-bold flex flex-col items-center gap-4">
            <RefreshCw className="animate-spin text-pink-500" size={32} />
            <span>Generating analytical snapshots...</span>
          </div>
        ) : (
          <div className="space-y-8">
            {/* KPI Cards (Visible across tabs) */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex justify-between items-start">
                <div>
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Enrolled</span>
                  <h3 className="text-3xl font-black text-gray-950 mt-1">{dashboardData?.students?.total || 0}</h3>
                  <p className="text-xs text-gray-500 mt-2">Active: {dashboardData?.students?.active || 0}</p>
                </div>
                <span className="p-3 bg-pink-50 text-pink-500 rounded-2xl"><Users size={20} /></span>
              </div>

              <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex justify-between items-start">
                <div>
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Revenue Collected</span>
                  <h3 className="text-3xl font-black text-gray-950 mt-1">
                    ₹{(dashboardData?.fees?.totalPaidAmount || 0).toLocaleString()}
                  </h3>
                  <p className="text-xs text-gray-500 mt-2">Collection: {dashboardData?.fees?.collectionRate || 0}%</p>
                </div>
                <span className="p-3 bg-emerald-50 text-emerald-500 rounded-2xl"><IndianRupee size={20} /></span>
              </div>

              <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex justify-between items-start">
                <div>
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Attendance Rate</span>
                  <h3 className="text-3xl font-black text-gray-950 mt-1">{dashboardData?.attendance?.attendanceRate || 0}%</h3>
                  <p className="text-xs text-gray-500 mt-2">Total Marked: {dashboardData?.attendance?.totalAttendance || 0}</p>
                </div>
                <span className="p-3 bg-blue-50 text-blue-500 rounded-2xl"><CheckCircle size={20} /></span>
              </div>

              <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex justify-between items-start">
                <div>
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pending Dues</span>
                  <h3 className="text-3xl font-black text-gray-950 mt-1">
                    ₹{(dashboardData?.fees?.totalRemainingAmount || 0).toLocaleString()}
                  </h3>
                  <p className="text-xs text-gray-500 mt-2">Overdue Status: {dashboardData?.fees?.overdueFees || 0} Invoices</p>
                </div>
                <span className="p-3 bg-rose-50 text-rose-500 rounded-2xl"><Clock size={20} /></span>
              </div>
            </div>

            {/* TAB CONTENT: OVERVIEW */}
            {activeTab === "overview" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <TrendingUp size={20} className="text-pink-500" /> Student Admission Trend
                  </h3>
                  <div className="h-72">
                    {studentTrend.length > 0 ? (
                      <Chart options={studentGrowthOptions} series={studentGrowthSeries} type="area" height={260} />
                    ) : (
                      <p className="text-sm text-gray-500 text-center py-20">No admission trend data available.</p>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-4 bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-6">Attendance Distribution</h3>
                  <div className="flex flex-col items-center justify-center h-72">
                    {attendanceBreakdown.length > 0 ? (
                      <Chart options={attendanceOptions} series={attendanceSeries} type="donut" width={280} />
                    ) : (
                      <p className="text-sm text-gray-500 text-center">No attendance distribution details.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: STUDENTS */}
            {activeTab === "students" && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Enrollment by Course</h3>
                    <div className="space-y-4">
                      {studentAnalytics?.byCourse?.map((course) => (
                        <div key={course.course} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl">
                          <span className="font-semibold text-gray-700">{course.course}</span>
                          <span className="bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-xs font-bold">
                            {course.count} Students
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Enrollment by Batch</h3>
                    <div className="space-y-4">
                      {studentAnalytics?.byBatch?.map((batch) => (
                        <div key={batch.batch} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl">
                          <span className="font-semibold text-gray-700">Batch Code: {batch.batch}</span>
                          <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">
                            {batch.count} Enrolled
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: FEES */}
            {activeTab === "fees" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <IndianRupee size={20} className="text-indigo-500" /> Monthly Revenue Trend
                  </h3>
                  <div className="h-72">
                    {revenueTrend.length > 0 ? (
                      <Chart options={revenueTrendOptions} series={revenueTrendSeries} type="area" height={260} />
                    ) : (
                      <p className="text-sm text-gray-500 text-center py-20">No monthly revenue data available.</p>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-4 bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-6">Overdue Fee Aging</h3>
                  <div className="h-72">
                    {feeAging.length > 0 ? (
                      <Chart options={feeAgingOptions} series={feeAgingSeries} type="bar" height={240} />
                    ) : (
                      <p className="text-sm text-gray-500 text-center py-20">No aging invoices tracked.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: ATTENDANCE */}
            {activeTab === "attendance" && (
              <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Batch Attendance Analysis</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 bg-slate-50/50">
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Batch ID</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status Category</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Count</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {attendanceByBatch.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 transition duration-150">
                          <td className="px-6 py-4 text-sm font-semibold text-gray-900">{row.batchId}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 font-semibold">{row.status}</td>
                          <td className="px-6 py-4 text-sm text-gray-900 font-bold text-right">
                            {row._count?.id || row._count || 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB CONTENT: BATCHES & COURSES */}
            {activeTab === "batches" && (
              <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Batch Strength & Trainer Allocations</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 bg-slate-50/50">
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Batch Name</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Batch Code</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Course</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Trainer</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Capacity Utilization</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {batchPerformance.map((batch) => (
                        <tr key={batch.id} className="hover:bg-slate-50/50 transition duration-150">
                          <td className="px-6 py-4 text-sm font-semibold text-gray-900">{batch.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-500 font-bold uppercase">{batch.batchCode}</td>
                          <td className="px-6 py-4 text-sm text-gray-700 font-medium">{batch.course?.name || "N/A"}</td>
                          <td className="px-6 py-4 text-sm text-gray-700 font-medium">{batch.trainer?.fullName || "Not Assigned"}</td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex flex-col items-end">
                              <span className="text-sm font-bold text-gray-900">
                                {batch._count?.enrollments || 0} / {batch.maxStudents || 30}
                              </span>
                              <div className="w-24 bg-gray-100 rounded-full h-1.5 mt-1 overflow-hidden">
                                <div
                                  className="bg-indigo-600 h-1.5 rounded-full"
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      (((batch._count?.enrollments || 0) / (batch.maxStudents || 30)) * 100)
                                    )}%`,
                                  }}
                                ></div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
