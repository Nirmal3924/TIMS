"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  GraduationCap,
  BookOpen,
  DollarSign,
  Calendar,
  Star,
  ClipboardList,
  IndianRupee,
  Award,
  Clock,
  Server,
  Shield,
  Zap,
  Lock,
  TrendingUp,
  MessageSquare,
  Bell,
  Activity,
  Database,
  Network,
  Cpu,
  MemoryStick,
  Globe,
  ShieldCheck,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import useAuthStore from "@/store/authStore";

// Hook to handle client-side only rendering
const useIsClient = () => {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);
  return isClient;
};

// Role-based shortcut configuration
const roleShortcuts = {
  ADMIN: [
    {
      name: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      gradient: "from-blue-500 to-blue-600",
      description: "Overview & analytics",
    },
    {
      name: "Students",
      href: "/admin/students",
      icon: Users,
      gradient: "from-green-500 to-green-600",
      description: "Manage students",
    },
    {
      name: "Trainers",
      href: "/admin/trainers",
      icon: UserCheck,
      gradient: "from-purple-500 to-purple-600",
      description: "Trainer management",
    },
    {
      name: "Batches",
      href: "/admin/batches",
      icon: GraduationCap,
      gradient: "from-orange-500 to-orange-600",
      description: "Batch schedules",
    },
    {
      name: "Courses",
      href: "/admin/courses",
      icon: BookOpen,
      gradient: "from-pink-500 to-pink-600",
      description: "Course catalog",
    },
    {
      name: "Fees",
      href: "/admin/fees",
      icon: DollarSign,
      gradient: "from-teal-500 to-teal-600",
      description: "Fee management",
    },
  ],
  TRAINER: [
    {
      name: "Attendance",
      href: "/trainer/attendance",
      icon: Calendar,
      gradient: "from-blue-500 to-blue-600",
      description: "Mark attendance",
    },
    {
      name: "Projects",
      href: "/trainer/projects",
      icon: Star,
      gradient: "from-yellow-500 to-yellow-600",
      description: "Evaluate projects",
    },
    {
      name: "Batches",
      href: "/trainer/batches",
      icon: GraduationCap,
      gradient: "from-purple-500 to-purple-600",
      description: "My batches",
    },
  ],
  STUDENT: [
    {
      name: "My Attendance",
      href: "/student/attendance",
      icon: Calendar,
      gradient: "from-blue-500 to-blue-600",
      description: "View attendance",
    },
    {
      name: "My Projects",
      href: "/student/projects",
      icon: ClipboardList,
      gradient: "from-purple-500 to-purple-600",
      description: "Submit projects",
    },
    {
      name: "My Fees",
      href: "/student/fees",
      icon: IndianRupee,
      gradient: "from-green-500 to-green-600",
      description: "Fee details",
    },
    {
      name: "My Certificates",
      href: "/student/certificates",
      icon: Award,
      gradient: "from-yellow-500 to-yellow-600",
      description: "Certificates",
    },
  ],
  HR: [
    { name: 'HR Overview', href: '/hr', icon: ShieldCheck, color: 'from-blue-500 to-indigo-600', desc: 'Faculty allocation monitoring logs' },
    { name: 'Trainers Registry', href: '/hr/trainers', icon: UserCheck, color: 'from-violet-500 to-purple-600', desc: 'Onboard faculty members & profiles' },
    { name: 'Clearance Approvals', href: '/hr/approvals', icon: ClipboardList, color: 'from-amber-500 to-orange-600', desc: 'Audit student certificate compliance' },
  ],
};

// System features grid
const features = [
  {
    title: "Smart Analytics",
    description:
      "Real-time insights and data visualization for better decision-making",
    icon: TrendingUp,
    gradient: "from-blue-500 to-cyan-500",
    stats: "23 Reports",
  },
  {
    title: "Secure Access",
    description: "Role-based authentication with end-to-end encryption",
    icon: Shield,
    gradient: "from-green-500 to-emerald-500",
    stats: "100% Secure",
  },
  {
    title: "Lightning Fast",
    description: "Optimized performance with modern tech stack",
    icon: Zap,
    gradient: "from-yellow-500 to-orange-500",
    stats: "200ms Avg",
  },
  {
    title: "Data Protection",
    description: "Enterprise-grade security and data backup systems",
    icon: Lock,
    gradient: "from-purple-500 to-violet-500",
    stats: "Daily Backups",
  },
  {
    title: "Real-time Updates",
    description: "Live notifications and instant communication",
    icon: Bell,
    gradient: "from-pink-500 to-rose-500",
    stats: "Push Alerts",
  },
  {
    title: "Activity Logs",
    description: "Comprehensive audit trail and system monitoring",
    icon: Activity,
    gradient: "from-teal-500 to-cyan-500",
    stats: "Full History",
  },
];

