"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User,
  Settings,
  LogOut,
  ChevronDown,
  Bell,
  Menu,
  X,
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import Button from "./Button";

const Navbar = () => {
  const pathname = usePathname();
  const { user, role, isAuthenticated, logout } = useAuthStore();
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Get role badge color
  const getRoleBadgeColor = () => {
    switch (role) {
      case "ADMIN":
        return "bg-purple-100 text-purple-800";
      case "TRAINER":
        return "bg-blue-100 text-blue-800";
      case "STUDENT":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Get role display name
  const getRoleDisplayName = () => {
    switch (role) {
      case "ADMIN":
        return "Administrator";
      case "TRAINER":
        return "Trainer";
      case "STUDENT":
        return "Student";
      default:
        return "User";
    }
  };

  // Get user initials
  const getUserInitials = () => {
    if (!user) return "U";
    const name = user.fullName || user.name || "";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = () => {
      setIsProfileDropdownOpen(false);
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // Toggle dropdown
  const toggleProfileDropdown = (e) => {
    e.stopPropagation();
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  // Get navigation links based on role
  const getNavLinks = () => {
    if (!isAuthenticated || !role) return [];
    switch (role) {
      case "ADMIN":
        return [
          { href: "/admin", label: "Dashboard" },
          { href: "/admin/users", label: "Users" },
          { href: "/admin/courses", label: "Courses" },
          { href: "/admin/batches", label: "Batches" },
        ];
      case "TRAINER":
        return [
          { href: "/trainer", label: "Dashboard" },
          { href: "/trainer/students", label: "Students" },
          { href: "/trainer/assignments", label: "Assignments" },
          { href: "/trainer/attendance", label: "Attendance" },
        ];
      case "STUDENT":
        return [
          { href: "/student", label: "Dashboard" },
          { href: "/student/courses", label: "Courses" },
          { href: "/student/assignments", label: "Assignments" },
          { href: "/student/attendance", label: "Attendance" },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left section - Logo/Brand */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Link href="/" className="text-xl font-bold text-gray-900">
              TIMS
            </Link>

            {/* Navigation links (desktop only) */}
            {isAuthenticated && navLinks.length > 0 && (
              <nav className="hidden md:flex items-center gap-1 ml-8">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      pathname === link.href
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            )}
          </div>

          {/* Right section - User profile */}
          <div className="flex items-center gap-4">
            {/* Notifications (hidden on mobile) */}
            {isAuthenticated && (
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative">
                <Bell size={20} className="text-gray-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
            )}

            {/* Profile dropdown */}
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={toggleProfileDropdown}
                  className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  {/* User avatar/initials */}
                  <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-medium">
                    {getUserInitials()}
                  </div>

                  {/* User info (hidden on mobile) */}
                  <div className="hidden sm:flex flex-col items-start">
                    <span className="text-sm font-medium text-gray-900">
                      {user.fullName || user.name || "User"}
                    </span>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${getRoleBadgeColor()}`}
                    >
                      {getRoleDisplayName()}
                    </span>
                  </div>

                  {/* Chevron */}
                  <ChevronDown
                    size={16}
                    className={`text-gray-500 transition-transform ${isProfileDropdownOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {/* Dropdown menu */}
                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                    {/* User info header */}
                    <div className="px-4 py-3 border-b border-gray-200">
                      <p className="text-sm font-medium text-gray-900">
                        {user.fullName || user.name || "User"}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {user.email || ""}
                      </p>
                    </div>

                    {/* Menu items */}
                    <div className="py-1">
                      <Link
                        href="/profile"
                        className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                        onClick={() => setIsProfileDropdownOpen(false)}
                      >
                        <User size={16} />
                        My Profile
                      </Link>
                      <Link
                        href="/settings"
                        className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                        onClick={() => setIsProfileDropdownOpen(false)}
                      >
                        <Settings size={16} />
                        Settings
                      </Link>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-gray-200 my-1"></div>

                    {/* Logout button */}
                    <button
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // If not authenticated, show login button
              <Button variant="primary">
                <Link href="/auth/login" className="text-white">
                  Login
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            {isAuthenticated && navLinks.length > 0 && (
              <nav className="flex flex-col gap-1 mb-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                      pathname === link.href
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
