"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Users, GraduationCap, BookOpen } from "lucide-react";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function StatsGrid({ statsData, mounted }) {
  // Helper config for sparkline chart options
  const getSparklineOptions = (color) => ({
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
      width: 2,
    },
    tooltip: {
      fixed: {
        enabled: false,
      },
      x: {
        show: false,
      },
      y: {
        title: {
          formatter: () => "",
        },
      },
      marker: {
        show: false,
      },
    },
    colors: [color],
  });

  const defaultStats = [
    {
      title: "Total Students",
      value: "1,250",
      icon: <Users size={22} className="text-pink-500" />,
      iconBg: "bg-pink-50",
      trendValue: "12.5%",
      trendLabel: "vs last month",
      sparklineColor: "#ec4899",
      sparklineData: [30, 40, 35, 50, 49, 60, 70, 91, 125],
    },
    {
      title: "Total Trainers",
      value: "28",
      icon: <GraduationCap size={22} className="text-amber-500" />,
      iconBg: "bg-amber-50",
      trendValue: "7.7%",
      trendLabel: "vs last month",
      sparklineColor: "#f59e0b",
      sparklineData: [10, 15, 8, 12, 18, 20, 24, 25, 28],
    },
    {
      title: "Total Courses",
      value: "15",
      icon: <BookOpen size={22} className="text-emerald-500" />,
      iconBg: "bg-emerald-50",
      trendValue: "3.4%",
      trendLabel: "vs last month",
      sparklineColor: "#10b981",
      sparklineData: [8, 9, 11, 10, 12, 13, 14, 15, 15],
    },
    {
      title: "Total Revenue",
      value: "₹12.50L",
      icon: <span className="text-xl font-semibold text-purple-600">₹</span>,
      iconBg: "bg-purple-50",
      trendValue: "18.6%",
      trendLabel: "vs last month",
      sparklineColor: "#8b5cf6",
      sparklineData: [5, 7, 6, 8, 9, 10, 11, 12, 12.5],
    },
  ];

  const data = statsData || defaultStats;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {data.map((stat, i) => (
        <div
          key={i}
          className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start group"
        >
          <div className="space-y-3.5 flex-1">
            <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">
              {stat.title}
            </span>
            <div className="space-y-1">
              <h3 className="text-2xl font-extrabold text-gray-950 tracking-tight">
                {stat.value}
              </h3>
              <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-500">
                <span className="text-emerald-500 font-extrabold">↑</span>
                <span>{stat.trendValue}</span>
                <span className="text-gray-400 font-normal">
                  {stat.trendLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end justify-between h-full min-h-[72px]">
            <div className={`p-2.5 rounded-xl ${stat.iconBg} mb-3 group-hover:scale-105 transition-transform duration-300`}>
              {stat.icon}
            </div>
            {mounted && (
              <div className="w-20 h-8">
                <Chart
                  options={getSparklineOptions(stat.sparklineColor)}
                  series={[{ data: stat.sparklineData }]}
                  type="line"
                  height="100%"
                  width="100%"
                />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