// Performance metrics
const performanceMetrics = [
  {
    label: "CPU Usage",
    value: 34,
    max: 100,
    gradient: "from-blue-500 to-blue-600",
    icon: Cpu,
    status: "good",
  },
  {
    label: "Memory Usage",
    value: 68,
    max: 100,
    gradient: "from-purple-500 to-purple-600",
    icon: MemoryStick,
    status: "warning",
  },
  {
    label: "Database",
    value: 95,
    max: 100,
    gradient: "from-green-500 to-green-600",
    icon: Database,
    status: "good",
  },
  {
    label: "Network",
    value: 88,
    max: 100,
    gradient: "from-teal-500 to-teal-600",
    icon: Network,
    status: "good",
  },
];

// Top Navigation Bar Component
const TopNavBar = () => {
  const router = useRouter();
  const role = useAuthStore((state) => state.role);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-white/50 shadow-lg shadow-blue-500/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="p-2 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform duration-300">
              <GraduationCap size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 via-blue-700 to-purple-700 bg-clip-text text-transparent">
                TIMS
              </h1>
              <p className="text-xs font-semibold text-blue-600 tracking-wide -mt-1">
                Training System
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border border-blue-100">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-md">
                    <span className="text-white font-bold">
                      {(user?.name || user?.email || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                  </div>
                  <div className="hidden lg:block">
                    <p className="font-semibold text-gray-900 text-sm">
                      {user?.name || user?.email}
                    </p>
                    <p className="text-xs text-gray-500">{role}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      router.push(
                        role ? `/${role.toLowerCase()}` : "/auth/login",
                      )
                    }
                    className="group px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 flex items-center gap-2"
                  >
                    <LayoutDashboard size={18} />
                    <span>Dashboard</span>
                    <ArrowUpRight
                      size={16}
                      className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    />
                  </button>

                  <button
                    onClick={handleLogout}
                    className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-all duration-300 hover:scale-105 flex items-center gap-2"
                  >
                    <LogOut size={18} />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/auth/login"
                  className="group px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 flex items-center gap-2"
                >
                  Sign In
                  <ArrowUpRight
                    size={16}
                    className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  />
                </Link>
                <Link
                  href="/auth/register"
                  className="px-5 py-2.5 bg-white/80 hover:bg-white text-gray-900 font-semibold rounded-xl shadow-lg shadow-gray-200/50 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 backdrop-blur border border-gray-100"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
          >
            {isMenuOpen ? (
              <X size={24} className="text-gray-700" />
            ) : (
              <Menu size={24} className="text-gray-700" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-xl border-b border-gray-100 shadow-lg">
          <div className="px-4 py-4 space-y-3">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">
                      {(user?.name || user?.email || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {user?.name || user?.email}
                    </p>
                    <p className="text-xs text-gray-500">{role}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    router.push(
                      role ? `/${role.toLowerCase()}` : "/auth/login",
                    );
                    setIsMenuOpen(false);
                  }}
                  className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl flex items-center justify-center gap-2"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full px-4 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl flex items-center justify-center gap-2"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

// System Status Card
const SystemStatusCard = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [serverStatus, setServerStatus] = useState("online");
  const isClient = useIsClient();

  useEffect(() => {
    if (!isClient) return;
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    const statusInterval = setInterval(() => {
      setServerStatus(Math.random() > 0.05 ? "online" : "offline");
    }, 5000);

    return () => {
      clearInterval(timeInterval);
      clearInterval(statusInterval);
    };
  }, [isClient]);

  const formatTime = (date) => {
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString("en-IN", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-xl border border-white/20 shadow-xl">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10" />
      <div className="relative p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Server size={20} className="text-blue-600" />
              <h3 className="text-lg font-bold text-gray-900">System Status</h3>
            </div>
            <p className="text-sm text-gray-600">Real-time monitoring</p>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`w-3 h-3 rounded-full animate-pulse ${serverStatus === "online" ? "bg-green-500" : "bg-red-500"}`}
            />
            <span
              className={`text-sm font-semibold ${serverStatus === "online" ? "text-green-600" : "text-red-600"}`}
            >
              {serverStatus === "online" ? "ONLINE" : "OFFLINE"}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-500/5 to-cyan-500/5 rounded-2xl border border-blue-500/10">
            <Clock size={20} className="text-blue-600" />
            <div className="flex-1">
              <p className="text-xs text-gray-500 font-medium">Server Time</p>
              <p className="text-xl font-bold text-gray-900 font-mono">
                {isClient ? formatTime(currentTime) : "--:--:--"}
              </p>
            </div>
          </div>

          <div className="p-4 bg-gradient-to-r from-purple-500/5 to-pink-500/5 rounded-2xl border border-purple-500/10">
            <p className="text-sm text-gray-700 font-medium mb-1">
              Current Date
            </p>
            <p className="text-gray-900">
              {isClient ? formatDate(currentTime) : "Loading..."}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              {
                icon: Globe,
                label: "API",
                color: "text-blue-600",
                bg: "bg-blue-100",
              },
              {
                icon: Database,
                label: "DB",
                color: "text-green-600",
                bg: "bg-green-100",
              },
              {
                icon: ShieldCheck,
                label: "Security",
                color: "text-purple-600",
                bg: "bg-purple-100",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center p-3 bg-white rounded-xl border border-gray-100 shadow-sm"
              >
                <div className={`p-2 rounded-lg ${item.bg} mb-2`}>
                  <item.icon size={16} className={item.color} />
                </div>
                <span className="text-xs font-medium text-gray-700">
                  {item.label}
                </span>
                <CheckCircle2 size={12} className="text-green-500 mt-1" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Performance Metrics Panel
const PerformancePanel = () => {
  const isClient = useIsClient();

  return (
    <div className="relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-xl border border-white/20 shadow-xl">
      <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-blue-500/10" />
      <div className="relative p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Performance Metrics
            </h3>
            <p className="text-sm text-gray-600">System health indicators</p>
          </div>
          <Activity size={20} className="text-green-600" />
        </div>

        <div className="space-y-4">
          {performanceMetrics.map((metric, idx) => {
            const Icon = metric.icon;
            const isWarning = metric.value > 75;
            return (
              <div key={idx} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-gray-100`}>
                      <Icon
                        size={16}
                        className={
                          isWarning ? "text-orange-600" : "text-gray-700"
                        }
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                      {metric.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {isWarning ? (
                      <AlertCircle size={14} className="text-orange-500" />
                    ) : (
                      <CheckCircle2 size={14} className="text-green-500" />
                    )}
                    <span
                      className={`text-sm font-bold ${isWarning ? "text-orange-600" : "text-gray-900"}`}
                    >
                      {metric.value}%
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${metric.gradient} transition-all duration-1000 ease-out`}
                    style={{ width: isClient ? `${metric.value}%` : "0%" }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Glassmorphism Card
const GlassCard = ({ children, className = "" }) => (
  <div
    className={`relative overflow-hidden rounded-3xl bg-white/70 backdrop-blur-xl border border-white/30 shadow-xl hover:shadow-2xl transition-all duration-300 ${className}`}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent" />
    <div className="relative">{children}</div>
  </div>
);

export default function HomePage() {
  const router = useRouter();
  const role = useAuthStore((state) => state.role);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrateFromStorage = useAuthStore((state) => state.hydrateFromStorage);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const shortcuts = role ? roleShortcuts[role] || [] : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] bg-purple-400/20 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
      <div className="absolute top-1/2 left-1/2 w-[24rem] h-[24rem] bg-cyan-400/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />

      {/* Top Navigation Bar */}
      <TopNavBar />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {/* Hero Section */}
        <div className="mb-10">
          <div className="text-center max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
              Welcome to{" "}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                TIMS
              </span>
            </h2>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
              Streamline your training operations with intelligent automation,
              real-time analytics, and seamless collaboration. A comprehensive
              platform designed for modern training institutes.
            </p>
          </div>
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Content Area - Double Column System */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Shortcuts - Double Column Grid */}
            {isAuthenticated && shortcuts.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-100 rounded-xl">
                    <Star size={22} className="text-yellow-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Quick Shortcuts
                    </h2>
                    <p className="text-sm text-gray-600">
                      Access your most used features
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {shortcuts.map((shortcut, index) => {
                    const Icon = shortcut.icon;
                    const shortcutGradient = shortcut.gradient || shortcut.color || "from-blue-500 to-indigo-600";
                    const shortcutDescription = shortcut.description || shortcut.desc || "";
                    return (
                      <Link
                        key={index}
                        href={shortcut.href}
                        className="group relative overflow-hidden"
                      >
                        <GlassCard className="p-5 hover:scale-[1.02] transition-all duration-300">
                          <div
                            className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                            style={{
                              background: `linear-gradient(135deg, ${shortcutGradient.split(" ")[0].replace("from-", "")}15, ${shortcutGradient.split(" ")[1]?.replace("to-", "")}15)`,
                            }}
                          />
                          <div className="relative flex items-start gap-4">
                            <div
                              className={`p-4 rounded-2xl bg-gradient-to-br ${shortcutGradient} shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 flex-shrink-0`}
                            >
                              <Icon size={28} className="text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-gray-900 text-lg mb-1 group-hover:text-blue-700 transition-colors">
                                {shortcut.name}
                              </h3>
                              <p className="text-sm text-gray-600 leading-relaxed">
                                {shortcutDescription}
                              </p>
                            </div>
                            <ArrowUpRight
                              size={20}
                              className="text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all flex-shrink-0"
                            />
                          </div>
                        </GlassCard>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* System Features - Enhanced Grid */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl">
                  <Zap size={22} className="text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    System Features
                  </h2>
                  <p className="text-sm text-gray-600">
                    Powerful tools to manage your institute
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {features.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <div key={index} className="group">
                      <GlassCard className="p-5 hover:scale-[1.01] transition-all duration-300">
                        <div className="flex items-start gap-4">
                          <div
                            className={`p-4 rounded-2xl bg-gradient-to-br ${feature.gradient} shadow-lg group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 flex-shrink-0`}
                          >
                            <Icon size={28} className="text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                                {feature.title}
                              </h3>
                              <span className="px-3 py-1 bg-gray-100 text-xs font-semibold text-gray-700 rounded-full">
                                {feature.stats}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 leading-relaxed">
                              {feature.description}
                            </p>
                          </div>
                        </div>
                      </GlassCard>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Sidebar - Compact Cards */}
          <div className="space-y-6">
            {/* System Status */}
            <SystemStatusCard />

            {/* Performance Metrics */}
            <PerformancePanel />

            {/* Quick Stats (only for authenticated users) */}
            {isAuthenticated && (
              <GlassCard className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl">
                    <TrendingUp size={20} className="text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      Quick Stats
                    </h3>
                    <p className="text-sm text-gray-600">Today's overview</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {[
                    {
                      label: "Active Batches",
                      value: "23",
                      color: "text-blue-600",
                      bg: "bg-blue-50",
                    },
                    {
                      label: "Total Students",
                      value: "1,234",
                      color: "text-green-600",
                      bg: "bg-green-50",
                    },
                    {
                      label: "Active Trainers",
                      value: "45",
                      color: "text-purple-600",
                      bg: "bg-purple-50",
                    },
                  ].map((stat, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100"
                    >
                      <span className="text-sm font-medium text-gray-700">
                        {stat.label}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className={`text-xl font-bold ${stat.color}`}>
                          {stat.value}
                        </span>
                        <CheckCircle2 size={14} className="text-green-500" />
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            )}

            {/* About TIMS */}
            <GlassCard className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <MessageSquare size={20} className="text-blue-600" />
                <h3 className="text-lg font-bold text-gray-900">About TIMS</h3>
              </div>
              <div className="space-y-4">
                <p className="text-sm text-gray-600 leading-relaxed">
                  TIMS is a comprehensive platform for managing training
                  programs, student records, attendance tracking, and project
                  evaluations.
                </p>
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span>Version</span>
                    <span className="font-semibold text-gray-900">2.0.0</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>© 2025 TIMS</span>
                    <span className="text-green-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 size={12} />
                      All rights reserved
                    </span>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
}
