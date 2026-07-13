"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  User,
  Settings,
  LogOut,
  ChevronDown,
  Bell,
  Menu,
  X,
  Search,
  Sun,
  Moon,
} from "lucide-react";
import GlobalSearch from "@/shared/components/dashboard/GlobalSearch";
import NotificationCenter from "@/shared/components/dashboard/NotificationCenter";
import Button from "@/shared/components/common/Button";
import useAuthStore from "@/store/authStore";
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

const Navbar = ({ hideToggle = false }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, isAuthenticated, logout, isInitialized } = useAuthStore();
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      setIsDarkMode(document.documentElement.classList.contains("dark"));
    }
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    if (typeof window !== "undefined") {
      if (nextDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = () => {
      setIsProfileDropdownOpen(false);
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const toggleProfileDropdown = (e) => {
    e.stopPropagation();
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  const getRoleDisplayName = () => {
    if (role === "ADMIN") return "Super Admin";
    if (role === "TRAINER") return "Trainer";
    if (role === "STUDENT") return "Student";
    if (role === "HR") return "HR Manager";
    return "User";
  };

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-30 px-4 md:px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Left section: Search Bar */}
        <div className="flex items-center gap-4 flex-1">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("toggle-sidebar"))}
            className="md:hidden p-2 text-gray-500 hover:bg-gray-50 rounded-xl transition duration-200"
            aria-label="Toggle Sidebar"
          >
            <Menu size={20} className="text-gray-800" />
          </button>
          {/* Reusable Global Search Bar */}
          <GlobalSearch />
        </div>

        {/* Right section: Notifications & User Profile */}
        <div className="flex items-center gap-5">
          {/* Dark Mode Toggle */}
          {isAuthenticated && (
            <button
              onClick={toggleDarkMode}
              className="p-2.5 hover:bg-gray-50 rounded-xl transition text-gray-650 hover:text-gray-900"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? <Sun size={20} className="text-yellow-500" /> : <Moon size={20} />}
            </button>
          )}

          {/* Reusable Notification Center Component */}
          {isAuthenticated && <NotificationCenter />}

          {/* Profile Dropdown Section */}
          {!isInitialized ? (
            <div className="flex items-center gap-3 p-1.5 rounded-xl">
              <div className="w-9 h-9 rounded-full bg-gray-50 animate-pulse border border-gray-100" />
              <div className="hidden sm:flex flex-col gap-1 text-left">
                <div className="w-20 h-3 bg-gray-50 rounded animate-pulse" />
                <div className="w-12 h-2 bg-gray-50 rounded animate-pulse" />
              </div>
            </div>
          ) : isAuthenticated && user ? (
            <div 
              className="relative"
              onMouseEnter={() => setIsProfileDropdownOpen(true)}
              onMouseLeave={() => setIsProfileDropdownOpen(false)}
            >
              <button
                onClick={toggleProfileDropdown}
                className="flex items-center gap-3 p-1.5 hover:bg-gray-50 rounded-xl transition-all duration-200"
              >
                {/* User Avatar */}
                {getAvatarUrl(user.avatar) ? (
                  <img
                    src={getAvatarUrl(user.avatar)}
                    alt={user.fullName || user.name || "User"}
                    className="w-9 h-9 rounded-full object-cover border border-gray-100"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100 text-indigo-700 text-xs font-black">
                    {getInitials(user.fullName || user.name || "User")}
                  </div>
                )}

                {/* User Text Details */}
                <div className="hidden sm:flex flex-col items-start text-left leading-tight">
                  <span className="text-xs font-bold text-gray-950">
                    {user.fullName || user.name || "Admin User"}
                  </span>
                  <span className="text-[10px] text-gray-400 font-semibold mt-0.5">
                    {getRoleDisplayName()}
                  </span>
                </div>

                {/* Chevron */}
                <ChevronDown
                  size={14}
                  className={`text-gray-400 transition-transform duration-200 ${
                    isProfileDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Dropdown Menu Overlay */}
              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 z-50 animate-in fade-in-50 duration-200">
                  <div className="px-4 py-3 border-b border-gray-50">
                    <p className="text-xs font-bold text-gray-900">
                      {user.fullName || user.name || "Admin User"}
                    </p>
                    <p className="text-[10px] text-gray-400 truncate mt-0.5">
                      {user.email || "admin@tims.com"}
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/profile"
                      className="flex items-center gap-3 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <User size={14} className="text-gray-400" />
                      My Profile
                    </Link>
                    <Link
                      href="/settings"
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
                    className="w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50/50 transition"
                  >
                    <LogOut size={14} className="text-rose-400" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Button variant="primary">
              <Link href="/auth/login" className="text-white text-xs font-bold">
                Login
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Mobile Drawer Navigation overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden py-4 border-t border-gray-50 px-2 animate-in slide-in-from-top duration-300">
          <div className="flex items-center bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5 mb-3">
            <Search size={16} className="text-gray-400 mr-2" />
            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent text-xs font-semibold text-gray-700 placeholder-gray-400 w-full outline-none"
            />
          </div>
        </div>
      )}
    </header>
  );
};

export default React.memo(Navbar);
