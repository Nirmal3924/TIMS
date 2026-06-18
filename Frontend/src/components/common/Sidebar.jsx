"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  GraduationCap,
  BookOpen,
  DollarSign,
  FileBarChart,
  Menu,
  X,
  Star,
  ClipboardList,
  Calendar,
  IndianRupee,
  Award,
  Home,
  HelpCircle,
  Sparkles,
} from "lucide-react";
import useAuthStore from "@/store/authStore";

// Navigation configuration
const navigationConfig = {
  ADMIN: [
    {
      name: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Students",
      href: "/admin/students",
      icon: Users,
    },
    {
      name: "Trainers",
      href: "/admin/trainers",
      icon: UserCheck,
    },
    {
      name: "Courses",
      href: "/admin/courses",
      icon: BookOpen,
    },
    {
      name: "Batches",
      href: "/admin/batches",
      icon: GraduationCap,
    },
    {
      name: "Attendance",
      href: "/admin/attendance",
      icon: Calendar,
    },
    {
      name: "Assignments",
      href: "/admin/assignments",
      icon: ClipboardList,
    },
    {
      name: "Projects",
      href: "/admin/projects",
      icon: Sparkles,
    },
    {
      name: "Fees Management",
      href: "/admin/fees",
      icon: IndianRupee,
    },
    {
      name: "Reports & Analytics",
      href: "/admin/reports",
      icon: FileBarChart,
    },
  ],
  TRAINER: [
    {
      name: "Dashboard",
      href: "/trainer",
      icon: LayoutDashboard,
    },
    {
      name: "Attendance",
      href: "/trainer/attendance",
      icon: Calendar,
    },
    {
      name: "Projects",
      href: "/trainer/projects",
      icon: Star,
    },
    {
      name: "Batches",
      href: "/trainer/batches",
      icon: GraduationCap,
    },
    {
      name: "Students",
      href: "/trainer/students",
      icon: Users,
    },
  ],
  STUDENT: [
    {
      name: "Dashboard",
      href: "/student",
      icon: LayoutDashboard,
    },
    {
      name: "My Attendance",
      href: "/student/attendance",
      icon: Calendar,
    },
    {
      name: "My Projects",
      href: "/student/projects",
      icon: ClipboardList,
    },
    {
      name: "My Fees",
      href: "/student/fees",
      icon: IndianRupee,
    },
    {
      name: "My Certificates",
      href: "/student/certificates",
      icon: Award,
    },
  ],
};

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const pathname = usePathname();
  const role = useAuthStore((state) => state.role);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Check if screen is mobile size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsOpen(true);
      } else {
        setIsOpen(false);
      }
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const closeSidebar = () => {
    if (isMobile) {
      setIsOpen(false);
    }
  };

  // Get navigation items based on role
  const navItems = (role && navigationConfig[role]) || [];

  // Check if route is active
  const isRouteActive = (href) => {
    return pathname === href || pathname.startsWith(href + "/");
  };

  // Don't render sidebar if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      {/* Mobile Toggle Button */}
      {isMobile && (
        <button
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-50 p-2 bg-pink-500 text-white rounded-lg shadow-lg md:hidden"
          aria-label="Toggle sidebar"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-white text-gray-800 z-40 transition-all duration-300 ease-in-out border-r border-gray-100 shadow-sm
          ${isOpen ? "w-64" : "w-0 md:w-20"} 
          ${isMobile && !isOpen ? "-translate-x-full" : "translate-x-0"}
          md:translate-x-0
        `}
      >
        <div className="flex flex-col h-full justify-between">
          <div>
            {/* Logo/Brand */}
            <div className="p-5 flex items-start gap-2.5">
              <div className="p-2 bg-pink-50 rounded-xl flex items-center justify-center text-pink-500">
                <Star size={24} fill="currentColor" />
              </div>
              <div className={`${!isOpen && "md:hidden"} transition-opacity duration-300`}>
                <h1 className="text-xl font-black text-gray-900 tracking-tight leading-none">
                  TIMS
                </h1>
                <span className="text-[9px] text-gray-400 font-bold tracking-tight block mt-1 leading-none uppercase">
                  Training & Internship
                </span>
                <span className="text-[9px] text-gray-400 font-bold tracking-tight block mt-0.5 leading-none uppercase">
                  Management System
                </span>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="overflow-y-auto max-h-[calc(100vh-280px)] py-2 px-3 no-scrollbar">
              <ul className="space-y-1">
                {navItems.map((item, index) => {
                  const isActive = isRouteActive(item.href);
                  return (
                    <li key={`nav-${index}`}>
                      <Link
                        href={item.href}
                        onClick={closeSidebar}
                        className={`flex items-center p-3 rounded-xl transition-all duration-200 group font-semibold text-sm
                          ${
                            isActive
                              ? "bg-pink-50 text-pink-600 shadow-sm shadow-pink-100"
                              : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                          }
                          ${!isOpen && "md:justify-center md:px-0"}
                        `}
                      >
                        <item.icon
                          size={20}
                          className={`flex-shrink-0 transition-transform duration-200 ${
                            isActive ? "scale-110 text-pink-600" : "text-gray-400 group-hover:scale-110 group-hover:text-gray-600"
                          }`}
                        />

                        <span className={`ml-3 ${!isOpen && "md:hidden"}`}>
                          {item.name}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* Sidebar Footer (Upgrade & Support) */}
          <div className="p-4 space-y-4 border-t border-gray-50">
            {/* Upgrade Card */}
            {isOpen && (
              <div className="p-4 bg-gradient-to-br from-pink-50/70 to-purple-50/60 border border-pink-100/30 rounded-2xl relative overflow-hidden group shadow-sm">
                <div className="space-y-2 relative z-10">
                  <h4 className="text-xs font-black text-gray-950">
                    Upgrade To Pro
                  </h4>
                  <p className="text-[10px] text-gray-500 leading-normal font-semibold">
                    Unlock advanced features and analytics.
                  </p>
                  <button className="w-full py-1.5 px-3 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-xl text-[10px] font-extrabold shadow-sm transition">
                    Upgrade Now
                  </button>
                </div>
                {/* Background decorative circles */}
                <div className="absolute -right-6 -bottom-6 w-20 h-20 rounded-full bg-pink-200/20 group-hover:scale-110 transition duration-300" />
                <div className="absolute -left-6 -top-6 w-16 h-16 rounded-full bg-purple-200/10 group-hover:scale-110 transition duration-300" />
              </div>
            )}

            {/* Help & Support */}
            <div className={`flex items-center gap-2.5 ${!isOpen && "md:justify-center"}`}>
              <div className="p-2 bg-gray-50 rounded-xl text-gray-400">
                <HelpCircle size={18} />
              </div>
              {isOpen && (
                <div>
                  <a href="#" className="text-[11px] font-extrabold text-gray-800 hover:underline">
                    Need Help?
                  </a>
                  <p className="text-[9px] text-gray-400 font-semibold leading-none">
                    Contact Support
                  </p>
                </div>
              )}
            </div>

            {/* Copyright Label */}
            <p className={`text-[10px] text-gray-400 font-semibold ${!isOpen && "md:hidden"}`}>
              © 2025 TIMS {role && `| ${role.charAt(0).toUpperCase() + role.slice(1).toLowerCase()}`}
            </p>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={closeSidebar}
        />
      )}
    </>
  );
};

export default Sidebar;
