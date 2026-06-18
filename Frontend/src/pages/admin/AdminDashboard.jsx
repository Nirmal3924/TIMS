"use client";

import React, { useState, useEffect } from "react";
import WelcomeHeader from "@/components/dashboard/WelcomeHeader";
import StatsGrid from "@/components/dashboard/StatsGrid";
import ChartsGrid from "@/components/dashboard/ChartsGrid";
import ActivityGrid from "@/components/dashboard/ActivityGrid";
import FooterGrid from "@/components/dashboard/FooterGrid";

export default function AdminDashboard() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="space-y-6 pb-10">
      {/* Welcome & Date Header */}
      <WelcomeHeader name="Admin" date="May 16, 2025 - Friday" />

      {/* Analytics Mini Grid */}
      <StatsGrid mounted={mounted} />

      {/* Main Charts Row */}
      <ChartsGrid mounted={mounted} />

      {/* Grid: Recent Students, Recent Payments, Upcoming Classes */}
      <ActivityGrid />

      {/* Bottom Section: Quick Actions & System Overview */}
      <FooterGrid mounted={mounted} />
    </div>
  );
}
