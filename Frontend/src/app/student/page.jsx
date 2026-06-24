"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import StudentDashboard from "@/pages/student/StudentDashboard";
import api from "@/services/api";
import useAuthStore from "@/store/authStore";

export default function Page() {
  const router = useRouter();
  const { user, role, isInitialized, isAuthenticated } = useAuthStore();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!isInitialized) return;

    if (!isAuthenticated) {
      router.replace("/auth/login");
      return;
    }

    // Prevent non-student users from invoking student APIs, redirect to their role home page
    if (role !== "STUDENT") {
      const homePath = useAuthStore.getState().getHomePath() || "/";
      router.replace(homePath);
      return;
    }

    const checkEnrollment = async () => {
      try {
        const response = await api.get("/students/my-enrollments");
        const enrollments = response.data?.data || [];
        if (enrollments.length === 0) {
          router.replace("/student/get-started");
        } else {
          setChecking(false);
        }
      } catch (error) {
        console.error("Failed to check enrollments:", error);
        router.replace("/student/get-started");
      }
    };

    checkEnrollment();
  }, [isInitialized, isAuthenticated, role]);

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-650"></div>
      </div>
    );
  }

  return <StudentDashboard />;
}


