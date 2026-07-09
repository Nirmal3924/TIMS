"use client";

import React from "react";
import { Calendar } from "lucide-react";

export default function WelcomeHeader({ name = "Admin", date = "May 16, 2025 - Friday" }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
          Welcome back, {name}! <span className="animate-bounce">👋</span>
        </h1>
        <p className="text-gray-500 text-sm mt-0.5 font-medium">
          Here's what's happening with your institute today.
        </p>
      </div>
      <div className="flex items-center gap-2.5 bg-white border border-gray-100 shadow-sm px-4 py-2.5 rounded-xl text-gray-600 text-sm font-semibold select-none hover:bg-gray-50 transition">
        <Calendar size={16} className="text-gray-400" />
        <span>{date}</span>
      </div>
    </div>
  );
}
