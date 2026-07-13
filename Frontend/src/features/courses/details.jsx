"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  BookOpen,
  Calendar,
  Users,
  MapPin,
  Clock,
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Sparkles,
  Award,
  Layers,
  Laptop,
  Briefcase,
  MessageSquare,
  Building,
  CheckCircle,
  HelpCircle,
  FileText,
  ChevronDown,
  ChevronUp,
  User,
  Star,
  Sun,
  Moon,
} from "lucide-react";
import api from "@/services/api";

export default function CourseDetails() {
  const params = useParams();
  const id = params ? params.id : null;
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [course, setCourse] = useState(null);
  const [relatedCourses, setRelatedCourses] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [openModule, setOpenModule] = useState(0);
  const [openFaq, setOpenFaq] = useState(null);

  // Sync theme on mount
  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  useEffect(() => {
    if (!id) return;

    const fetchCourseData = async () => {
      try {
        setIsLoading(true);
        setError(false);

        // Fetch course by ID
        const response = await api.get(`/courses/${id}`);
        if (response.data?.success && response.data.data) {
          const courseData = response.data.data;
          
          // Verify it's active/published
          if (courseData.status !== "Active" && !courseData.isActive) {
            setError(true);
            return;
          }
          
          setCourse(courseData);

          // Fetch related courses
          try {
            const relResponse = await api.get("/courses?limit=10&status=Active");
            if (relResponse.data?.success) {
              const filtered = (relResponse.data.data || []).filter(
                (c) => c.id !== id
              );
              setRelatedCourses(filtered.slice(0, 3));
            }
          } catch (relErr) {
            console.error("Failed to fetch related courses:", relErr);
          }

          // Fetch dynamic reviews/feedbacks for the course if any
          try {
            const reviewsRes = await api.get(`/feedbacks?courseId=${id}`);
            if (reviewsRes.data?.success) {
              setReviews(reviewsRes.data.data || []);
            }
          } catch (reviewErr) {
            console.warn("Reviews endpoint pending or failed, defaulting to empty list.");
            setReviews([]);
          }

        } else {
          setError(true);
        }
      } catch (err) {
        console.error("Error loading course details:", err);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourseData();
  }, [id]);

  if (!mounted) return null;

  if (isLoading) {
    return (
      <div className={`min-h-screen text-gray-805 antialiased font-sans transition-colors duration-300 ${darkMode ? "dark bg-slate-950 text-slate-100" : "bg-gradient-to-br from-slate-50 via-indigo-50/20 to-purple-50/20"}`}>
        <header className={`sticky top-0 z-50 backdrop-blur-xl border-b shadow-sm flex items-center h-20 transition-all duration-300 ${darkMode ? "bg-slate-950/80 border-slate-900" : "bg-white/80 border-gray-100/40"}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
            <div className="h-6 w-36 bg-gray-200 dark:bg-slate-800 rounded animate-pulse" />
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 bg-gray-200 dark:bg-slate-800 rounded-xl animate-pulse" />
              <div className="h-10 w-24 bg-gray-200 dark:bg-slate-800 rounded-xl animate-pulse" />
            </div>
          </div>
        </header>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-center">
            <div className="lg:col-span-3 space-y-6">
              <div className="h-6 w-48 bg-gray-200 dark:bg-slate-800 rounded-full animate-pulse" />
              <div className="h-12 w-3/4 bg-gray-200 dark:bg-slate-800 rounded-xl animate-pulse" />
              <div className="h-24 w-full bg-gray-200 dark:bg-slate-800 rounded-xl animate-pulse" />
              <div className="h-10 w-56 bg-gray-200 dark:bg-slate-800 rounded-xl animate-pulse" />
            </div>
            <div className="lg:col-span-2">
              <div className="h-72 bg-gray-200 dark:bg-slate-800 rounded-[32px] animate-pulse" />
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-6 text-center ${darkMode ? "dark bg-slate-950 text-slate-100" : "bg-gradient-to-br from-slate-50 via-indigo-50/20 to-purple-50/20 text-gray-800"}`}>
        <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/40 rounded-3xl mb-6 text-indigo-600 dark:text-indigo-400">
          <HelpCircle size={48} className="animate-bounce" />
        </div>
        <h1 className="text-3xl font-black tracking-tight text-gray-900 dark:text-slate-100 mb-2">Course Not Found</h1>
        <p className="text-gray-500 dark:text-slate-400 max-w-sm mb-8 text-xs font-semibold">
          The course you are looking for may have been unpublished, deleted, or the link is invalid. Please check back later.
        </p>
        <button
          onClick={() => router.push("/student")}
          className="inline-flex items-center gap-2 px-6 py-3.5 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-indigo-100 transition duration-200"
        >
          <ArrowLeft size={16} /> Return to Student Portal
        </button>
      </div>
    );
  }

  const activeBatch = course.batches?.[0];
  const trainer = activeBatch?.trainer;
  const timing = activeBatch?.timing || "Will be updated soon.";
  const batchStart = activeBatch?.startDate
    ? new Date(activeBatch.startDate).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "Will be updated soon.";
  const availableSeats = activeBatch
    ? activeBatch.maxStudents - activeBatch.currentStudents
    : null;

  // Format currency helper
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return "Not Available";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getGradientForIndex = (index) => {
    const gradients = [
      { color: "from-pink-100 to-indigo-100", textColor: "text-indigo-600", badgeBg: "bg-indigo-50 border-indigo-100/40" },
      { color: "from-purple-100 to-pink-100", textColor: "text-purple-600", badgeBg: "bg-purple-50 border-purple-100/40" },
      { color: "from-yellow-100 to-amber-100", textColor: "text-amber-700", badgeBg: "bg-amber-50 border-amber-100/40" },
      { color: "from-emerald-100 to-teal-100", textColor: "text-emerald-700", badgeBg: "bg-emerald-50 border-emerald-100/40" }
    ];
    return gradients[index % gradients.length];
  };

  // Technologies Covered mapping
  const techStack = course.technologies
    ? course.technologies.split(",").map((s) => s.trim()).filter(Boolean)
    : course.syllabus
    ? course.syllabus.split(",").map((s) => s.trim()).filter(Boolean)
    : ["Will be updated soon."];

  // Syllabus / Accordion Modules mapping (Dynamic Modules from Admin Panel)
  let syllabusModules = [];
  if (course.modules) {
    const trimmedModules = course.modules.trim();
    if (trimmedModules.startsWith("[") && trimmedModules.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmedModules);
        syllabusModules = parsed.map((mod, idx) => ({
          title: mod.title || `Module ${idx + 1}`,
          subtitle: mod.name || mod.subtitle || "",
          content: mod.description || mod.content || "Comprehensive hands-on training focusing on practical applications.",
        }));
      } catch (e) {
        syllabusModules = course.modules.split(",").map((item, idx) => ({
          title: `Module ${idx + 1}`,
          subtitle: item.trim(),
          content: `Comprehensive hands-on training focusing on practical applications of ${item.trim()} including real-world coding challenges, laboratory workspace testing, and dual-certificate placement mock tasks.`,
        }));
      }
    } else {
      syllabusModules = course.modules.split(",").map((item, idx) => ({
        title: `Module ${idx + 1}`,
        subtitle: item.trim(),
        content: `Comprehensive hands-on training focusing on practical applications of ${item.trim()} including real-world coding challenges, laboratory workspace testing, and dual-certificate placement mock tasks.`,
      }));
    }
  } else if (course.syllabus) {
    syllabusModules = course.syllabus.split(",").map((item, idx) => ({
      title: `Module ${idx + 1}`,
      subtitle: item.trim(),
      content: `Comprehensive hands-on training focusing on practical applications of ${item.trim()} including real-world coding challenges, laboratory workspace testing, and dual-certificate placement mock tasks.`,
    }));
  } else {
    syllabusModules = [
      {
        title: "Module 1",
        subtitle: "Will be updated soon.",
        content: "No module details are available for this course yet.",
      },
    ];
  }

  // Learning Outcomes list mapping
  const outcomesList = course.learningOutcomes
    ? course.learningOutcomes.split(",").map((o) => o.trim()).filter(Boolean)
    : [
        "Will be updated soon."
      ];

  // Projects list
  const projects = course.projects || [];

  // FAQs mapping
  const faqs = [
    { q: "What is the duration of this course?", a: `This course runs for a total of ${course.duration || "Will be updated soon."} with interactive classroom laboratory sessions.` },
    { q: "What is the fee installment policy?", a: "Students can divide the overall course fee into flexible monthly installment structures with active HR verified counselor approvals." },
    { q: "Is placement assistance assured?", a: "Yes, TIMS coordinates directly with major Noida NCR and Delhi corporate wings for assured placement drives and resume builders." },
    { q: "How do I claim my certificates?", a: "Upon module completion, project evaluation, and verified attendance, dual-certificates will be unlocked and updated on your Student Dashboard." },
  ];

  return (
    <div className={`min-h-screen text-gray-805 antialiased font-sans transition-colors duration-300 ${darkMode ? "dark bg-slate-950 text-slate-100" : "bg-gradient-to-br from-slate-50 via-indigo-50/20 to-purple-50/20"}`}>
      
      {/* Sticky Navigation Bar */}
      <header className={`sticky top-0 z-50 backdrop-blur-xl border-b shadow-sm flex items-center h-20 transition-all duration-300 ${darkMode ? "bg-slate-950/80 border-slate-900" : "bg-white/80 border-gray-100/40"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
          <button
            onClick={() => router.push("/student")}
            className={`inline-flex items-center gap-2 text-xs font-bold transition ${darkMode ? "text-slate-400 hover:text-slate-200" : "text-gray-600 hover:text-gray-900"}`}
          >
            <ArrowLeft size={14} /> Back to Student Portal
          </button>
          
          <div className="flex items-center gap-4">
            {/* Dark Mode toggle */}
            <button
              onClick={() => {
                const nextDark = !darkMode;
                setDarkMode(nextDark);
                if (nextDark) {
                  document.documentElement.classList.add("dark");
                  localStorage.setItem("theme", "dark");
                } else {
                  document.documentElement.classList.remove("dark");
                  localStorage.setItem("theme", "light");
                }
              }}
              className={`p-2.5 border rounded-xl transition ${darkMode ? "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850" : "bg-gray-50 border-gray-100 hover:bg-gray-100 text-gray-600"}`}
              title="Toggle theme"
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl shadow-lg shadow-indigo-100">
                <GraduationCap size={20} className="text-white" />
              </div>
              <div className="text-left">
                <span className={`text-lg font-black bg-gradient-to-r bg-clip-text text-transparent tracking-tight block ${darkMode ? "from-white to-gray-300" : "from-slate-900 via-indigo-950 to-purple-900"}`}>TIMS</span>
                <span className="text-[9px] font-black block text-indigo-500 tracking-wider uppercase -mt-1">Course Catalog</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className={`relative overflow-hidden rounded-[32px] p-8 md:p-14 border shadow-md backdrop-blur-md transition-all duration-300 ${darkMode ? "bg-slate-900/40 border-slate-800" : "bg-gradient-to-r from-pink-100/60 via-yellow-50/40 to-indigo-100/50 border-white"}`}>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-center text-left relative z-10">
            
            {/* Left Column: Course Intro */}
            <div className="lg:col-span-3 space-y-6">
              <div className="flex flex-wrap gap-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border shadow-sm uppercase tracking-wider ${darkMode ? "bg-slate-950 text-indigo-400 border-indigo-900/40" : "bg-white text-indigo-600 border-indigo-100"}`}>
                  <Sparkles size={11} className="animate-spin" />
                  Offline Classroom Course
                </span>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border shadow-sm uppercase tracking-wider ${darkMode ? "bg-slate-950 text-purple-400 border-purple-900/40" : "bg-white text-purple-600 border-purple-100"}`}>
                  Category: {course.category || "Professional Training"}
                </span>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border shadow-sm uppercase tracking-wider ${course.status === "Active" || course.isActive ? (darkMode ? "bg-slate-950 text-emerald-400 border-emerald-900/40" : "bg-white text-emerald-600 border-emerald-100") : (darkMode ? "bg-slate-950 text-rose-400 border-rose-900/40" : "bg-white text-rose-600 border-rose-100")}`}>
                  Status: {course.status || (course.isActive ? "Active" : "Inactive")}
                </span>
              </div>
              <h1 className={`text-3xl md:text-5xl font-black tracking-tight leading-none ${darkMode ? "text-white" : "text-slate-900"}`}>
                {course.name}
              </h1>
              <p className={`text-sm md:text-base font-medium leading-relaxed ${darkMode ? "text-slate-350" : "text-gray-600"}`}>
                {course.description || "Will be updated soon."}
              </p>

              {/* Badges list */}
              <div className={`grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t text-xs font-bold ${darkMode ? "border-slate-800 text-slate-400" : "border-gray-200/50 text-gray-600"}`}>
                <div className="flex items-center gap-2">
                  <Clock size={15} className="text-indigo-500" />
                  <span>Duration: <span className={`${darkMode ? "text-white" : "text-slate-900"} font-extrabold`}>{course.duration || "6 Months"}</span></span>
                </div>
                <div className="flex items-center gap-2">
                  <User size={15} className="text-indigo-500" />
                  <span>Trainer: <span className={`${darkMode ? "text-white" : "text-slate-900"} font-extrabold`}>{trainer?.fullName || "Assigned soon"}</span></span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={15} className="text-indigo-500" />
                  <span>Starts: <span className={`${darkMode ? "text-white" : "text-slate-900"} font-extrabold`}>{batchStart}</span></span>
                </div>
                <div className="flex items-center gap-2">
                  <Users size={15} className="text-indigo-500" />
                  <span>Seats: <span className={`${darkMode ? "text-white" : "text-slate-900"} font-extrabold`}>{availableSeats !== null ? `${availableSeats} left` : "Filling fast"}</span></span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={15} className="text-indigo-500" />
                  <span>Room: <span className={`${darkMode ? "text-white" : "text-slate-900"} font-extrabold`}>{activeBatch?.roomNumber || "Sector 62 Noida"}</span></span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <button
                  onClick={() => router.push(`/student/admission?courseId=${course.id}`)}
                  className="px-8 py-4 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-indigo-100 transition duration-200 whitespace-nowrap flex items-center justify-center gap-2"
                >
                  Apply for Admission <ArrowRight size={14} />
                </button>
                <button
                  onClick={() => alert("Brochure downloading scheduled...")}
                  className={`px-8 py-4 font-extrabold text-xs rounded-2xl shadow-sm transition duration-200 whitespace-nowrap flex items-center justify-center border ${darkMode ? "bg-slate-950 hover:bg-slate-900 text-slate-300 border-slate-800" : "bg-white hover:bg-gray-50 text-gray-700 border-gray-200"}`}
                >
                  Download Brochure
                </button>
              </div>
            </div>

            {/* Right Column: Premium Banner/Card */}
            <div className="lg:col-span-2">
              <div className="p-1 rounded-[32px] bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-2xl shadow-indigo-100">
                <div className={`rounded-[30px] p-6 md:p-8 space-y-6 text-left ${darkMode ? "bg-slate-900 text-slate-100" : "bg-white"}`}>
                  <div
                    className="h-44 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex flex-col justify-end p-5 relative overflow-hidden"
                    style={course.imageUrl ? { backgroundImage: `url(${course.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
                  >
                    <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]" />
                    <span className="px-3 py-1 rounded bg-white/20 text-[9px] font-black text-white w-max border border-white/20 shadow-sm uppercase tracking-wider relative z-10">
                      TIMS CERTIFIED
                    </span>
                    <h3 className="font-extrabold text-xl text-white mt-3 relative z-10">{course.code} Program</h3>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-xs">
                      <span className={darkMode ? "text-slate-400" : "text-gray-550"}>Registration Fee</span>
                      <span className={`font-black ${darkMode ? "text-white" : "text-slate-900"}`}>{formatCurrency(course.fees ? course.fees * 0.1 : 2500)}</span>
                    </div>
                    <div className={`flex justify-between items-center text-xs border-t pt-3 ${darkMode ? "border-slate-800" : "border-gray-100"}`}>
                      <span className={darkMode ? "text-slate-400" : "text-gray-550"}>Installment Plans</span>
                      <span className={`font-black ${darkMode ? "text-white" : "text-slate-900"}`}>Easy monthly EMI options</span>
                    </div>
                    <div className={`flex justify-between items-center text-xs border-t pt-3 ${darkMode ? "border-slate-800" : "border-gray-100"}`}>
                      <span className={darkMode ? "text-slate-400" : "text-gray-550"}>Placement Support</span>
                      <span className="text-emerald-600 font-black">100% Career Assistance</span>
                    </div>
                    <div className={`flex justify-between items-center border-t pt-4 ${darkMode ? "border-slate-800" : "border-gray-100"}`}>
                      <span className={darkMode ? "text-slate-400" : "text-gray-550"}>Course Fee</span>
                      <span className={`text-2xl font-black ${darkMode ? "text-white" : "text-slate-900"}`}>{formatCurrency(course.fees)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
          {/* Abstract pastel decorations */}
          <div className="absolute right-0 top-0 -mr-24 -mt-24 w-[360px] h-[360px] rounded-full bg-indigo-300/10 blur-[100px] pointer-events-none" />
          <div className="absolute right-1/4 bottom-0 -mb-20 w-[240px] h-[240px] rounded-full bg-pink-300/10 blur-[80px] pointer-events-none" />
        </div>
      </section>

      {/* About Course */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
        <div className={`backdrop-blur-md border rounded-[32px] p-8 shadow-sm transition duration-300 ${darkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-white/80 border-gray-100/60"}`}>
          <h2 className={`text-2xl font-black tracking-tight mb-6 ${darkMode ? "text-white" : "text-slate-900"}`}>About Course</h2>
          <div className={`text-sm font-medium leading-relaxed space-y-4 ${darkMode ? "text-slate-350" : "text-gray-600"}`}>
            <p>{course.description || "This course delivers extensive offline classes focusing on building developer skillsets."}</p>
            <p>During the sessions, students are mentored live in state-of-the-art Noida IT labs, tackling daily exercises, mock audits, and dynamic software implementations. The syllabus is certified and aligned directly with modern hiring benchmarks.</p>
          </div>
        </div>
      </section>

      {/* Technologies Covered */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <div className={`backdrop-blur-md border rounded-[32px] p-8 shadow-sm transition duration-300 ${darkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-white/80 border-gray-100/60"}`}>
          <h2 className={`text-2xl font-black tracking-tight mb-8 ${darkMode ? "text-white" : "text-slate-900"}`}>Technologies Covered</h2>
          <div className="flex flex-wrap gap-3">
            {techStack.map((tech, idx) => (
              <span
                key={idx}
                className={`px-5 py-3.5 border rounded-2xl text-xs font-black shadow-sm ${darkMode ? "bg-slate-950 border-slate-850 text-indigo-400" : "bg-gray-50 border-gray-200/50 text-indigo-600"}`}
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Course Curriculum Accordion */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <div className={`backdrop-blur-md border rounded-[32px] p-8 shadow-sm transition duration-300 ${darkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-white/80 border-gray-100/60"}`}>
          <h2 className={`text-2xl font-black tracking-tight mb-2 ${darkMode ? "text-white" : "text-slate-900"}`}>Course Curriculum</h2>
          <p className={`text-xs font-semibold mb-8 ${darkMode ? "text-slate-400" : "text-gray-500"}`}>Dynamic curriculum structures configured from the Admin Panel</p>

          <div className="space-y-4 max-w-3xl">
            {syllabusModules.map((mod, idx) => {
              const isOpen = openModule === idx;
              return (
                <div
                  key={idx}
                  className={`border rounded-2xl overflow-hidden transition ${darkMode ? "bg-slate-950/60 border-slate-800" : "bg-white/80 border-gray-150"}`}
                >
                  <button
                    onClick={() => setOpenModule(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between p-5 text-left font-bold"
                  >
                    <div>
                      <span className="text-[10px] text-indigo-650 dark:text-indigo-400 uppercase tracking-wide block mb-1">{mod.title}</span>
                      <span className={`text-sm font-extrabold ${darkMode ? "text-slate-200" : "text-slate-900"}`}>{mod.subtitle}</span>
                    </div>
                    {isOpen ? <ChevronUp size={18} className="text-indigo-655 dark:text-indigo-450" /> : <ChevronDown size={18} className="text-gray-400" />}
                  </button>
                  {isOpen && (
                    <div className={`px-5 pb-5 pt-1 text-xs leading-relaxed border-t mt-1 ${darkMode ? "text-slate-400 border-slate-900" : "text-gray-500 border-gray-100"}`}>
                      {mod.content}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trainer Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <div className={`backdrop-blur-md border rounded-[32px] p-8 shadow-sm transition duration-300 ${darkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-white/80 border-gray-100/60"}`}>
          <h2 className={`text-2xl font-black tracking-tight mb-8 ${darkMode ? "text-white" : "text-slate-900"}`}>Meet the Expert Trainer</h2>
          
          {trainer ? (
            <div className={`p-6 md:p-8 border rounded-[32px] max-w-3xl flex flex-col md:flex-row gap-8 items-start ${darkMode ? "bg-slate-950/60 border-slate-850" : "bg-gray-50 border-gray-100"}`}>
              <img
                src={trainer.photo || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300"}
                alt={trainer.fullName}
                className={`w-24 h-24 rounded-3xl object-cover border flex-shrink-0 ${darkMode ? "border-slate-800" : "border-gray-200"}`}
              />
              <div className="space-y-4">
                <div>
                  <h3 className={`text-lg font-black ${darkMode ? "text-slate-200" : "text-slate-900"}`}>{trainer.fullName}</h3>
                  <p className="text-[10px] text-indigo-650 dark:text-indigo-400 font-bold uppercase tracking-wider mt-0.5">
                    {trainer.specialization || "Senior Software Instructor"}
                  </p>
                </div>
                <p className={`text-xs font-semibold leading-relaxed ${darkMode ? "text-slate-400" : "text-gray-550"}`}>
                  {trainer.bio || `${trainer.fullName} has over ${trainer.experience || 5} years of enterprise developer experience. Highly dedicated to coordinating physical coding bootcamps and live systems.`}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Experience</span>
                  <span className={`px-3 py-1 rounded-full border text-[10px] font-black ${darkMode ? "bg-slate-900 border-slate-800 text-slate-300" : "bg-white border-gray-200 text-gray-700"}`}>
                    {trainer.experience || "5"} Years
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className={`p-8 border border-dashed rounded-3xl text-center max-w-3xl ${darkMode ? "bg-slate-950/60 border-slate-800 text-slate-400" : "bg-gray-50/50 border-gray-200 text-gray-500"}`}>
              <User size={32} className="mx-auto text-gray-400 mb-3" />
              <p className="text-sm font-bold text-gray-500">Trainer details will be updated soon.</p>
            </div>
          )}
        </div>
      </section>

      {/* Upcoming Batch */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <div className={`backdrop-blur-md border rounded-[32px] p-8 shadow-sm transition duration-300 ${darkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-white/80 border-gray-100/60"}`}>
          <h2 className={`text-2xl font-black tracking-tight mb-4 ${darkMode ? "text-white" : "text-slate-900"}`}>Upcoming Batch</h2>
          <p className={`text-xs font-semibold mb-8 ${darkMode ? "text-slate-400" : "text-gray-500"}`}>Secure your slot in physical classroom centers</p>
 
          {activeBatch ? (
            <div className={`border rounded-3xl p-6 max-w-xl space-y-4 ${darkMode ? "bg-slate-950/60 border-slate-850" : "bg-gray-50 border-gray-100"}`}>
              <div className={`flex justify-between items-center pb-3 border-b ${darkMode ? "border-slate-800" : "border-gray-150"}`}>
                <span className={`text-[10px] font-bold uppercase ${darkMode ? "text-slate-400" : "text-gray-500"}`}>Batch Name</span>
                <span className={`text-sm font-extrabold ${darkMode ? "text-slate-200" : "text-slate-900"}`}>{activeBatch.batchCode}</span>
              </div>
              <div className={`flex justify-between items-center pb-3 border-b ${darkMode ? "border-slate-800" : "border-gray-150"}`}>
                <span className={`text-[10px] font-bold uppercase ${darkMode ? "text-slate-400" : "text-gray-500"}`}>Start Date</span>
                <span className={`text-xs font-bold ${darkMode ? "text-slate-300" : "text-slate-700"}`}>{batchStart}</span>
              </div>
              <div className={`flex justify-between items-center pb-3 border-b ${darkMode ? "border-slate-800" : "border-gray-150"}`}>
                <span className={`text-[10px] font-bold uppercase ${darkMode ? "text-slate-400" : "text-gray-500"}`}>Timing</span>
                <span className={`text-xs font-bold ${darkMode ? "text-slate-300" : "text-slate-700"}`}>{timing}</span>
              </div>
              <div className={`flex justify-between items-center pb-3 border-b ${darkMode ? "border-slate-800" : "border-gray-150"}`}>
                <span className={`text-[10px] font-bold uppercase ${darkMode ? "text-slate-400" : "text-gray-500"}`}>Room / Classroom</span>
                <span className={`text-xs font-bold ${darkMode ? "text-slate-300" : "text-slate-700"}`}>{activeBatch.roomNumber || "Sector 62 Noida"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-[10px] font-bold uppercase ${darkMode ? "text-slate-400" : "text-gray-500"}`}>Available Seats</span>
                <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-[10px] text-emerald-600 font-black">
                  {availableSeats !== null ? `${availableSeats} left` : "Available"}
                </span>
              </div>
            </div>
          ) : (
            <div className={`p-8 border border-dashed rounded-3xl text-center max-w-xl ${darkMode ? "bg-slate-950/60 border-slate-800 text-slate-400" : "bg-gray-50/50 border-gray-250 text-gray-500"}`}>
              <Calendar size={32} className="mx-auto text-gray-400 mb-3" />
              <p className="text-sm font-bold text-gray-500">Next batch schedule will be announced soon.</p>
            </div>
          )}
        </div>
      </section>
 
      {/* Projects Included */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <div className={`backdrop-blur-md border rounded-[32px] p-8 shadow-sm transition duration-300 ${darkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-white/80 border-gray-100/60"}`}>
          <h2 className={`text-2xl font-black tracking-tight mb-4 ${darkMode ? "text-white" : "text-slate-900"}`}>Projects Included</h2>
          <p className={`text-xs font-semibold mb-8 ${darkMode ? "text-slate-400" : "text-gray-550"}`}>Deploy production-ready applications with continuous Git checkpoints</p>
 
          {projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {projects.map((proj, idx) => (
                <div
                  key={proj.id || idx}
                  className={`border rounded-3xl p-6 flex flex-col justify-between ${darkMode ? "bg-slate-950 border-slate-850" : "bg-gray-50 border-gray-100"}`}
                >
                  <div>
                    <span className="px-2.5 py-1 rounded bg-indigo-50 dark:bg-indigo-950/40 text-[9px] font-black text-indigo-650 dark:text-indigo-400 w-max border border-indigo-100 dark:border-indigo-900/40 uppercase tracking-wider block mb-3">
                      Project {idx + 1}
                    </span>
                    <h4 className={`font-extrabold text-sm mb-2 ${darkMode ? "text-slate-200" : "text-slate-900"}`}>{proj.title}</h4>
                    <p className={`text-[11px] leading-relaxed font-semibold ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
                      {proj.description || "Hands-on real-world application."}
                    </p>
                  </div>
                  {proj.technology && (
                    <span className="text-[9px] font-black text-indigo-500 dark:text-indigo-400 uppercase mt-4 block">
                      Stack: {proj.technology}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className={`p-8 border border-dashed rounded-3xl text-center max-w-3xl ${darkMode ? "bg-slate-950/60 border-slate-800 text-slate-400" : "bg-gray-50/50 border-gray-200 text-gray-500"}`}>
              <FileText size={32} className="mx-auto text-gray-400 mb-3" />
              <p className="text-sm font-bold text-gray-500">Live projects will be assigned by the trainer.</p>
            </div>
          )}
        </div>
      </section>
 
      {/* Outcomes & Prerequisites */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <div className={`backdrop-blur-md border rounded-[32px] p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-12 transition duration-300 ${darkMode ? "bg-slate-900/80 border-slate-800/80 text-slate-100" : "bg-white/80 border-gray-100/60"}`}>
          
          {/* Outcomes */}
          <div>
            <h2 className={`text-2xl font-black tracking-tight mb-6 ${darkMode ? "text-white" : "text-slate-900"}`}>Learning Outcomes</h2>
            <ul className={`space-y-3.5 text-xs font-bold ${darkMode ? "text-slate-350" : "text-gray-600"}`}>
              {outcomesList.map((item, idx) => (
                <li key={idx} className="flex gap-2 items-start">
                  <div className="w-4 h-4 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0">
                    ✓
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
 
          {/* Prerequisites */}
          <div>
            <h2 className={`text-2xl font-black tracking-tight mb-6 ${darkMode ? "text-white" : "text-slate-900"}`}>Prerequisites</h2>
            <div className={`p-6 border rounded-3xl text-xs font-semibold leading-relaxed ${darkMode ? "bg-slate-950 border-slate-850 text-slate-400" : "bg-gray-50 border-gray-100 text-gray-600"}`}>
              {course.prerequisites || "No advanced prior programming experience required. Basic conceptual computer operations and logical thinking are highly recommended to accelerate module learning."}
            </div>
          </div>
 
        </div>
      </section>
 
      {/* Placement Support */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <div className={`backdrop-blur-md border rounded-[32px] p-8 shadow-sm transition duration-300 ${darkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-white/80 border-gray-100/60"}`}>
          <h2 className={`text-2xl font-black tracking-tight mb-4 ${darkMode ? "text-white" : "text-slate-900"}`}>Placement Support</h2>
          <p className={`text-xs font-semibold mb-8 ${darkMode ? "text-slate-400" : "text-gray-500"}`}>Career-focused milestones designed for direct industry transitions</p>
 
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: "Placement Assistance", desc: "100% active coordinate recruitment wings with startup tie-ups.", bg: "from-pink-50 to-indigo-50" },
              { title: "Resume Building", desc: "Crafting modern recruiter-friendly resume formats.", bg: "from-purple-50 to-pink-50" },
              { title: "Mock Interviews", desc: "Continuous technical screenings led by industry senior architects.", bg: "from-emerald-50 to-teal-50" },
              { title: "Career Guidance", desc: "Dedicated counselor mentorship paths matching roles.", bg: "from-yellow-50 to-amber-50" }
            ].map((item, idx) => (
              <div
                key={idx}
                className={`border rounded-3xl p-6 text-left ${darkMode ? "bg-slate-950 border-slate-850" : "bg-gray-50 border-gray-100"}`}
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100/50 dark:border-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4 shadow-sm">
                  <Briefcase size={18} />
                </div>
                <h4 className={`font-extrabold text-sm ${darkMode ? "text-slate-200" : "text-slate-900"}`}>{item.title}</h4>
                <p className={`text-xs font-medium mt-2 leading-relaxed ${darkMode ? "text-slate-400" : "text-gray-550"}`}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Certificate Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <div className={`backdrop-blur-md border rounded-[32px] p-8 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-12 items-center transition duration-300 ${darkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-white/80 border-gray-100/60"}`}>
          <div className="space-y-6">
            <h2 className={`text-2xl font-black tracking-tight ${darkMode ? "text-white" : "text-slate-900"}`}>Dual-Certificate Guarantee</h2>
            <p className={`text-sm font-semibold leading-relaxed ${darkMode ? "text-slate-400" : "text-gray-550"}`}>
              Gain verified corporate proof of your code-writing practices and systems coordinates. We issue two distinct certifications:
            </p>
            <ul className={`space-y-3.5 text-xs font-semibold ${darkMode ? "text-slate-300" : "text-gray-600"}`}>
              <li className="flex gap-2 items-start">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 flex-shrink-0" />
                <span><strong>Module Completion Certificate</strong> verifying completion of classroom laboratory modules.</span>
              </li>
              <li className="flex gap-2 items-start">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 flex-shrink-0" />
                <span><strong>Internship Completion Certificate</strong> proving active contributions to institute client development labs.</span>
              </li>
            </ul>
          </div>
          <div className={`p-1.5 rounded-3xl border max-w-md mx-auto w-full ${darkMode ? "bg-slate-950 border-slate-850" : "bg-gray-50 border-gray-100"}`}>
            <div className={`h-60 rounded-2xl flex flex-col justify-center items-center p-6 text-center relative overflow-hidden border ${darkMode ? "bg-slate-900/40 border-slate-800" : "bg-gradient-to-tr from-white to-indigo-50/50 border-gray-205"}`}>
              <Award size={48} className="text-indigo-650 dark:text-indigo-400 mb-4" />
              <h4 className={`text-sm font-black ${darkMode ? "text-slate-200" : "text-slate-900"}`}>Certificate of Achievement</h4>
              <p className="text-[10px] text-gray-400 font-bold mt-1">TIMS Internship & Training Academy</p>
              <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </section>
 
      {/* Institute Facilities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <div className={`backdrop-blur-md border rounded-[32px] p-8 shadow-sm transition duration-300 ${darkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-white/80 border-gray-100/60"}`}>
          <h2 className={`text-2xl font-black tracking-tight mb-8 ${darkMode ? "text-white" : "text-slate-900"}`}>Institute Facilities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { title: "Smart Labs", desc: "High-spec workstations with developer environments." },
              { title: "Air Conditioned Classrooms", desc: "Ergonomic configurations for student collaboration." },
              { title: "Doubt Sessions", desc: "Daily dedicated classroom support slots." }
            ].map((fac, idx) => (
              <div key={idx} className={`p-6 border rounded-3xl ${darkMode ? "bg-slate-950 border-slate-850" : "bg-gray-50 border-gray-150"}`}>
                <CheckCircle size={20} className="text-indigo-655 dark:text-indigo-400 mb-3" />
                <h4 className={`font-extrabold text-sm ${darkMode ? "text-slate-200" : "text-slate-900"}`}>{fac.title}</h4>
                <p className={`text-xs font-semibold mt-1 ${darkMode ? "text-slate-400" : "text-gray-550"}`}>{fac.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
 
      {/* Student Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <div className={`backdrop-blur-md border rounded-[32px] p-8 shadow-sm transition duration-300 ${darkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-white/80 border-gray-100/60"}`}>
          <h2 className={`text-2xl font-black tracking-tight mb-8 ${darkMode ? "text-white" : "text-slate-900"}`}>Student Reviews</h2>
          
          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((rev, idx) => (
                <div
                  key={rev.id || idx}
                  className={`border rounded-3xl p-6 text-left flex flex-col justify-between ${darkMode ? "bg-slate-950 border-slate-850" : "bg-gray-50 border-gray-100"}`}
                >
                  <p className={`text-xs font-semibold italic leading-relaxed ${darkMode ? "text-slate-350" : "text-gray-650"}`}>
                    "{rev.comment || "Excellent learning experience with dedicated trainers."}"
                  </p>
                  <div className={`flex items-center gap-3 pt-4 border-t mt-6 ${darkMode ? "border-slate-800" : "border-gray-150"}`}>
                    <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/40 flex items-center justify-center font-bold text-[10px] text-indigo-650 dark:text-indigo-400">
                      {(rev.studentName || "S").charAt(0)}
                    </div>
                    <div>
                      <h4 className={`font-extrabold text-xs ${darkMode ? "text-slate-200" : "text-slate-900"}`}>{rev.studentName || "Alumni Student"}</h4>
                      <div className="flex gap-0.5 text-yellow-500 mt-0.5">
                        {Array.from({ length: Math.round(rev.rating || 5) }).map((_, rIdx) => (
                          <Star key={rIdx} size={10} fill="currentColor" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className={`text-xs font-semibold ${darkMode ? "text-slate-400" : "text-gray-500"}`}>No student reviews available yet.</p>
          )}
        </div>
      </section>
 
      {/* FAQs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <div className={`backdrop-blur-md border rounded-[32px] p-8 shadow-sm transition duration-300 ${darkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-white/80 border-gray-100/60"}`}>
          <h2 className={`text-2xl font-black tracking-tight mb-8 ${darkMode ? "text-white" : "text-slate-900"}`}>Frequently Asked Questions</h2>
          <div className="space-y-4 max-w-3xl">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className={`border rounded-2xl ${darkMode ? "bg-slate-950 border-slate-850" : "bg-gray-50 border-gray-150"}`}>
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className={`w-full flex items-center justify-between p-5 text-left font-bold text-xs ${darkMode ? "text-slate-200" : "text-slate-855"}`}
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp size={16} className="text-indigo-650 dark:text-indigo-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                  </button>
                  {isOpen && (
                    <div className={`px-5 pb-5 pt-1 text-xs leading-relaxed border-t mt-1 ${darkMode ? "text-slate-400 border-slate-900" : "text-gray-550 border-gray-150"}`}>
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
 
      {/* Related Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <div className={`backdrop-blur-md border rounded-[32px] p-8 shadow-sm transition duration-300 ${darkMode ? "bg-slate-900/80 border-slate-800/80" : "bg-white/80 border-gray-100/60"}`}>
          <h2 className={`text-2xl font-black tracking-tight mb-8 ${darkMode ? "text-white" : "text-slate-900"}`}>Related Courses</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedCourses.length > 0 ? (
              relatedCourses.map((c, index) => {
                const grad = getGradientForIndex(index);
                return (
                  <div
                    key={c.id}
                    onClick={() => router.push(`/course/${c.id}`)}
                    className={`border rounded-[24px] p-5 hover:shadow-lg transition flex flex-col justify-between text-left cursor-pointer ${darkMode ? "bg-slate-950 border-slate-850" : "bg-white border-gray-100"}`}
                  >
                    <div className={`h-20 rounded-2xl bg-gradient-to-br ${grad.color} p-4 mb-4 relative flex flex-col justify-end`}>
                      <span className={`px-2 py-0.5 rounded bg-white/95 text-[9px] font-black ${grad.textColor} w-max border border-indigo-100 shadow-sm uppercase tracking-wide`}>
                        {c.code}
                      </span>
                    </div>
                    <div>
                      <h4 className={`font-extrabold text-sm ${darkMode ? "text-slate-200" : "text-slate-900"}`}>{c.name}</h4>
                      <p className={`text-[10px] mt-1.5 line-clamp-2 leading-relaxed ${darkMode ? "text-slate-400" : "text-gray-550"}`}>
                        {c.description || "No description available."}
                      </p>
                    </div>
                    <div className={`mt-5 pt-3.5 border-t flex items-center justify-between ${darkMode ? "border-slate-850" : "border-gray-100"}`}>
                      <span className={`text-xs font-black ${darkMode ? "text-white" : "text-slate-900"}`}>{formatCurrency(c.fees)}</span>
                      <span className="text-[10px] text-indigo-650 dark:text-indigo-400 font-extrabold hover:underline flex items-center gap-0.5">
                        Details <ArrowRight size={10} />
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className={`text-xs font-semibold ${darkMode ? "text-slate-400" : "text-gray-550"}`}>No other related courses available.</p>
            )}
          </div>
        </div>
      </section>
 
      {/* Bottom CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className={`relative overflow-hidden rounded-[32px] p-8 md:p-14 text-center shadow-md backdrop-blur-md transition-all duration-300 ${darkMode ? "bg-slate-900/40 border-slate-800" : "bg-gradient-to-r from-pink-100/60 via-yellow-50/40 to-indigo-100/50 border-white border"}`}>
          <div className="max-w-2xl mx-auto space-y-6 relative z-10">
            <h2 className={`text-3xl md:text-5xl font-black tracking-tight leading-tight ${darkMode ? "text-white" : "text-slate-900"}`}>
              Ready to Start Your Career?
            </h2>
            <p className={`text-sm font-semibold max-w-md mx-auto leading-relaxed ${darkMode ? "text-slate-300" : "text-gray-600"}`}>
              Book a counseling call with our Noida HR Operational wing and kickstart your verified dynamic batches today.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
              <button
                onClick={() => router.push(`/student/admission?courseId=${course.id}`)}
                className="px-8 py-4 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-indigo-100 transition duration-200"
              >
                Apply for Admission
              </button>
              <button
                onClick={() => alert("Admissions HR team contact info...")}
                className={`px-8 py-4 font-extrabold text-xs rounded-2xl transition duration-200 border ${darkMode ? "bg-slate-950 hover:bg-slate-900 text-slate-300 border-slate-800" : "bg-white hover:bg-gray-50 text-gray-700 border-gray-200"}`}
              >
                Contact HR
              </button>
            </div>
          </div>
          <div className="absolute right-0 top-0 -mr-24 -mt-24 w-80 h-80 rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />
          <div className="absolute left-0 bottom-0 -ml-20 -mb-20 w-64 h-64 bg-pink-500/5 blur-[100px] pointer-events-none" />
        </div>
      </section>
 
      {/* Footer */}
      <footer className={`py-12 text-center text-xs font-semibold transition-all duration-300 border-t ${darkMode ? "bg-slate-950 border-slate-900 text-slate-500" : "bg-white border-gray-100 text-gray-550"}`}>
        <p>© 2026 TIMS Training & Internship Management System. All rights reserved.</p>
      </footer>
 
    </div>
  );
}
