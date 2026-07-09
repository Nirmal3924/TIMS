"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  BookOpen, 
  Sparkles, 
  GraduationCap, 
  Award, 
  ClipboardList, 
  ArrowRight,
  Settings,
  HelpCircle,
  Compass,
  Inbox
} from "lucide-react";
import api from "@/services/api";
import useAuthStore from "@/store/authStore";

export default function GetStartedPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { user } = useAuthStore();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    router.prefetch('/courses');
    router.prefetch('/student/profile');
    const fetchCourses = async () => {
      try {
        const response = await api.get("/courses?limit=3&status=Active");
        if (response.data?.success) {
          setCourses(response.data.data || []);
        }
      } catch (error) {
        console.error("Failed to fetch featured courses:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  if (!mounted) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-16 pt-4 md:pt-8 text-gray-800 antialiased">
      
      {/* Upper Grid Layout: Onboarding Info & Action Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Onboarding Welcome & Illustration Card */}
        <div className="lg:col-span-2 relative overflow-hidden rounded-[32px] bg-gradient-to-tr from-indigo-950 via-purple-900 to-pink-850 p-8 md:p-12 border border-white/10 shadow-2xl text-white flex flex-col justify-between min-h-[420px]">
          <div className="relative z-10 space-y-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[10px] font-bold text-pink-300 border border-white/10 shadow-sm uppercase tracking-wider">
              <Sparkles size={11} className="animate-pulse" />
              Your Journey Starts Here
            </span>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
              Welcome, <span className="bg-gradient-to-r from-pink-300 via-purple-300 to-indigo-200 bg-clip-text text-transparent">{user?.fullName || user?.name || "Learner"}</span>!
            </h1>
            <p className="text-sm md:text-base font-medium text-purple-100 leading-relaxed max-w-xl">
              You are not enrolled in any course yet. Enroll in a course to access attendance, assignments, projects, assessments, study materials, and certificates.
            </p>
          </div>

          {/* Premium Abstract Grid & Blob background */}
          <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
            <svg width="400" height="400" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M50 150 C 150 50, 250 50, 350 150 C 400 250, 300 350, 200 350 C 100 350, 0 250, 50 150 Z" fill="white" />
            </svg>
          </div>

          {/* Action Buttons for Onboarding */}
          <div className="relative z-10 flex flex-wrap gap-4 pt-8">
            <button
              onClick={() => router.push("/courses")}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-extrabold text-xs md:text-sm rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition duration-200"
            >
              <Compass size={16} />
              Browse Courses
            </button>
            <button
              onClick={() => router.push("/courses")}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-extrabold text-xs md:text-sm rounded-2xl shadow-sm hover:-translate-y-0.5 transition duration-200"
            >
              View Course Catalog
            </button>
          </div>

          {/* Sparkles / Blur Background decoration */}
          <div className="absolute right-0 top-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-pink-500/20 blur-3xl" />
          <div className="absolute right-1/3 bottom-0 -mb-20 w-72 h-72 rounded-full bg-indigo-500/35 blur-3xl" />
        </div>

        {/* Access Links Sidebar for Unenrolled Students */}
        <div className="flex flex-col gap-6 justify-between">
          {/* Illustration/Empty-state Card */}
          <div className="bg-white border border-gray-100 p-8 rounded-[32px] shadow-sm flex flex-col items-center justify-center text-center flex-1">
            <div className="w-16 h-16 bg-pink-50 text-pink-500 rounded-full flex items-center justify-center mb-4">
              <Inbox size={32} className="stroke-[1.5]" />
            </div>
            <h3 className="text-base font-bold text-gray-900 mb-2">No Active Enrollments</h3>
            <p className="text-xs text-gray-505 max-w-[240px] leading-relaxed">
              Explore our modern interactive learning program catalog to kickstart your skill building.
            </p>
          </div>

          {/* Quick Access Menu Options */}
          <div className="bg-white border border-gray-100 p-6 rounded-[32px] shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-1">
              Account & Help
            </h4>
            
            <button
              onClick={() => router.push("/student/profile")}
              className="w-full flex items-center justify-between p-3.5 bg-gray-50 hover:bg-pink-50/50 hover:text-pink-600 rounded-2xl border border-gray-50 hover:border-pink-100 transition duration-150 text-left font-semibold text-xs text-gray-700"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-xl text-gray-400 group-hover:text-pink-500 shadow-sm">
                  <Settings size={16} />
                </div>
                <span>Profile Settings</span>
              </div>
              <ArrowRight size={14} />
            </button>

            <button
              onClick={() => router.push("mailto:support@tims.com")}
              className="w-full flex items-center justify-between p-3.5 bg-gray-50 hover:bg-pink-50/50 hover:text-pink-600 rounded-2xl border border-gray-50 hover:border-pink-100 transition duration-150 text-left font-semibold text-xs text-gray-700"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-xl text-gray-400 shadow-sm">
                  <HelpCircle size={16} />
                </div>
                <span>Help & Support</span>
              </div>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm hover:shadow-md transition">
          <div className="w-12 h-12 bg-pink-50 text-pink-500 rounded-2xl flex items-center justify-center mb-4">
            <BookOpen size={24} />
          </div>
          <h3 className="text-base font-bold text-gray-900 mb-2">Industry-Ready Courses</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Unlock complete learning paths designed by industry experts to align with modern tech stacks.
          </p>
        </div>

        <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm hover:shadow-md transition">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-4">
            <ClipboardList size={24} />
          </div>
          <h3 className="text-base font-bold text-gray-900 mb-2">Real-world Projects</h3>
          <p className="text-xs text-gray-550 leading-relaxed">
            Build your portfolio with intensive project challenges graded directly by our training staff.
          </p>
        </div>

        <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm hover:shadow-md transition">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center mb-4">
            <Award size={24} />
          </div>
          <h3 className="text-base font-bold text-gray-900 mb-2">Verified Certificates</h3>
          <p className="text-xs text-gray-550 leading-relaxed">
            Earn shareable, verified course completion certificates to showcase on LinkedIn or resume.
          </p>
        </div>
      </div>

      {/* Featured Courses Discovery Content */}
      <div className="space-y-6">
        <div className="text-left">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Discover Popular Programs</h2>
          <p className="text-xs text-gray-550 font-bold mt-1">Get started by enrolling in one of our top-rated training programs</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white border border-gray-100 rounded-3xl p-6 h-48 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div key={course.id} className="bg-white border border-gray-100 rounded-3xl flex flex-col justify-between shadow-sm hover:shadow-md transition overflow-hidden group">
                <div>
                  {/* Course Banner Image */}
                  <div className="relative h-40 bg-slate-900 overflow-hidden">
                    <img 
                      src={course.imageUrl || `https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=60`} 
                      alt={course.name}
                      className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 bg-indigo-550 text-white text-[9px] font-bold px-2.5 py-1 rounded uppercase tracking-wider">
                      {course.duration || "6 Months"}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="font-extrabold text-base text-gray-900 leading-tight group-hover:text-indigo-600 transition duration-200">{course.name}</h3>
                    <p className="text-xs text-gray-550 mt-2 line-clamp-2 leading-relaxed">{course.description}</p>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <button
                    onClick={() => router.push(`/courses/${course.id}`)}
                    className="w-full py-2.5 bg-gray-50 hover:bg-indigo-600 hover:text-white border border-gray-100 hover:border-indigo-600 text-indigo-650 font-bold text-xs rounded-xl transition duration-150 flex items-center justify-center gap-1.5"
                  >
                    View Details <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
