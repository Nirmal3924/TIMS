"use client";

import {
  Users,
  GraduationCap,
  DollarSign,
  ClipboardCheck,
  BookOpen,
  UserCheck,
} from "lucide-react";
import AnalyticsCard from "@/components/dashboard/AnalyticsCard";

export default function AdminDashboard() {
  // Dashboard stats data
  const dashboardStats = [
    {
      title: "Total Students",
      value: "1,234",
      icon: <Users size={28} />,
      trend: "up",
      trendValue: "+12% this month",
      color: "blue",
    },
    {
      title: "Active Batches",
      value: "23",
      icon: <GraduationCap size={28} />,
      trend: "up",
      trendValue: "+3 this month",
      color: "purple",
    },
    {
      title: "Total Revenue",
      value: "₹5.2L",
      icon: <DollarSign size={28} />,
      trend: "up",
      trendValue: "+18% growth",
      color: "green",
    },
    {
      title: "Pending Evaluations",
      value: "45",
      icon: <ClipboardCheck size={28} />,
      trend: "down",
      trendValue: "Requires attention",
      color: "orange",
    },
  ];

  // Recent activity data
  const recentActivities = [
    {
      id: 1,
      action: "New Enrollment",
      student: "Rahul Sharma",
      course: "Full Stack Development",
      time: "2 hours ago",
      status: "success",
    },
    {
      id: 2,
      action: "Payment Received",
      student: "Priya Patel",
      amount: "₹15,000",
      time: "3 hours ago",
      status: "success",
    },
    {
      id: 3,
      action: "Batch Completed",
      student: "Amit Kumar",
      course: "UI/UX Design",
      time: "5 hours ago",
      status: "info",
    },
    {
      id: 4,
      action: "Evaluation Pending",
      student: "Sneha Reddy",
      course: "Data Science",
      time: "6 hours ago",
      status: "warning",
    },
    {
      id: 5,
      action: "New Enrollment",
      student: "Vikram Singh",
      course: "Mobile App Dev",
      time: "8 hours ago",
      status: "success",
    },
    {
      id: 6,
      action: "Certificate Issued",
      student: "Ananya Iyer",
      course: "Cloud Computing",
      time: "1 day ago",
      status: "success",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Welcome to Training & Internship Management System
        </p>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardStats.map((stat, index) => (
          <AnalyticsCard
            key={index}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            trend={stat.trend}
            trendValue={stat.trendValue}
            color={stat.color}
          />
        ))}
      </div>

      {/* Charts Section - Placeholders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart Placeholder */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Monthly Revenue
            </h2>
            <select className="input-field w-auto text-sm">
              <option>Last 12 Months</option>
              <option>Last 6 Months</option>
              <option>Last 3 Months</option>
            </select>
          </div>
          {/* Chart Placeholder */}
          <div className="h-64 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg flex items-center justify-center border-2 border-dashed border-blue-300">
            <div className="text-center">
              <DollarSign size={48} className="mx-auto text-blue-400 mb-2" />
              <p className="text-blue-600 font-medium">Revenue Chart</p>
              <p className="text-blue-500 text-sm mt-1">
                ApexCharts Area Chart
              </p>
            </div>
          </div>
        </div>

        {/* Student Enrollment Chart Placeholder */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Student Enrollments
            </h2>
            <select className="input-field w-auto text-sm">
              <option>Last 12 Months</option>
              <option>Last 6 Months</option>
              <option>Last 3 Months</option>
            </select>
          </div>
          {/* Chart Placeholder */}
          <div className="h-64 bg-gradient-to-br from-green-50 to-green-100 rounded-lg flex items-center justify-center border-2 border-dashed border-green-300">
            <div className="text-center">
              <Users size={48} className="mx-auto text-green-400 mb-2" />
              <p className="text-green-600 font-medium">Enrollment Chart</p>
              <p className="text-green-500 text-sm mt-1">
                ApexCharts Bar Chart
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity & Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity List */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Recent Activity
            </h2>
            <button className="btn-primary text-sm">View All</button>
          </div>

          <div className="space-y-3">
            {recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-150"
              >
                {/* Status Indicator */}
                <div
                  className={`w-2 h-12 rounded-full ${
                    activity.status === "success"
                      ? "bg-green-500"
                      : activity.status === "warning"
                        ? "bg-yellow-500"
                        : "bg-blue-500"
                  }`}
                />

                {/* Activity Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-gray-900">
                      {activity.action}
                    </p>
                    <span
                      className={`px-2 py-0.5 text-xs rounded-full ${
                        activity.status === "success"
                          ? "bg-green-100 text-green-700"
                          : activity.status === "warning"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {activity.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {activity.student} • {activity.course || activity.amount}
                  </p>
                </div>

                {/* Time */}
                <p className="text-sm text-gray-500 whitespace-nowrap">
                  {activity.time}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats / Summary */}
        <div className="space-y-6">
          {/* Course Distribution */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Course Distribution
            </h3>
            <div className="space-y-3">
              {[
                {
                  course: "Full Stack Development",
                  count: 450,
                  percentage: 36,
                  color: "bg-blue-500",
                },
                {
                  course: "Data Science",
                  count: 320,
                  percentage: 26,
                  color: "bg-green-500",
                },
                {
                  course: "UI/UX Design",
                  count: 210,
                  percentage: 17,
                  color: "bg-purple-500",
                },
                {
                  course: "Mobile App Dev",
                  count: 154,
                  percentage: 12,
                  color: "bg-orange-500",
                },
                {
                  course: "Others",
                  count: 100,
                  percentage: 9,
                  color: "bg-gray-500",
                },
              ].map((item, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-700">{item.course}</span>
                    <span className="text-sm font-medium text-gray-900">
                      {item.count}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`${item.color} h-2 rounded-full transition-all duration-300`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Actions
            </h3>
            <div className="space-y-2">
              <button className="w-full btn-primary text-left flex items-center gap-2">
                <Users size={18} />
                Add New Student
              </button>
              <button className="w-full btn-secondary text-left flex items-center gap-2">
                <GraduationCap size={18} />
                Create Batch
              </button>
              <button className="w-full btn-secondary text-left flex items-center gap-2">
                <BookOpen size={18} />
                Add Course
              </button>
              <button className="w-full btn-secondary text-left flex items-center gap-2">
                <UserCheck size={18} />
                Assign Trainer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
