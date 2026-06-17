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
} from "lucide-react";
import useAuthStore from "@/store/authStore";

// Navigation configuration
const navigationConfig = {
  ADMIN: [
    {
      name: "Home",
      href: "/",
      icon: Home,
    },
    {
      section: "Management",
      items: [
        { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
        { name: "Students", href: "/admin/students", icon: Users },
        { name: "Trainers", href: "/admin/trainers", icon: UserCheck },
        { name: "Batches", href: "/admin/batches", icon: GraduationCap },
        { name: "Courses", href: "/admin/courses", icon: BookOpen },
      ],
    },
    {
      section: "Finance & Reports",
      items: [
        { name: "Fees", href: "/admin/fees", icon: DollarSign },
        { name: "Reports", href: "/admin/reports", icon: FileBarChart },
      ],
    },
  ],
  TRAINER: [
    {
      name: "Home",
      href: "/",
      icon: Home,
    },
    {
      section: "Operations",
      items: [
        { name: "Attendance", href: "/trainer/attendance", icon: Calendar },
        { name: "Projects", href: "/trainer/projects", icon: Star },
        { name: "Batches", href: "/trainer/batches", icon: GraduationCap },
        { name: "Students", href: "/trainer/students", icon: Users },
      ],
    },
  ],
  STUDENT: [
    {
      name: "Home",
      href: "/",
      icon: Home,
    },
    {
      section: "My Workspace",
      items: [
        { name: "My Attendance", href: "/student/attendance", icon: Calendar },
        { name: "My Projects", href: "/student/projects", icon: ClipboardList },
        { name: "My Fees", href: "/student/fees", icon: IndianRupee },
        { name: "My Certificates", href: "/student/certificates", icon: Award },
      ],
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
          className="fixed top-4 left-4 z-50 p-2 bg-blue-600 text-white rounded-lg shadow-lg md:hidden"
          aria-label="Toggle sidebar"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-gray-900 text-white z-40 transition-all duration-300 ease-in-out
          ${isOpen ? "w-64" : "w-0 md:w-20"} 
          ${isMobile && !isOpen ? "-translate-x-full" : "translate-x-0"}
          md:translate-x-0
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo/Brand */}
          <div className="p-4 border-b border-gray-700">
            <h1 className={`text-xl font-bold ${!isOpen && "md:hidden"}`}>
              TIMS
            </h1>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-4 px-2">
              {navItems.map((item, index) => {
                // Handle single link items
                if (item.href) {
                  const isActive = isRouteActive(item.href);
                  return (
                    <li key={`single-${index}`}>
                      <Link
                        href={item.href}
                        onClick={closeSidebar}
                        className={`flex items-center p-3 rounded-lg transition-all duration-200 group
                          ${
                            isActive
                              ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                              : "text-gray-300 hover:bg-gray-800 hover:text-white"
                          }
                          ${!isOpen && "md:justify-center md:px-0"}
                        `}
                      >
                        <item.icon
                          size={20}
                          className={`flex-shrink-0 transition-transform duration-200 ${isActive ? "scale-110" : "group-hover:scale-110"}`}
                        />

                        <span className={`ml-3 ${!isOpen && "md:hidden"}`}>
                          {item.name}
                        </span>
                      </Link>
                    </li>
                  );
                }

                // Handle section items
                if (item.section && item.items) {
                  return (
                    <li key={`section-${index}`} className="space-y-1">
                      {/* Section header */}
                      {isOpen && (
                        <p className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          {item.section}
                        </p>
                      )}
                      {/* Section items */}
                      <ul className="space-y-1">
                        {item.items.map((subItem) => {
                          const isActive = isRouteActive(subItem.href);
                          return (
                            <li key={subItem.name}>
                              <Link
                                href={subItem.href}
                                onClick={closeSidebar}
                                className={`flex items-center p-3 rounded-lg transition-all duration-200 group
                                  ${
                                    isActive
                                      ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                                  }
                                  ${!isOpen && "md:justify-center md:px-0"}
                                `}
                              >
                                <subItem.icon
                                  size={20}
                                  className={`flex-shrink-0 transition-transform duration-200 ${isActive ? "scale-110" : "group-hover:scale-110"}`}
                                />

                                <span
                                  className={`ml-3 ${!isOpen && "md:hidden"}`}
                                >
                                  {subItem.name}
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  );
                }

                return null;
              })}
            </ul>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-700">
            <p className={`text-sm text-gray-400 ${!isOpen && "md:hidden"}`}>
              © 2025 TIMS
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
