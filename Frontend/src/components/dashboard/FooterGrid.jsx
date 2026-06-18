"use client";

import React from "react";
import dynamic from "next/dynamic";
import {
  Users,
  GraduationCap,
  BookOpen,
  Plus,
  Upload,
  FileText,
  Activity,
  ShieldCheck,
} from "lucide-react";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function FooterGrid({ mounted, onCreateCourse, onCreateBatch }) {
  // System Live Active Users Sparkline Options
  const activeUsersSparkOptions = {
    chart: {
      type: "line",
      sparkline: {
        enabled: true,
      },
      animations: {
        enabled: false,
      },
    },
    stroke: {
      curve: "smooth",
      width: 1.5,
    },
    colors: ["#3b82f6"],
    tooltip: {
      enabled: false,
    },
  };

  const activeUsersSparkSeries = [
    {
      data: [30, 45, 35, 50, 40, 60, 55, 70, 65, 80],
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Quick Actions */}
      <div className="lg:col-span-7 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
        <h3 className="text-base font-bold text-gray-900 mb-5">Quick Actions</h3>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {[
            {
              label: "Add Student",
              icon: <Users size={18} className="text-pink-500" />,
              bg: "bg-pink-50/80 hover:bg-pink-100/60",
            },
            {
              label: "Add Trainer",
              icon: <GraduationCap size={18} className="text-amber-500" />,
              bg: "bg-amber-50/80 hover:bg-amber-100/60",
            },
            {
              label: "Create Course",
              icon: <BookOpen size={18} className="text-emerald-500" />,
              bg: "bg-emerald-50/80 hover:bg-emerald-100/60",
              onClick: onCreateCourse,
            },
            {
              label: "Create Batch",
              icon: <Plus size={18} className="text-purple-500" />,
              bg: "bg-purple-50/80 hover:bg-purple-100/60",
              onClick: onCreateBatch,
            },
            {
              label: "Upload Material",
              icon: <Upload size={18} className="text-blue-500" />,
              bg: "bg-blue-50/80 hover:bg-blue-100/60",
            },
            {
              label: "Generate Report",
              icon: <FileText size={18} className="text-rose-500" />,
              bg: "bg-rose-50/80 hover:bg-rose-100/60",
            },
          ].map((action, index) => (
            <button
              key={index}
              onClick={action.onClick}
              className={`flex flex-col items-center justify-center p-3.5 rounded-xl border border-gray-100/60 shadow-sm transition-all duration-300 hover:scale-[1.03] group ${action.bg}`}
            >
              <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100/40 mb-2 group-hover:scale-110 transition duration-300">
                {action.icon}
              </div>
              <span className="text-[10px] font-bold text-gray-700 text-center leading-tight">
                {action.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* System Overview */}
      <div className="lg:col-span-5 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
        <h3 className="text-base font-bold text-gray-900 mb-4 font-semibold">
          System Overview
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Storage Metric */}
          <div className="bg-gray-50/50 border border-gray-100 p-3 rounded-xl">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase mb-2">
              <FileText size={12} className="text-gray-400" />
              Storage Used
            </div>
            <div className="space-y-1">
              <span className="text-xs font-extrabold text-gray-800">
                48.6 GB / 100 GB
              </span>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className="bg-purple-500 h-1.5 rounded-full"
                  style={{ width: "48%" }}
                />
              </div>
              <p className="text-[9px] text-gray-400 font-medium pt-0.5">
                48% Capacity Used
              </p>
            </div>
          </div>

          {/* Active Users */}
          <div className="bg-gray-50/50 border border-gray-100 p-3 rounded-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase mb-1">
                <Activity size={12} className="text-gray-400" />
                Active Users
              </div>
              <span className="text-xs font-extrabold text-gray-800">
                156 Online
              </span>
            </div>
            {mounted && (
              <div className="h-6 mt-2">
                <Chart
                  options={activeUsersSparkOptions}
                  series={activeUsersSparkSeries}
                  type="line"
                  height="100%"
                  width="100%"
                />
              </div>
            )}
          </div>

          {/* System Status */}
          <div className="bg-gray-50/50 border border-gray-100 p-3 rounded-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase mb-2">
                <ShieldCheck size={12} className="text-gray-400" />
                System Status
              </div>
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-extrabold text-emerald-600">
                  All Operational
                </span>
              </div>
            </div>
            <p className="text-[9px] text-gray-400 font-medium">
              Systems fully functional
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
