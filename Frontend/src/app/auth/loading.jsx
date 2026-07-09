"use client";

import React from "react";
import PremiumBackground from "@/shared/components/PremiumBackground";

export default function AuthLoading() {
  return (
    <PremiumBackground>
      <div className="w-full bg-white/70 backdrop-blur-xl border border-white/20 rounded-[24px] shadow-2xl p-8 sm:px-10 sm:py-10 relative space-y-6 animate-pulse">
        {/* Brand placeholder */}
        <div className="flex flex-col items-center space-y-2 mb-8">
          <div className="h-6 w-16 bg-gray-200 rounded-md"></div>
          <div className="h-8 w-48 bg-gray-200 rounded-md mt-2"></div>
          <div className="h-4 w-32 bg-gray-200 rounded-md mt-1"></div>
        </div>

        {/* Input fields placeholders */}
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="h-4 w-24 bg-gray-200 rounded"></div>
            <div className="h-11 w-full bg-gray-200/80 rounded-xl"></div>
          </div>
          <div className="space-y-2">
            <div className="h-4 w-20 bg-gray-200 rounded"></div>
            <div className="h-11 w-full bg-gray-200/80 rounded-xl"></div>
          </div>
        </div>

        {/* Button placeholder */}
        <div className="h-12 w-full bg-gray-300 rounded-xl mt-6"></div>

        {/* Google sign-in placeholder */}
        <div className="h-px bg-gray-200 my-6"></div>
        <div className="h-11 w-full bg-gray-200 rounded-xl"></div>
      </div>
    </PremiumBackground>
  );
}
