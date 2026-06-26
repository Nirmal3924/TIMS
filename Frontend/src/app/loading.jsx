"use client";

import React from "react";
import { Star } from "lucide-react";

export default function RootLoading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-50/80 backdrop-blur-md">
      <div className="flex flex-col items-center space-y-6">
        {/* Brand logo animate */}
        <div className="p-4 bg-pink-50 rounded-2xl flex items-center justify-center text-pink-500 shadow-lg animate-bounce">
          <Star size={36} fill="currentColor" />
        </div>
        
        {/* Spinner */}
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-4 border-pink-100"></div>
          <div className="absolute inset-0 rounded-full border-4 border-pink-550 border-t-transparent animate-spin"></div>
        </div>

        <div className="text-center">
          <h2 className="text-lg font-black text-gray-900 tracking-tight">TIMS</h2>
          <p className="text-xs text-gray-400 font-bold tracking-widest uppercase mt-1">
            Loading System
          </p>
        </div>
      </div>
    </div>
  );
}
