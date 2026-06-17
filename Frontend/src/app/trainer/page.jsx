"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function TrainerDashboard() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to projects page by default
    router.replace("/trainer/projects");
  }, [router]);

  return null;
}
