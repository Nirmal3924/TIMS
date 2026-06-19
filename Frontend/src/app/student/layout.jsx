"use client";

import { usePathname } from "next/navigation";
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";

export default function StudentLayout({ children }) {
  const pathname = usePathname();
  const isPortal =
    pathname === "/student" ||
    pathname === "/student/" ||
    pathname.startsWith("/student/admission");

  if (isPortal) {
    return (
      <div className="min-h-screen bg-slate-50/50">
        <main className="w-full">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="transition-all duration-300 md:ml-20 lg:ml-64">
        <Navbar />
        <main className="p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

