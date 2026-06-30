"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";
import api from "@/services/api";
import useAuthStore from "@/store/authStore";
import { usePathname, useRouter } from "next/navigation";

export default function StudentLayout({ children }) {
  const { user, role, isInitialized, isAuthenticated } = useAuthStore();
  const [isEnrolled, setIsEnrolled] = useState(true);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isInitialized) return;
    if (!isAuthenticated) return;
    
    console.log("=== STUDENT LAYOUT ===");
    console.log("Path:", pathname);
    console.log("Role:", role);
    console.log("Is Student?", role === "STUDENT");

    // Only student role needs enrollment check
    if (role !== "STUDENT") {
      console.log("Student Layout: User is not a student (role =", role, "). Skipping enrollment check.");
      setLoading(false);
      return;
    }

    const checkEnrollmentStatus = async () => {
      try {
        const response = await api.get("/students/my-enrollments");
        const enrollments = response.data?.data || [];
        const hasEnrollments = enrollments.length > 0;
        setIsEnrolled(hasEnrollments);

        console.log("Student Layout: Enrollment Status hasEnrollments =", hasEnrollments);

        // Access Control: Redirection for unenrolled students
        if (!hasEnrollments) {
          const allowedPaths = [
            "/student/get-started",
            "/student/profile",
            "/student/settings",
          ];
          const isAllowed = allowedPaths.some(
            (path) => pathname === path || pathname.startsWith(path + "/")
          );
          console.log("Is Allowed path without onboarding?", isAllowed);
          if (!isAllowed) {
            console.log("Student Layout: Unenrolled student on forbidden path. Redirecting to /student/get-started");
            console.log("Navigating to: /student/get-started");
            router.replace("/student/get-started");
          }
        }
      } catch (error) {
        console.error("Failed to check enrollments in layout:", error);
        setIsEnrolled(false);
      } finally {
        setLoading(false);
      }
    };

    checkEnrollmentStatus();
  }, [isInitialized, isAuthenticated, role, pathname, router]);

  if (!isInitialized || (isAuthenticated && role === "STUDENT" && loading)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  const hideSidebar = role === "STUDENT" && !isEnrolled;

  return (
    <div className="min-h-screen bg-gray-50">
      {!hideSidebar && <Sidebar />}
      <div className={`transition-all duration-300 ${hideSidebar ? "" : "md:ml-20 lg:ml-64"}`}>
        <Navbar hideToggle={hideSidebar} />
        <main className="p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}


