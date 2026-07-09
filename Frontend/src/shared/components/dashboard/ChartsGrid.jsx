"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { ChevronDown } from "lucide-react";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function ChartsGrid({ mounted }) {
  const [studentGrowthTime, setStudentGrowthTime] = useState("This Year");
  const [attendanceTime, setAttendanceTime] = useState("This Month");
  const [batchStatusTime, setBatchStatusTime] = useState("This Month");

  // Student Growth Main Area Chart Options
  const studentGrowthOptions = {
    chart: {
      id: "student-growth-chart",
      toolbar: {
        show: false,
      },
      fontFamily: "inherit",
      animations: {
        enabled: false,
      },
    },
    stroke: {
      curve: "smooth",
      width: 3,
    },
    colors: ["#ec4899"],
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [0, 100],
      },
    },
    xaxis: {
      categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      labels: {
        style: {
          colors: "#9ca3af",
          fontSize: "12px",
        },
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },
    yaxis: {
      min: 0,
      max: 1500,
      tickAmount: 5,
      labels: {
        style: {
          colors: "#9ca3af",
          fontSize: "12px",
        },
      },
    },
    grid: {
      borderColor: "#f3f4f6",
      strokeDashArray: 4,
      xaxis: {
        lines: {
          show: false,
        },
      },
    },
    markers: {
      size: 4,
      colors: ["#ec4899"],
      strokeColors: "#fff",
      strokeWidth: 2,
      hover: {
        size: 7,
      },
    },
    tooltip: {
      custom: function ({ series, seriesIndex, dataPointIndex }) {
        return (
          '<div class="bg-slate-900 text-white p-2 rounded shadow-lg text-xs font-semibold">' +
          '<span class="block text-gray-400 font-normal">May 2025</span>' +
          '<span class="text-sm">' +
          series[seriesIndex][dataPointIndex].toLocaleString() +
          "</span>" +
          "</div>"
        );
      },
    },
  };

  const studentGrowthSeries = [
    {
      name: "Students",
      data: [600, 750, 800, 950, 1250, 1100],
    },
  ];

  // Attendance Overview Radial/Donut Options
  const attendanceOptions = {
    chart: {
      type: "donut",
      animations: {
        enabled: false,
      },
    },
    colors: ["#10b981", "#f59e0b", "#ef4444"],
    labels: ["Present", "Leave", "Absent"],
    legend: {
      show: false,
    },
    dataLabels: {
      enabled: false,
    },
    plotOptions: {
      pie: {
        donut: {
          size: "75%",
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: "14px",
              color: "#9ca3af",
              offsetY: 20,
            },
            value: {
              show: true,
              fontSize: "28px",
              fontWeight: "bold",
              color: "#1f2937",
              offsetY: -15,
              formatter: (val) => `${val}%`,
            },
            total: {
              show: true,
              label: "Present",
              color: "#9ca3af",
              formatter: () => "92%",
            },
          },
        },
      },
    },
    stroke: {
      width: 0,
    },
  };

  const attendanceSeries = [92, 5, 3];

  // Batch Status Donut Options
  const batchStatusOptions = {
    chart: {
      type: "donut",
      animations: {
        enabled: false,
      },
    },
    colors: ["#10b981", "#3b82f6", "#ec4899"],
    labels: ["Ongoing", "Upcoming", "Completed"],
    legend: {
      show: false,
    },
    dataLabels: {
      enabled: false,
    },
    plotOptions: {
      pie: {
        donut: {
          size: "75%",
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: "14px",
              color: "#9ca3af",
              offsetY: 20,
            },
            value: {
              show: true,
              fontSize: "28px",
              fontWeight: "bold",
              color: "#1f2937",
              offsetY: -15,
            },
            total: {
              show: true,
              label: "Total Batches",
              color: "#9ca3af",
              formatter: () => "20",
            },
          },
        },
      },
    },
    stroke: {
      width: 0,
    },
  };

  const batchStatusSeries = [12, 5, 3];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Student Growth Chart */}
      <div className="lg:col-span-6 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-gray-900">
              Student Growth
            </h3>
          </div>
          <div className="relative">
            <button className="flex items-center gap-1.5 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-xl border border-gray-200/60 text-xs font-semibold text-gray-600 transition">
              <span>{studentGrowthTime}</span>
              <ChevronDown size={14} className="text-gray-400" />
            </button>
          </div>
        </div>
        <div className="h-68">
          {mounted && (
            <Chart
              options={studentGrowthOptions}
              series={studentGrowthSeries}
              type="area"
              height={260}
            />
          )}
        </div>
      </div>

      {/* Attendance Overview Chart */}
      <div className="lg:col-span-3 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-gray-900">
            Attendance Overview
          </h3>
          <button className="flex items-center gap-1 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-xl border border-gray-200/60 text-xs font-semibold text-gray-600 transition">
            <span>{attendanceTime}</span>
            <ChevronDown size={14} className="text-gray-400" />
          </button>
        </div>
        <div className="flex flex-col items-center justify-center py-2">
          <div className="h-44 flex items-center justify-center">
            {mounted && (
              <Chart
                options={attendanceOptions}
                series={attendanceSeries}
                type="donut"
                width={180}
              />
            )}
          </div>
          {/* Custom Legend */}
          <div className="grid grid-cols-3 gap-2 w-full mt-4 border-t border-gray-50 pt-4 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-gray-400 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Present
              </div>
              <span className="text-sm font-bold text-gray-800">92%</span>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-gray-400 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                Leave
              </div>
              <span className="text-sm font-bold text-gray-800">5%</span>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-gray-400 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                Absent
              </div>
              <span className="text-sm font-bold text-gray-800">3%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Batch Status Chart */}
      <div className="lg:col-span-3 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-gray-900">Batch Status</h3>
          <button className="flex items-center gap-1 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-xl border border-gray-200/60 text-xs font-semibold text-gray-600 transition">
            <span>{batchStatusTime}</span>
            <ChevronDown size={14} className="text-gray-400" />
          </button>
        </div>
        <div className="flex flex-col items-center justify-center py-2">
          <div className="h-44 flex items-center justify-center">
            {mounted && (
              <Chart
                options={batchStatusOptions}
                series={batchStatusSeries}
                type="donut"
                width={180}
              />
            )}
          </div>
          {/* Custom Legend */}
          <div className="grid grid-cols-3 gap-2 w-full mt-4 border-t border-gray-50 pt-4 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-gray-400 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Ongoing
              </div>
              <span className="text-sm font-bold text-gray-800">12</span>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-gray-400 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                Upcoming
              </div>
              <span className="text-sm font-bold text-gray-800">5</span>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-gray-400 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span>
                Completed
              </div>
              <span className="text-sm font-bold text-gray-800">3</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
