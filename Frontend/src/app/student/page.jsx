"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function StudentDashboard() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to projects page by default
    router.replace("/student/projects");
  }, [router]);

  return null;
}
