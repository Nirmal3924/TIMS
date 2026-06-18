"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Calendar,
  Users,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Volume2,
  ChevronRight,
  User,
  GraduationCap,
  Sparkles,
  Search,
  Bell,
  Sun,
  Moon,
  ArrowRight,
  Check,
  Building,
  Award,
  Layers,
  Laptop,
  Briefcase,
  MessageSquare,
  ShieldCheck,
  FileText,
  X,
  Phone,
  Mail,
} from "lucide-react";

export default function StudentPortal() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState("Home");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Simulation State:
  // "UNENROLLED" - Prospective student, elegant empty state
  // "PENDING" - Enrolled but waiting for HR approval
  // "APPROVED" - HR approved, displays details and "Go To Student Dashboard"
  const [enrollmentState, setEnrollmentState] = useState("UNENROLLED");
  const [enrolledCourse, setEnrolledCourse] = useState(null);

  // Setup initial mock data
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Courses data
  const courses = [
    {
      id: "mern",
      name: "MERN Stack Development",
      duration: "4 Months",
      location: "Sector 62, Noida Campus",
      trainer: "Prashant Sir",
      startDate: "July 05, 2026",
      timing: "10:30 AM - 12:30 PM",
      seats: 8,
      fee: "₹35,000",
      color: "from-pink-100 to-indigo-100",
      textColor: "text-indigo-600",
      badgeBg: "bg-indigo-50 border-indigo-100/40",
      tags: ["React", "Node.js", "Express", "MongoDB"],
      description: "Master full stack development with modern JavaScript. Build real-world projects and earn dual certificates.",
    },
    {
      id: "java",
      name: "Java Full Stack",
      duration: "6 Months",
      location: "Sector 18, Noida Campus",
      trainer: "Animesh Sir",
      startDate: "July 12, 2026",
      timing: "02:00 PM - 04:30 PM",
      seats: 12,
      fee: "₹42,000",
      color: "from-purple-100 to-pink-100",
      textColor: "text-purple-600",
      badgeBg: "bg-purple-50 border-purple-100/40",
      tags: ["Java", "Spring Boot", "Hibernate", "React"],
      description: "Enterprise-level application development training covering Hibernate, Spring Boot, Microservices, and cloud deployment.",
    },
    {
      id: "python",
      name: "Python Programming",
      duration: "3 Months",
      location: "Sector 62, Noida Campus",
      trainer: "Dr. Ritika Sen",
      startDate: "July 10, 2026",
      timing: "09:00 AM - 11:00 AM",
      seats: 5,
      fee: "₹25,000",
      color: "from-yellow-100 to-amber-100",
      textColor: "text-amber-700",
      badgeBg: "bg-amber-50 border-amber-100/40",
      tags: ["Python", "Django", "PostgreSQL", "Flask"],
      description: "From programming fundamentals to backend web architectures. Ideal for beginners and computer science graduates.",
    },
    {
      id: "data-science",
      name: "Data Science",
      duration: "6 Months",
      location: "Sector 62, Noida Campus",
      trainer: "Sudhanshu Verma",
      startDate: "July 20, 2026",
      timing: "04:30 PM - 07:00 PM",
      seats: 15,
      fee: "₹48,000",
      color: "from-emerald-100 to-teal-100",
      textColor: "text-emerald-700",
      badgeBg: "bg-emerald-50 border-emerald-100/40",
      tags: ["Python", "Pandas", "Scikit-Learn", "Tableau"],
      description: "Statistical models, data cleanup, visualization, machine learning algorithms, and real database case studies.",
    },
    {
      id: "uiux",
      name: "UI/UX Design",
      duration: "3 Months",
      location: "Sector 18, Noida Campus",
      trainer: "Neha Roy",
      startDate: "July 08, 2026",
      timing: "11:30 AM - 01:30 PM",
      seats: 6,
      fee: "₹28,000",
      color: "from-rose-100 to-pink-100",
      textColor: "text-pink-600",
      badgeBg: "bg-rose-50 border-rose-100/40",
      tags: ["Figma", "Wireframing", "User Research", "Prototyping"],
      description: "Learn UX psychology, typography, design systems, modern layouts, and Figma prototyping. Focus on design logic.",
    },
    {
      id: "devops",
      name: "DevOps",
      duration: "4 Months",
      location: "Online/Offline Hybrid",
      trainer: "Raman Preet Singh",
      startDate: "July 15, 2026",
      timing: "07:30 PM - 09:30 PM",
      seats: 10,
      fee: "₹38,000",
      color: "from-blue-100 to-indigo-100",
      textColor: "text-blue-600",
      badgeBg: "bg-blue-50 border-blue-100/40",
      tags: ["Docker", "Kubernetes", "AWS", "Jenkins"],
      description: "Continuous integration, deployment pipelines, cluster management, virtualization, security policies, and AWS cloud management.",
    },
    {
      id: "ai-ml",
      name: "AI & Machine Learning",
      duration: "6 Months",
      location: "Sector 62, Noida Campus",
      trainer: "Dr. Ritika Sen",
      startDate: "July 25, 2026",
      timing: "02:00 PM - 04:30 PM",
      seats: 4,
      fee: "₹50,000",
      color: "from-violet-100 to-fuchsia-100",
      textColor: "text-violet-600",
      badgeBg: "bg-violet-50 border-violet-100/40",
      tags: ["PyTorch", "TensorFlow", "NLP", "Deep Learning"],
      description: "Advanced model building. Deep Neural Networks, Natural Language Processing, computer vision, and cognitive computing.",
    },
    {
      id: "cyber-security",
      name: "Cyber Security",
      duration: "4 Months",
      location: "Sector 18, Noida Campus",
      trainer: "Karan Johar",
      startDate: "July 18, 2026",
      timing: "09:30 AM - 11:30 AM",
      seats: 7,
      fee: "₹40,000",
      color: "from-cyan-100 to-blue-100",
      textColor: "text-cyan-700",
      badgeBg: "bg-cyan-50 border-cyan-100/40",
      tags: ["Penetration Testing", "Linux", "Ethical Hacking", "OWASP"],
      description: "Defensive and offensive security methodologies. Secure network configurations, software auditing, and system threat analysis.",
    },
  ];

  // Batches data
  const batches = [
    { name: "MERN_CLASSROOM_A", course: "MERN Stack Development", trainer: "Prashant Sir", startDate: "Jul 05, 2026", time: "10:30 AM - 12:30 PM", room: "Room 402", seats: 8 },
    { name: "JAVA_CORE_ENTERPRISE", course: "Java Full Stack", trainer: "Animesh Sir", startDate: "Jul 12, 2026", time: "02:00 PM - 04:30 PM", room: "Room 101", seats: 12 },
    { name: "PYTHON_BASIC_DJANGO", course: "Python Programming", trainer: "Dr. Ritika Sen", startDate: "Jul 10, 2026", time: "09:00 AM - 11:00 AM", room: "Room 205", seats: 5 },
    { name: "DATA_SCIENCE_VIZ", course: "Data Science", trainer: "Sudhanshu Verma", startDate: "Jul 20, 2026", time: "04:30 PM - 07:00 PM", room: "Lab 3", seats: 15 },
    { name: "UIUX_FIGMA_CLASS", course: "UI/UX Design", trainer: "Neha Roy", startDate: "Jul 08, 2026", time: "11:30 AM - 01:30 PM", room: "Design Studio 1", seats: 6 },
    { name: "DEVOPS_AWS_K8S", course: "DevOps", trainer: "Raman Preet Singh", startDate: "Jul 15, 2026", time: "07:30 PM - 09:30 PM", room: "Lab 2", seats: 10 },
  ];

  // Trainers data
  const trainers = [
    { name: "Prashant Sir", experience: "9+ Years", specialization: "MERN Full Stack & Cloud Arch", tech: ["React", "NodeJS", "AWS", "Next.js"], photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300" },
    { name: "Animesh Sir", experience: "12+ Years", specialization: "Enterprise Java & Kubernetes", tech: ["Spring Boot", "Microservices", "K8s", "Docker"], photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300" },
    { name: "Dr. Ritika Sen", experience: "8+ Years", specialization: "Python Core, AI/ML Research", tech: ["Python", "TensorFlow", "Scikit", "Django"], photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300" },
    { name: "Neha Roy", experience: "6+ Years", specialization: "Interaction Design & Figma Systems", tech: ["Figma", "User Research", "Adobe XD", "Webflow"], photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300" },
  ];

  // Facilities data
  const facilities = [
    { title: "Smart Computer Labs", icon: Laptop, desc: "High-spec workstations running advanced developer environments with continuous electricity backup.", bg: "from-pink-50 to-indigo-50" },
    { title: "Live Project Training", icon: Layers, desc: "Practical project sprints simulating tech industry standards rather than simple code guides.", bg: "from-purple-50 to-pink-50" },
    { title: "Placement Assistance", icon: Briefcase, desc: "100% placement support with multiple tie-ups with leading local startups and global consultancies.", bg: "from-emerald-50 to-teal-50" },
    { title: "Mock Interviews", icon: MessageSquare, desc: "Continuous behavioral and technical checks led by active industry professionals.", bg: "from-yellow-50 to-amber-50" },
    { title: "Career Guidance", icon: Award, desc: "Personalized mentorship routes helping students figure out their ideal corporate job pathways.", bg: "from-rose-50 to-pink-50" },
    { title: "Modern Classrooms", icon: Building, desc: "Interactive smart screens and ergonomic configurations designed for collaboration.", bg: "from-blue-50 to-cyan-50" },
    { title: "Coding Environment", icon: Laptop, desc: "Local sandbox testing servers and GitHub review processes mimicking active engineering teams.", bg: "from-violet-50 to-fuchsia-50" },
    { title: "Library & Study Zone", icon: BookOpen, desc: "Quiet classrooms filled with technology textbooks, reference journals, and research publications.", bg: "from-teal-50 to-cyan-50" },
  ];

  // Testimonials
  const testimonials = [
    { name: "Aarav Sharma", course: "MERN Stack Development", company: "Infosys", photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150", review: "The hands-on environment in the Noida labs was exceptional. The mentor was always around to debug. Landing a job at Infosys wouldn't have been possible without their mock interviews!" },
    { name: "Divya Nair", course: "UI/UX Design", company: "Razorpay", photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150", review: "TIMS changed my career direction completely. Instead of online lectures, we discussed case studies on a white board. Figma sessions with Neha ma'am were deeply logical." },
    { name: "Kabir Mehta", course: "Java Full Stack", company: "Cognizant", photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150", review: "Strict lab hours, coding tests twice a week, and practical microservice design helped me secure my software engineer role at Cognizant. Highly recommend TIMS!" },
  ];

  // Announcements
  const announcements = [
    { title: "New MERN & Java Batches Starting", type: "Admission Open", time: "Batch starts July 5th & 12th. Pre-book seats soon.", badge: "bg-indigo-100 text-indigo-800" },
    { title: "Mega Placement Drive", type: "Placement Drive", time: "Local tech companies visiting campus on July 8th.", badge: "bg-emerald-100 text-emerald-800" },
    { title: "UI/UX Figma Architecture Workshop", type: "Workshop", time: "Free physical workshop this Saturday in Lab 3.", badge: "bg-purple-100 text-purple-800" },
    { title: "Academic Holiday Notice", type: "Holiday Notice", time: "Institute will remain closed on June 30th for maintenance.", badge: "bg-amber-100 text-amber-800" },
  ];

  // Handle Enrollment
  const handleEnroll = (course) => {
    setEnrolledCourse(course);
    setEnrollmentState("PENDING");
    // Auto-scroll to my enrollment section
    setTimeout(() => {
      const el = document.getElementById("my-enrollment");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 200);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  // Filter courses based on search
  const filteredCourses = courses.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className={`min-h-screen text-gray-800 antialiased ${darkMode ? "dark bg-slate-950 text-slate-100" : "bg-gradient-to-br from-slate-50 via-indigo-50/20 to-purple-50/20"}`}>
      
      {/* Sticky Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100/40 shadow-sm flex items-center h-20 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3.5 cursor-pointer" onClick={() => setActiveTab("Home")}>
            <div className="p-2.5 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl shadow-lg shadow-indigo-100 group-hover:scale-105 transition duration-300">
              <GraduationCap size={22} className="text-white" />
            </div>
            <div>
              <span className="text-2xl font-black bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-900 bg-clip-text text-transparent tracking-tight">TIMS</span>
              <span className="text-[10px] font-black block text-indigo-500 tracking-wider uppercase -mt-0.5">Student Portal</span>
            </div>
          </div>

          {/* Navigation Links - Centered & Spacious */}
          <nav className="hidden lg:flex items-center gap-2 text-xs font-bold text-gray-600">
            {[
              { label: "Home", id: "home" },
              { label: "Explore Courses", id: "explore-courses" },
              { label: "Upcoming Batches", id: "upcoming-batches" },
              { label: "Trainers", id: "trainers" },
              { label: "Student Life", id: "student-life" },
              { label: "My Enrollment", id: "my-enrollment" },
            ].map((tab) => (
              <a
                key={tab.id}
                href={`#${tab.id}`}
                onClick={() => setActiveTab(tab.label)}
                className={`px-4 py-2 rounded-full transition-all duration-250 ${activeTab === tab.label ? "bg-indigo-50/80 text-indigo-600 border border-indigo-100/30" : "hover:bg-gray-50 hover:text-gray-900"}`}
              >
                {tab.label}
              </a>
            ))}
          </nav>

          {/* User Controls */}
          <div className="flex items-center gap-3">
            {/* Quick Search Trigger (Cmd+K style) */}
            <button
              onClick={() => {
                const el = document.getElementById("home");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="hidden md:flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200/50 hover:bg-gray-100 text-gray-400 rounded-xl transition text-[10px] font-bold"
              title="Search courses"
            >
              <Search size={14} />
              <span>Search...</span>
              <kbd className="bg-white border border-gray-200 px-1.5 py-0.5 rounded text-[8px] text-gray-500 font-mono shadow-sm">⌘K</kbd>
            </button>

            {/* Dark Mode toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2.5 bg-gray-50 border border-gray-100 hover:bg-gray-100 text-gray-600 rounded-xl transition"
              title="Toggle theme"
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {/* Notification bell */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2.5 bg-gray-50 border border-gray-100 hover:bg-gray-100 text-gray-600 rounded-xl transition relative"
              >
                <Bell size={15} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-pink-500 rounded-full border border-white animate-pulse" />
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-white border border-gray-100 rounded-3xl p-5 shadow-xl backdrop-blur-md z-50">
                  <div className="flex items-center justify-between border-b border-gray-50 pb-3 mb-3">
                    <span className="font-extrabold text-sm">Notifications</span>
                    <span className="text-[10px] text-indigo-500 hover:underline cursor-pointer">Mark all read</span>
                  </div>
                  <div className="space-y-3">
                    <div className="p-2.5 bg-indigo-50/50 rounded-2xl border border-indigo-100/20 text-xs">
                      <p className="font-bold text-gray-900">Seat Confirmed!</p>
                      <p className="text-gray-600 mt-0.5">Your interest in MERN development is saved. Talk to admissions team.</p>
                      <span className="text-[8px] text-indigo-400 block mt-1">2 mins ago</span>
                    </div>
                    <div className="p-2.5 bg-gray-50 rounded-2xl text-xs">
                      <p className="font-bold text-gray-900">Admissions Open for July</p>
                      <p className="text-gray-600 mt-0.5">Pre-enroll to get 10% discount on first installment.</p>
                      <span className="text-[8px] text-gray-400 block mt-1">1 hour ago</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-gray-200">
              <div className="w-10 h-10 bg-gradient-to-tr from-pink-400 via-purple-500 to-indigo-500 rounded-full p-0.5 shadow-sm">
                <div className="w-full h-full bg-white rounded-full flex items-center justify-center font-bold text-xs text-indigo-900">
                  NK
                </div>
              </div>
              <div className="hidden xl:block text-left">
                <p className="font-black text-xs leading-none text-gray-900">Nirmal Kumar</p>
                <p className="text-[9px] text-gray-400 font-bold mt-1">Prospective Student</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-pink-100/60 via-yellow-50/40 to-indigo-100/50 p-8 md:p-14 border border-white shadow-md backdrop-blur-md">
          <div className="max-w-3xl relative z-10 text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[10px] font-black text-indigo-600 border border-indigo-100 shadow-sm uppercase tracking-wider mb-5">
              <Sparkles size={11} className="animate-spin" />
              TIMS OFFLINE CLASSROOM PLATFORM
            </span>
            <h1 className="text-3xl md:text-5xl font-black text-gray-900 tracking-tight leading-none">
              Welcome Back, Nirmal 👋
            </h1>
            <p className="mt-4 text-base md:text-lg font-medium text-gray-600 leading-relaxed max-w-2xl">
              Build your career through classroom-based industry training, live projects, expert mentorship, and placement assistance.
            </p>

            {/* Modern Search & CTA Bar */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4 max-w-2xl">
              <div className="flex-1 flex items-center bg-white border border-gray-200 rounded-2xl px-4 py-3.5 shadow-sm">
                <Search size={18} className="text-gray-400 mr-3" />
                <input
                  type="text"
                  placeholder="Search courses, technologies, or upcoming batches..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="bg-transparent border-none outline-none text-xs w-full text-gray-700 placeholder-gray-400"
                />
              </div>
              <div className="flex gap-2">
                <a href="#explore-courses" className="px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-indigo-100 transition duration-200 whitespace-nowrap flex items-center justify-center">
                  Explore Courses
                </a>
                <a href="#upcoming-batches" className="px-6 py-4 bg-white hover:bg-gray-50 text-gray-700 font-extrabold text-xs rounded-2xl border border-gray-200 shadow-sm transition duration-200 whitespace-nowrap flex items-center justify-center">
                  View Batches
                </a>
              </div>
            </div>
          </div>

          {/* Abstract pastel decorations */}
          <div className="absolute right-0 top-0 -mr-24 -mt-24 w-[360px] h-[360px] rounded-full bg-indigo-300/10 blur-[100px] pointer-events-none" />
          <div className="absolute right-1/4 bottom-0 -mb-20 w-[240px] h-[240px] rounded-full bg-pink-300/10 blur-[80px] pointer-events-none" />
        </div>
      </section>

      {/* Interactive Flow Alert (Simulated Status) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-2 mb-6">
        {enrollmentState === "UNENROLLED" && (
          <div className="bg-amber-50/60 border border-amber-100/60 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900 text-left">
            <AlertCircle size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold">Next Action Step Required:</p>
              <p className="mt-0.5 text-amber-800">You are currently logged in as a guest student. Browse offline courses below, pick your preferred timing, and click <strong>Enroll Now</strong> to apply. Once applied, our HR department will contact you for counseling and activate your batch enrollment.</p>
            </div>
          </div>
        )}
        {enrollmentState === "PENDING" && (
          <div className="bg-purple-50 border border-purple-100 rounded-2xl p-4 flex items-start gap-3 text-xs text-purple-900 text-left">
            <Clock size={16} className="text-purple-500 flex-shrink-0 mt-0.5 animate-pulse" />
            <div>
              <p className="font-extrabold">Enrollment Verification Pending Approval</p>
              <p className="mt-0.5 text-purple-800">You have registered for the <strong>{enrolledCourse?.name || "MERN Stack Development"}</strong> program. The admissions coordinator (HR) is currently verifying your paperwork and payment structure. The student dashboard will unlock automatically once active.</p>
            </div>
          </div>
        )}
        {enrollmentState === "APPROVED" && (
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-start justify-between gap-4 text-xs text-emerald-950 text-left">
            <div className="flex items-start gap-3">
              <CheckCircle2 size={16} className="text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold">Enrollment Approved & Active!</p>
                <p className="mt-0.5 text-emerald-800">Congratulations! Your batch enrollment for <strong>{enrolledCourse?.name || "MERN Stack Development"}</strong> is approved. Your physical classroom lectures, daily schedules, assignments submission, and performance reports are now available.</p>
              </div>
            </div>
            <button
              onClick={() => router.push("/student/dashboard")}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-md transition duration-200 whitespace-nowrap self-center text-[10px]"
            >
              Go To Student Dashboard
            </button>
          </div>
        )}
      </section>

      {/* Popular Offline Courses */}
      <section id="explore-courses" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-8">
          <div className="text-left">
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Popular Classroom Programs</h2>
            <p className="text-xs text-gray-500 font-bold mt-1">Explore our highly practical offline courses with assured batch slots</p>
          </div>
          <span className="text-xs text-indigo-500 font-black hover:underline cursor-pointer hidden sm:inline-flex items-center gap-1">
            View All Courses <ChevronRight size={14} />
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((c) => (
              <div
                key={c.id}
                className="bg-white/80 backdrop-blur-md border border-gray-100/60 rounded-[24px] p-5 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between group relative overflow-hidden text-left"
              >
                {/* Course Decorative Header */}
                <div className={`h-24 rounded-2xl bg-gradient-to-br ${c.color} p-4 mb-4 relative overflow-hidden flex flex-col justify-end`}>
                  <div className="absolute top-2 right-2 flex gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-white/90 text-[8px] font-black text-gray-800 tracking-wider shadow-sm uppercase">
                      {c.duration}
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-white/95 text-[9px] font-black text-indigo-600 w-max border border-indigo-100 shadow-sm uppercase tracking-wide">
                    {c.tags[0]}
                  </span>
                </div>

                <div>
                  <h3 className="font-extrabold text-base text-gray-900 group-hover:text-indigo-600 transition duration-250 leading-tight">
                    {c.name}
                  </h3>
                  <p className="text-[11px] text-gray-500 font-medium mt-1.5 line-clamp-2 leading-relaxed">
                    {c.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-gray-50 space-y-2 text-[10px] text-gray-600 font-bold">
                    <div className="flex items-center gap-2">
                      <User size={13} className="text-indigo-500" />
                      <span>Trainer: <span className="text-gray-800">{c.trainer}</span></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={13} className="text-indigo-500" />
                      <span>{c.timing}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={13} className="text-indigo-500" />
                      <span>Starts: <span className="text-gray-800">{c.startDate}</span></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={13} className="text-indigo-500" />
                      <span className="truncate">{c.location}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-gray-50 flex items-center justify-between">
                  <div>
                    <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Course Fee</span>
                    <span className="text-base font-black text-gray-900">{c.fee}</span>
                  </div>
                  <button
                    onClick={() => handleEnroll(c)}
                    className="px-4 py-2.5 bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white font-extrabold text-[10px] rounded-xl transition duration-200 flex items-center gap-1 shadow-sm border border-indigo-100/30"
                  >
                    Enroll Now <ArrowRight size={10} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-12 text-center text-gray-500 bg-white/50 border border-dashed border-gray-200 rounded-3xl">
              No courses matching your search. Try "MERN" or "Java".
            </div>
          )}
        </div>
      </section>

      {/* Upcoming Classroom Batches */}
      <section id="upcoming-batches" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-left mb-8">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Upcoming Classroom Batches</h2>
          <p className="text-xs text-gray-500 font-bold mt-1">Reserve seats in physical slots with designated lab locations</p>
        </div>

        <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Batch Name</th>
                  <th className="py-4 px-6">Classroom Course</th>
                  <th className="py-4 px-6">Expert Trainer</th>
                  <th className="py-4 px-6">Start Date</th>
                  <th className="py-4 px-6">Batch Timing</th>
                  <th className="py-4 px-6">Room / Lab</th>
                  <th className="py-4 px-6 text-center">Available Seats</th>
                  <th className="py-4 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-bold text-gray-700">
                {batches.map((b, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50 transition">
                    <td className="py-4 px-6 text-gray-900 font-black">{b.name}</td>
                    <td className="py-4 px-6">{b.course}</td>
                    <td className="py-4 px-6 text-indigo-600">{b.trainer}</td>
                    <td className="py-4 px-6">{b.startDate}</td>
                    <td className="py-4 px-6 text-gray-500">{b.time}</td>
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-1 rounded-md bg-gray-100 text-gray-800 text-[9px] border border-gray-200/40">
                        {b.room}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${b.seats < 6 ? "bg-pink-50 text-pink-600" : "bg-emerald-50 text-emerald-600"}`}>
                        {b.seats} left
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleEnroll(courses.find(c => c.name === b.course) || courses[0])}
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[9px] rounded-lg shadow-sm transition"
                      >
                        Enroll Now
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Meet Our Trainers */}
      <section id="trainers" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-left mb-8">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Meet Our Expert Trainers</h2>
          <p className="text-xs text-gray-500 font-bold mt-1">Learn from software engineers with core corporate development experience</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {trainers.map((t, idx) => (
            <div key={idx} className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl p-5 shadow-sm text-left hover:shadow-md transition">
              <div className="flex items-center gap-4">
                <img
                  src={t.photo}
                  alt={t.name}
                  className="w-14 h-14 rounded-2xl object-cover shadow-sm border border-gray-100"
                />
                <div>
                  <h3 className="font-extrabold text-sm text-gray-900">{t.name}</h3>
                  <p className="text-[10px] text-indigo-500 font-bold">{t.experience} Experience</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-50">
                <span className="text-[8px] text-gray-400 font-black uppercase tracking-wider block">Specialization</span>
                <p className="text-xs text-gray-800 font-bold mt-1">{t.specialization}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {t.tech.map((skill, sIdx) => (
                    <span key={sIdx} className="px-2 py-0.5 rounded bg-gray-50 text-gray-600 border border-gray-100 text-[9px] font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Institute Facilities */}
      <section id="student-life" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-left mb-8">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Institute Facilities</h2>
          <p className="text-xs text-gray-500 font-bold mt-1">Comprehensive infrastructure optimized for physical classroom training and coding sprints</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {facilities.map((f, idx) => {
            const Icon = f.icon;
            return (
              <div
                key={idx}
                className="bg-white/80 backdrop-blur-md border border-gray-100/60 rounded-3xl p-6 shadow-sm text-left hover:-translate-y-1 transition duration-200"
              >
                <div className={`p-3 rounded-2xl bg-gradient-to-br ${f.bg} w-max mb-4 shadow-sm`}>
                  <Icon size={20} className="text-indigo-600" />
                </div>
                <h3 className="font-extrabold text-sm text-gray-900">{f.title}</h3>
                <p className="text-xs text-gray-500 font-medium mt-2 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Student Success Stories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-left mb-8">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Student Success Stories</h2>
          <p className="text-xs text-gray-500 font-bold mt-1">Hear from our alumni who transitioned from classroom labs to tech careers</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, idx) => (
            <div key={idx} className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl p-6 shadow-sm text-left flex flex-col justify-between hover:shadow-md transition">
              <p className="text-xs text-gray-600 font-medium italic leading-relaxed">
                "{t.review}"
              </p>

              <div className="mt-6 flex items-center gap-3.5 pt-4 border-t border-gray-50">
                <img
                  src={t.photo}
                  alt={t.name}
                  className="w-10 h-10 rounded-full object-cover shadow-sm"
                />
                <div>
                  <h4 className="font-extrabold text-xs text-gray-900">{t.name}</h4>
                  <p className="text-[10px] text-gray-400 font-bold">
                    {t.course} • Placed at <span className="text-emerald-600 font-extrabold">{t.company}</span>
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose TIMS? */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="relative overflow-hidden rounded-[32px] bg-white border border-gray-100 shadow-sm p-8 md:p-12 text-left">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            
            <div className="lg:col-span-1">
              <span className="px-3 py-1 rounded-full bg-indigo-50 text-[10px] font-black text-indigo-600 border border-indigo-100/50 uppercase tracking-wide">
                Why Choose TIMS?
              </span>
              <h2 className="text-2xl md:text-3xl font-black text-gray-900 mt-4 tracking-tight leading-tight">
                Designed for Classroom-focused Career Transformation
              </h2>
              <p className="text-xs text-gray-500 font-medium mt-3 leading-relaxed">
                Unlike online video databases, TIMS builds daily learning habits, collaborative team spirits, and solid code-writing techniques monitored live in computer labs.
              </p>
            </div>

            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { title: "Industry Expert Trainers", desc: "Classes are led directly by developers with years of enterprise workspace history." },
                { title: "Small Batch Size", desc: "Max 30 students per batch ensures regular doubt-solving and individual attention." },
                { title: "Practical Learning", desc: "No slide shows. Write and debug code during everyday laboratory sessions." },
                { title: "Live Projects", desc: "Deploy corporate-ready applications with continuous Git architecture checks." },
                { title: "Resume Building", desc: "Structure portfolio projects and create high-ranking resume layouts." },
                { title: "Interview Preparation", desc: "Weekly code checks, logic reviews, and mock interview preparations." },
                { title: "Placement Support", desc: "Dedicated placement wing with active recruitment channels in Delhi NCR." },
                { title: "Internship Opportunities", desc: "Selected students get structured offline internship opportunities inside the institute client dev labs." },
              ].map((item, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mt-0.5 flex-shrink-0">
                    <Check size={11} strokeWidth={3} />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-gray-900 leading-tight">{item.title}</h4>
                    <p className="text-[10px] text-gray-500 font-semibold mt-1 leading-normal">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* My Enrollment Section */}
      <section id="my-enrollment" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-24">
        <div className="text-left mb-8">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">My Active Enrollments</h2>
          <p className="text-xs text-gray-500 font-bold mt-1">Monitor the status of your offline training courses</p>
        </div>

        {enrollmentState === "UNENROLLED" ? (
          <div className="bg-white/80 backdrop-blur-md border border-dashed border-gray-200 rounded-[32px] p-12 text-center max-w-2xl mx-auto">
            <div className="w-16 h-16 bg-gray-50 border border-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <BookOpen size={24} />
            </div>
            <h3 className="font-black text-lg text-gray-900">You haven't enrolled in any course yet.</h3>
            <p className="text-xs text-gray-500 font-medium max-w-sm mx-auto mt-2 leading-relaxed">
              Explore our range of physical training courses, view upcoming classroom slots, and reserve your seat today.
            </p>
            <a
              href="#explore-courses"
              className="mt-6 inline-flex items-center justify-center px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-indigo-100 transition duration-200"
            >
              Enroll Now
            </a>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-[32px] p-6 md:p-8 shadow-sm text-left max-w-3xl mx-auto relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-100/30 to-purple-100/30 rounded-bl-full pointer-events-none" />
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-gray-50">
              <div>
                <span className="px-2.5 py-1 rounded bg-indigo-50 border border-indigo-100/50 text-[9px] font-black text-indigo-600 uppercase tracking-wide">
                  Classroom Course
                </span>
                <h3 className="font-black text-lg md:text-xl text-gray-900 mt-2">
                  {enrolledCourse?.name || "MERN Stack Development"}
                </h3>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[10px] text-gray-400 font-bold block uppercase">Admission Status</span>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black mt-1.5 ${enrollmentState === "PENDING" ? "bg-purple-50 text-purple-600 border border-purple-100" : "bg-emerald-50 text-emerald-600 border border-emerald-100"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${enrollmentState === "PENDING" ? "bg-purple-500 animate-ping" : "bg-emerald-600"}`} />
                  {enrollmentState === "PENDING" ? "Pending Approval" : "Active / Verified"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 py-6">
              <div>
                <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Classroom Batch</span>
                <span className="text-xs font-black text-gray-800 block mt-1.5">
                  {enrollmentState === "PENDING" ? "MERN_CLASS_A_JULY" : "MERN_FS_06_2026"}
                </span>
              </div>
              <div>
                <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Expert Trainer</span>
                <span className="text-xs font-black text-gray-800 block mt-1.5">{enrolledCourse?.trainer || "Prashant Sir"}</span>
              </div>
              <div>
                <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Classroom Room</span>
                <span className="text-xs font-black text-gray-800 block mt-1.5">Room 402</span>
              </div>
              <div>
                <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Batch Timing</span>
                <span className="text-xs font-black text-gray-800 block mt-1.5">{enrolledCourse?.timing || "10:30 AM - 12:30 PM"}</span>
              </div>
              <div>
                <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Joining Date</span>
                <span className="text-xs font-black text-gray-800 block mt-1.5">{enrolledCourse?.startDate || "July 05, 2026"}</span>
              </div>
              <div>
                <span className="text-[9px] text-gray-400 font-bold block uppercase leading-none">Course Price</span>
                <span className="text-xs font-black text-gray-800 block mt-1.5">{enrolledCourse?.fee || "₹35,000"}</span>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-50 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-[10px] text-gray-400 font-semibold leading-relaxed">
                {enrollmentState === "PENDING"
                  ? "⚠️ HR counselor will call you shortly on your registered number to approve the batch card."
                  : "✓ All steps complete. You can now access your physical lecture attendance tracker, lab exercises, and get study guides."}
              </p>
              
              <button
                disabled={enrollmentState === "PENDING"}
                onClick={() => router.push("/student/dashboard")}
                className={`w-full sm:w-auto px-6 py-3.5 font-extrabold text-xs rounded-xl shadow-md transition duration-200 flex items-center justify-center gap-2 ${enrollmentState === "PENDING" ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200/40" : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100"}`}
              >
                Go To Student Dashboard <ArrowRight size={13} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Latest Announcements */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-left mb-8 flex items-center gap-2">
          <Volume2 size={20} className="text-pink-500 animate-bounce" />
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Latest Campus Announcements</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-left">
          {announcements.map((ann, idx) => (
            <div
              key={idx}
              className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${ann.badge}`}>
                  {ann.type}
                </span>
                <h4 className="font-extrabold text-xs text-gray-900 mt-3.5 leading-tight">{ann.title}</h4>
                <p className="text-[10px] text-gray-500 mt-1 leading-normal">{ann.time}</p>
              </div>
              <span className="text-[8px] text-indigo-500 font-extrabold uppercase mt-4 block">Posted 2 hours ago</span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-12 md:py-16 text-left text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
            
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl">
                  <GraduationCap size={20} className="text-white" />
                </div>
                <span className="text-xl font-black text-gray-900 tracking-tight">TIMS</span>
              </div>
              <p className="text-[11px] leading-relaxed max-w-sm font-semibold">
                TIMS is a Training & Internship Management System designed exclusively for physical classroom institutes. We coordinate student enrollments, batches, live corporate projects, and job placements in Delhi NCR.
              </p>
              
              <div className="flex items-center gap-3 pt-2">
                <a href="#" className="p-2 bg-gray-50 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition" aria-label="Facebook">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" /></svg>
                </a>
                <a href="#" className="p-2 bg-gray-50 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition" aria-label="Twitter">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
                </a>
                <a href="#" className="p-2 bg-gray-50 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition" aria-label="LinkedIn">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" /></svg>
                </a>
                <a href="#" className="p-2 bg-gray-50 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition" aria-label="Instagram">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>
                </a>
              </div>
            </div>

            <div>
              <h5 className="font-extrabold text-xs text-gray-900 uppercase tracking-wider mb-4">Campuses</h5>
              <ul className="space-y-2.5 font-bold">
                <li className="flex items-start gap-2">
                  <MapPin size={12} className="text-gray-400 mt-0.5 flex-shrink-0" />
                  <span>Sector 62 Campus, Noida, UP</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin size={12} className="text-gray-400 mt-0.5 flex-shrink-0" />
                  <span>Sector 18 Campus, Noida, UP</span>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="font-extrabold text-xs text-gray-900 uppercase tracking-wider mb-4">Contact Info</h5>
              <ul className="space-y-2.5 font-bold">
                <li className="flex items-center gap-2">
                  <Phone size={12} className="text-gray-400 flex-shrink-0" />
                  <span>+91 98765 43210</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail size={12} className="text-gray-400 flex-shrink-0" />
                  <span>admissions@tims-institute.in</span>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="font-extrabold text-xs text-gray-900 uppercase tracking-wider mb-4">Legal</h5>
              <ul className="space-y-2.5 font-bold">
                <li><a href="#" className="hover:text-gray-900 transition">Terms & Conditions</a></li>
                <li><a href="#" className="hover:text-gray-900 transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-gray-900 transition">Support Center</a></li>
              </ul>
            </div>

          </div>

          <div className="pt-8 border-t border-gray-50 text-center flex flex-col sm:flex-row items-center justify-between gap-4 font-bold text-[10px]">
            <p>© 2026 TIMS Offline Training Institute. All rights reserved.</p>
            <p>Designed with e2e classroom operations integration.</p>
          </div>

        </div>
      </footer>

    </div>
  );
}
