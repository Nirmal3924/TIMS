"use client";

import { useState, useEffect, memo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  User,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  FileText,
  Headphones,
  ChevronDown,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import adminService from "@/services/admin.service";

// Navigation configuration
const navigationConfig = {
  ADMIN: [
    {
      name: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: "User Approvals",
      href: "/admin/user-approvals",
      icon: ShieldCheck,
      badge: true,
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
      name: "My Profile",
      href: "/trainer/profile",
      icon: User,
    },
    {
      name: "My Batches",
      href: "/trainer/batches",
      icon: GraduationCap,
    },
    {
      name: "My Students",
      href: "/trainer/students",
      icon: Users,
    },
    {
      name: "Attendance",
      href: "/trainer/attendance",
      icon: Calendar,
    },
    {
      name: "Assignments",
      href: "/trainer/assignments",
      icon: ClipboardList,
    },
    {
      name: "Projects",
      href: "/trainer/projects",
      icon: Star,
    },
    {
      name: "Study Material",
      href: "/trainer/study-material",
      icon: FileText,
    },
    {
      name: "Marks & Grades",
      href: "/trainer/grades",
      icon: TrendingUp,
    },
    {
      name: "Announcements",
      href: "/trainer/announcements",
      icon: Bell,
    },
    {
      name: "Messages",
      href: "/trainer/messages",
      icon: MessageSquare,
    },
    {
      name: "Leave Requests",
      href: "/trainer/leaves",
      icon: Calendar,
    },
    {
      name: "My Schedule",
      href: "/trainer/schedule",
      icon: Calendar,
    },
  ],
  STUDENT: [
    {
      name: "Dashboard",
      href: "/student",
      icon: LayoutDashboard,
    },
    {
      name: "My Profile",
      href: "/student/profile",
      icon: User,
    },
    {
      name: "My Courses",
      href: "/student/courses",
      icon: BookOpen,
    },
    {
      name: "My Batch",
      href: "/student/batch",
      icon: GraduationCap,
    },
    {
      name: "Attendance",
      href: "/student/attendance",
      icon: Calendar,
    },
    {
      name: "Assignments",
      href: "/student/assignments",
      icon: ClipboardList,
    },
    {
      name: "Projects",
      href: "/student/projects",
      icon: Sparkles,
    },
    {
      name: "Study Material",
      href: "/student/study-material",
      icon: FileText,
    },
    {
      name: "Marks & Grades",
      href: "/student/grades",
      icon: TrendingUp,
    },
    {
      name: "Fees & Payments",
      href: "/student/fees",
      icon: IndianRupee,
    },
    {
      name: "Certificates",
      href: "/student/certificates",
      icon: Award,
    },
    {
      name: "Leave Requests",
      href: "/student/leaves",
      icon: Calendar,
    },
    {
      name: "Announcements",
      href: "/student/announcements",
      icon: Bell,
    },
    {
      name: "Messages",
      href: "/student/messages",
      icon: MessageSquare,
    },
    {
      name: "My Schedule",
      href: "/student/schedule",
      icon: Calendar,
    },
  ],
  HR: [
    {
      name: "Dashboard",
      href: "/hr",
      icon: LayoutDashboard,
    },
    {
      name: "Student Enrollments",
      href: "/hr/enrollments",
      icon: UserCheck,
    },
    {
      name: "Student Management",
      href: "/hr/students",
      icon: Users,
    },
    {
      name: "Course Allocation",
      href: "/hr/courses",
      icon: BookOpen,
    },
    {
      name: "Batch Allocation",
      href: "/hr/batches",
      icon: GraduationCap,
    },
    {
      name: "Document Verification",
      href: "/hr/documents",
      icon: ClipboardList,
    },
    {
      name: "Fee Collection",
      href: "/hr/fees",
      icon: IndianRupee,
    },
    {
      name: "Communication",
      href: "/hr/communication",
      icon: MessageSquare,
    },
    {
      name: "ID Card Management",
      href: "/hr/id-cards",
      icon: User,
    },
    {
      name: "Leave Requests",
      href: "/hr/leaves",
      icon: Calendar,
    },
    {
      name: "Reports",
      href: "/hr/reports",
      icon: FileBarChart,
    },
  ],
};

import { getBackendUrl } from "@/services/api";

const getAvatarUrl = (avatar) => {
  if (!avatar) return null;
  if (avatar.startsWith("http://") || avatar.startsWith("https://")) return avatar;
  return getBackendUrl(avatar);
};

const getInitials = (name) => {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [pendingApprovals, setPendingApprovals] = useState(0);
  const pathname = usePathname();
  const router = useRouter();
  const role = useAuthStore((state) => state.role);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  // Fetch pending approvals count if user is admin
  useEffect(() => {
    if (role === "ADMIN" && isAuthenticated) {
      const fetchPendingCount = async () => {
        try {
          const result = await adminService.getStats();
          if (result.data?.pending !== undefined) {
            setPendingApprovals(result.data.pending);
          }
        } catch (error) {
          console.error("Failed to fetch pending approvals:", error);
        }
      };
      fetchPendingCount();
    }
  }, [role, isAuthenticated]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      const container = document.getElementById("sidebar-profile-card-container");
      if (container && !container.contains(e.target)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // Listen for toggle-sidebar custom event from Navbar
  useEffect(() => {
    const handleToggle = () => {
      setIsOpen((prev) => !prev);
    };
    window.addEventListener("toggle-sidebar", handleToggle);
    return () => window.removeEventListener("toggle-sidebar", handleToggle);
  }, []);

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

  // Get navigation items based on role (Unified list for ADMIN and HR)
  const navItems = (role === "ADMIN" || role === "HR") 
    ? [
        {
          name: "Dashboard",
          href: role === "ADMIN" ? "/admin" : "/hr",
          icon: LayoutDashboard,
        },
        {
          name: "User Approvals",
          href: role === "ADMIN" ? "/admin/user-approvals" : "/hr/user-approvals",
          icon: ShieldCheck,
          badge: true,
        },
        {
          name: "Student Enrollments",
          href: role === "ADMIN" ? "/admin/enrollments" : "/hr/approvals",
          icon: UserCheck,
        },
        {
          name: "Students",
          href: role === "ADMIN" ? "/admin/students" : "/hr/students",
          icon: Users,
        },
        {
          name: "Trainers",
          href: role === "ADMIN" ? "/admin/trainers" : "/hr/trainers",
          icon: UserCheck,
        },
        {
          name: "Courses",
          href: role === "ADMIN" ? "/admin/courses" : "/hr/courses",
          icon: BookOpen,
        },
        {
          name: "Batches",
          href: role === "ADMIN" ? "/admin/batches" : "/hr/batches",
          icon: GraduationCap,
        },
        {
          name: "Attendance",
          href: role === "ADMIN" ? "/admin/attendance" : "/hr/attendance",
          icon: Calendar,
        },
        {
          name: "Assignments",
          href: role === "ADMIN" ? "/admin/assignments" : "/hr/assignments",
          icon: ClipboardList,
        },
        {
          name: "Projects",
          href: role === "ADMIN" ? "/admin/projects" : "/hr/projects",
          icon: Sparkles,
        },
        {
          name: "Document Verification",
          href: "/hr/documents",
          icon: ClipboardList,
        },
        {
          name: "Fees Management",
          href: role === "ADMIN" ? "/admin/fees" : "/hr/fees",
          icon: IndianRupee,
        },
        {
          name: "Communication",
          href: role === "ADMIN" ? "/admin/communication" : "/hr/communication",
          icon: MessageSquare,
        },
        {
          name: "ID Card Management",
          href: "/hr/id-cards",
          icon: User,
        },
        {
          name: "Leave Requests",
          href: role === "ADMIN" ? "/admin/leaves" : "/hr/leaves",
          icon: Calendar,
        },
        {
          name: "Reports & Analytics",
          href: role === "ADMIN" ? "/admin/reports" : "/hr/reports",
          icon: FileBarChart,
        },
      ]
    : ((role && navigationConfig[role]) || []);

  // Check if route is active
  const isRouteActive = (href) => {
    return pathname === href || pathname.startsWith(href + "/");
  };

  // Render a loading skeleton during hydration to prevent flashing or sudden layout shift
  if (!isInitialized) {
    return (
      <aside className="fixed top-0 left-0 h-full bg-white z-40 border-r border-gray-100 shadow-sm w-0 md:w-20 lg:w-64 animate-pulse">
        <div className="flex flex-col h-full justify-between p-5">
          <div className="space-y-4">
            <div className="h-10 w-10 bg-gray-50 rounded-xl"></div>
            <div className="h-4 w-32 bg-gray-50 rounded mt-4"></div>
            <div className="space-y-3 pt-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-9 bg-gray-50 rounded-xl w-full"></div>
              ))}
            </div>
          </div>
          <div className="h-12 bg-gray-55 rounded-2xl w-full"></div>
        </div>
      </aside>
    );
  }

  // Don't render sidebar if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-white text-gray-800 z-40 transition-all duration-300 ease-in-out border-r border-gray-100 shadow-sm
          ${isMobile ? "w-64" : (isOpen ? "w-64" : "w-20")} 
          ${isMobile && !isOpen ? "-translate-x-full" : "translate-x-0"}
          md:translate-x-0
        `}
      >
        <div className="flex flex-col h-full justify-between">
          <div>
            {/* Logo/Brand */}
            <div className="p-5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {isOpen ? (
                  <>
                    <div className="p-2 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-650">
                      <Star size={24} fill="currentColor" />
                    </div>
                    <div className="transition-opacity duration-300">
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
                  </>
                ) : (
                  <button
                    onClick={toggleSidebar}
                    className="p-2 mx-auto text-gray-500 hover:bg-gray-50 rounded-xl transition duration-200 flex items-center justify-center"
                    aria-label="Open Sidebar"
                  >
                    <Menu size={20} className="text-gray-800" />
                  </button>
                )}
              </div>

              {isOpen && (
                <button
                  onClick={toggleSidebar}
                  className="p-1.5 text-gray-500 hover:bg-gray-50 rounded-xl transition duration-200"
                  aria-label="Close Sidebar"
                >
                  <Menu size={20} className="text-gray-800" />
                </button>
              )}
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
                        onClick={async (e) => {
                          if (item.isLogout) {
                            e.preventDefault();
                            await logout();
                            router.replace("/");
                          } else {
                            closeSidebar();
                          }
                        }}
                        className={`flex items-center justify-between p-3 rounded-xl transition-all duration-200 group font-semibold text-sm
                          ${
                            isActive
                              ? "bg-indigo-50 text-indigo-650 shadow-sm shadow-indigo-100"
                              : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                          }
                          ${!isOpen && "md:justify-center md:px-0"}
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon
                            size={20}
                            className={`flex-shrink-0 transition-transform duration-200 ${
                              isActive ? "scale-110 text-indigo-650" : "text-gray-400 group-hover:scale-110 group-hover:text-gray-600"
                            }`}
                          />

                          <span className={`${!isOpen && "md:hidden"}`}>
                            {item.name}
                          </span>
                        </div>

                        {/* Badge for pending approvals */}
                        {item.badge && (role === "ADMIN" || role === "HR") && pendingApprovals > 0 && (
                          <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-500 text-white shadow-sm ${!isOpen && "md:hidden"}`}>
                            {pendingApprovals}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 space-y-3.5 border-t border-gray-50 bg-white">
            {/* Need Help? Card */}
            {isOpen ? (
              <a
                href="#"
                className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md hover:border-indigo-100 transition duration-200"
              >
                <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-650 flex items-center justify-center">
                  <Headphones size={20} className="stroke-[2.5]" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-gray-900 leading-tight">
                    Need Help?
                  </h4>
                  <p className="text-[10px] text-gray-400 font-bold mt-0.5 leading-none">
                    Contact Support
                  </p>
                </div>
              </a>
            ) : (
              <div className="flex justify-center">
                <a
                  href="#"
                  className="p-2.5 bg-indigo-50 text-indigo-650 rounded-xl hover:bg-indigo-100 transition"
                  title="Need Help?"
                >
                  <Headphones size={20} className="stroke-[2.5]" />
                </a>
              </div>
            )}

            {/* Profile Card Container */}
            <div id="sidebar-profile-card-container" className="relative">
              {isOpen ? (
                <div 
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="flex items-center justify-between p-2.5 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition duration-200 cursor-pointer relative"
                >
                  <div className="flex items-center gap-3">
                    {getAvatarUrl(user?.avatar) ? (
                      <img
                        src={getAvatarUrl(user?.avatar)}
                        alt={user?.fullName || "User"}
                        className="w-10 h-10 rounded-full object-cover border border-gray-50 shadow-sm"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100 text-indigo-700 text-xs font-black">
                        {getInitials(user?.fullName || user?.name || "User")}
                      </div>
                    )}
                    <div className="flex flex-col items-start leading-tight">
                      <span className="text-xs font-black text-gray-900 truncate max-w-[120px]">
                        {user?.fullName || user?.name || "Nirmal Kumar"}
                      </span>
                      <span className="text-[10px] text-gray-400 font-bold mt-0.5 leading-none">
                        {role === "ADMIN" ? "Admin" : role === "TRAINER" ? "Trainer" : role === "HR" ? "HR Manager" : "Student"}
                      </span>
                    </div>
                  </div>
                  <ChevronDown size={14} className="text-gray-400 mr-1" />

                  {/* Dropdown Menu Overlay */}
                  {isProfileDropdownOpen && (
                    <div 
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 z-50 animate-in fade-in-50 duration-200"
                    >
                      <div className="px-4 py-2 border-b border-gray-50">
                        <p className="text-xs font-bold text-gray-900 truncate">
                          {user?.fullName || user?.name || "Nirmal Kumar"}
                        </p>
                        <p className="text-[9px] text-gray-400 truncate mt-0.5">
                          {user?.email || "nirmal@tims.com"}
                        </p>
                      </div>

                      <div className="py-1">
                        <Link
                          href={role === "ADMIN" ? "/admin/profile" : role === "TRAINER" ? "/trainer/profile" : role === "HR" ? "/hr/profile" : "/student/profile"}
                          className="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
                          onClick={() => setIsProfileDropdownOpen(false)}
                        >
                          <User size={14} className="text-gray-400" />
                          My Profile
                        </Link>
                        <Link
                          href={role === "ADMIN" ? "/admin/settings" : role === "TRAINER" ? "/trainer/settings" : role === "HR" ? "/hr/settings" : "/student/settings"}
                          className="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
                          onClick={() => setIsProfileDropdownOpen(false)}
                        >
                          <Settings size={14} className="text-gray-400" />
                          Settings
                        </Link>
                      </div>

                      <div className="border-t border-gray-50 my-1"></div>
                      
                      <button
                        onClick={async () => {
                          setIsProfileDropdownOpen(false);
                          await logout();
                          router.replace("/");
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50/50 transition text-left"
                      >
                        <LogOut size={14} className="text-rose-400" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div 
                  className="flex justify-center relative cursor-pointer"
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                >
                  {getAvatarUrl(user?.avatar) ? (
                    <img
                      src={getAvatarUrl(user?.avatar)}
                      alt={user?.fullName || "User"}
                      className="w-9 h-9 rounded-full object-cover border border-gray-50 shadow-sm"
                      title={user?.fullName || "User"}
                    />
                  ) : (
                    <div 
                      className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100 text-indigo-700 text-xs font-black"
                      title={user?.fullName || user?.name || "User"}
                    >
                      {getInitials(user?.fullName || user?.name || "User")}
                    </div>
                  )}

                  {isProfileDropdownOpen && (
                    <div 
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-full left-10 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 z-50 animate-in fade-in-50 duration-200"
                    >
                      <div className="px-4 py-2 border-b border-gray-50">
                        <p className="text-xs font-bold text-gray-900 truncate">
                          {user?.fullName || user?.name || "Nirmal Kumar"}
                        </p>
                      </div>

                      <div className="py-1">
                        <Link
                          href={role === "ADMIN" ? "/admin/profile" : role === "TRAINER" ? "/trainer/profile" : role === "HR" ? "/hr/profile" : "/student/profile"}
                          className="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
                          onClick={() => setIsProfileDropdownOpen(false)}
                        >
                          <User size={14} className="text-gray-400" />
                          Profile
                        </Link>
                        <Link
                          href={role === "ADMIN" ? "/admin/settings" : role === "TRAINER" ? "/trainer/settings" : role === "HR" ? "/hr/settings" : "/student/settings"}
                          className="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
                          onClick={() => setIsProfileDropdownOpen(false)}
                        >
                          <Settings size={14} className="text-gray-400" />
                          Settings
                        </Link>
                      </div>

                      <div className="border-t border-gray-50 my-1"></div>

                      <button
                        onClick={async () => {
                          setIsProfileDropdownOpen(false);
                          await logout();
                          router.replace("/");
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50/50 transition text-left"
                      >
                        <LogOut size={14} className="text-rose-400" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Copyright Label */}
            {isOpen && (
              <p className="text-[9px] text-gray-400 font-bold text-center mt-1">
                © 2026 TIMS
              </p>
            )}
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

export default memo(Sidebar);
