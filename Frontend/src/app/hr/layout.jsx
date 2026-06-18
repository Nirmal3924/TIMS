<<<<<<< HEAD
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Sparkles,
  LogOut,
  Menu,
  X,
  UserCheck,
} from "lucide-react";
import useAuthStore from "@/store/authStore";

const navigationItems = [
  { name: "HR Dashboard", href: "/hr", icon: LayoutDashboard },
  { name: "Trainers & Specialization", href: "/hr/trainers", icon: UserCheck },
  { name: "Student Enrollments", href: "/hr/trainers", icon: Users }, // We can also route to trainers or custom path
  { name: "Feedback & Reviews", href: "/hr/feedback", icon: MessageSquare },
];

export default function HRLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      setIsSidebarOpen(!mobile);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push("/auth/login");
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 font-sans antialiased overflow-x-hidden">
      {/* Background ambient glowing shapes */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none z-0" />

      {/* Top Navbar for Mobile */}
      {isMobile && (
        <header className="sticky top-0 z-40 flex items-center justify-between px-6 py-4 bg-[#0d1527]/80 backdrop-blur-md border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/20">
              T
            </div>
            <span className="font-semibold text-lg bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">
              TIMS HR Portal
            </span>
          </div>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-lg transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </header>
      )}

      <div className="flex relative min-h-screen z-10">
        {/* Sidebar Container */}
        <aside
          className={`
            fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#0b1220]/95 lg:bg-[#0b1220]/60 lg:backdrop-blur-xl
            border-r border-slate-800/80 transition-transform duration-300 ease-out flex flex-col justify-between
            ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
            ${isMobile ? "top-[73px]" : "top-0"}
          `}
        >
          <div>
            {/* Header Brand */}
            {!isMobile && (
              <div className="p-6 border-b border-slate-800/60 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">
                  <Sparkles size={20} className="text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-base tracking-wide bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                    TIMS PORTAL
                  </h1>
                  <span className="text-xs text-blue-400/80 font-medium tracking-wider uppercase">
                    HR CONTROLLER
                  </span>
                </div>
              </div>
            )}

            {/* Navigation links */}
            <nav className="p-4 space-y-1.5 mt-4">
              {navigationItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => isMobile && setIsSidebarOpen(false)}
                    className={`
                      flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 group font-medium text-sm
                      ${
                        isActive
                          ? "bg-gradient-to-r from-blue-600/20 to-indigo-600/10 text-blue-400 border-l-2 border-blue-500 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]"
                          : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border-l-2 border-transparent"
                      }
                    `}
                  >
                    <item.icon
                      size={18}
                      className={`transition-colors duration-200 ${
                        isActive ? "text-blue-400" : "text-slate-400 group-hover:text-slate-300"
                      }`}
                    />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* User Profile Info & Logout */}
          <div className="p-4 border-t border-slate-800/60 bg-[#070b15]/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center font-semibold text-slate-300 text-sm border border-slate-700">
                  {user?.name ? user.name.charAt(0).toUpperCase() : "HR"}
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-medium text-slate-200 truncate">
                    {user?.name || "HR Manager"}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {user?.email || "hr@tims.company"}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                title="Log Out"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </aside>

        {/* Content Wrap */}
        <div className={`flex-1 min-w-0 transition-all duration-300 ${isMobile ? "p-4" : "p-8 lg:pl-80 lg:pr-8 lg:py-8"}`}>
          {children}
        </div>
=======
import Sidebar from "@/components/common/Sidebar";
import Navbar from "@/components/common/Navbar";

export default function HRLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="transition-all duration-300 md:ml-20 lg:ml-64">
        <Navbar />
        <main className="p-4 md:p-6 lg:p-8">{children}</main>
>>>>>>> nirmal
      </div>
    </div>
  );
}
