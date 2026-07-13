"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Clock, 
  IndianRupee, 
  BookOpen, 
  Cpu, 
  Award, 
  Calendar, 
  User, 
  CheckCircle, 
  Layers,
  MapPin,
  Sparkles,
  Lock
} from "lucide-react";
import api from "@/services/api";
import Navbar from "@/shared/layouts/Navbar";
import useAuthStore from "@/store/authStore";

export default function CourseDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params?.courseId;
  const { isAuthenticated } = useAuthStore();
  
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!courseId) return;

    const loadCourseDetails = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/courses/${courseId}`);
        setCourse(res.data?.data || null);
      } catch (err) {
        console.error("Failed to load course details:", err);
      } finally {
        setLoading(false);
      }
    };
    loadCourseDetails();
  }, [courseId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-gray-800 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-50 text-gray-800 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <BookOpen size={48} className="text-gray-300 mb-4" />
          <h2 className="text-xl font-black text-gray-800">Course Not Found</h2>
          <p className="text-xs text-gray-400 mt-1 mb-6 font-bold">The course you are looking for does not exist or has been removed.</p>
          <button 
            onClick={() => router.push("/courses")}
            className="px-5 py-3 bg-slate-900 text-white rounded-2xl font-bold text-xs hover:bg-slate-800 transition"
          >
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  const trainer = course.batches?.[0]?.trainer || {
    fullName: "Vikas Kumar",
    specialization: "Principal MERN Architect",
    bio: "Passionate developer and educator with 8+ years of expertise building production Node.js and React enterprise layouts."
  };

  const handleBuyNow = () => {
    if (isAuthenticated) {
      router.push(`/checkout?courseId=${course.id}`);
    } else {
      router.push(`/auth/signup?course=${course.id}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-800 antialiased pb-20">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
        {/* Back Link */}
        <button 
          onClick={() => router.push("/courses")}
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-indigo-650 mb-8 transition"
        >
          <ArrowLeft size={14} /> Back to Catalog
        </button>

        {/* Hero split layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Main details (Span 2) */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm space-y-6">
              
              {/* Course Banner Image */}
              <div className="relative h-64 w-full rounded-2xl overflow-hidden bg-slate-900">
                <img 
                  src={course.imageUrl || `https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80`}
                  alt={course.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-3">
                <span className="px-3 py-1 bg-indigo-50 text-[10px] font-black text-indigo-650 border border-indigo-100/50 rounded-md uppercase tracking-wider block w-max">
                  {course.category || "Professional Certification"}
                </span>
                <h1 className="text-2xl md:text-3xl font-black text-gray-950 tracking-tight leading-tight">
                  {course.name}</h1>
                <p className="text-xs text-gray-400 font-bold">
                  Course Code: <span className="text-gray-700">{course.code}</span>
                </p>
              </div>

              <div className="border-t border-gray-50 pt-6 space-y-4">
                <h3 className="text-sm font-extrabold text-gray-900">Course Overview</h3>
                <p className="text-xs md:text-sm text-gray-550 leading-relaxed font-semibold">
                  {course.description || "Learn foundational concepts, industry workflows, and core tooling in this hands-on training curriculum. Designed with detailed project submissions to ensure practical experience."}
                </p>
              </div>

              {/* Technologies covered */}
              {course.technologies && (
                <div className="border-t border-gray-50 pt-6 space-y-4">
                  <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-1.5">
                    <Cpu size={15} className="text-indigo-500" />
                    Technologies Covered
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {course.technologies.split(",").map(tech => (
                      <span key={tech} className="bg-slate-100 text-gray-700 font-bold text-xs px-3.5 py-1.5 rounded-xl border border-slate-200/40">
                        {tech.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Syllabus section */}
            <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm space-y-6">
              <h3 className="text-base font-extrabold text-gray-950 flex items-center gap-2">
                <BookOpen size={18} className="text-indigo-500" />
                Course Syllabus & Curriculum
              </h3>
              
              <div className="space-y-4 text-xs md:text-sm text-gray-550 leading-relaxed font-semibold whitespace-pre-line">
                {course.syllabus || `• Module 1: Introduction & Basic Tooling Setup
• Module 2: Intermediate Workflows and Layout Control
• Module 3: Advanced Concepts, Optimizations, & Architectural Logic
• Module 4: Live Enterprise Project Submission and Review`}
              </div>
            </div>

            {/* Trainer profile info */}
            <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm space-y-6">
              <h3 className="text-base font-extrabold text-gray-950 flex items-center gap-2">
                <User size={18} className="text-indigo-500" />
                Your Trainer
              </h3>
              
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <img 
                  src={trainer.photo || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=256&h=256&fit=crop&q=80`}
                  alt={trainer.fullName}
                  className="w-16 h-16 rounded-2xl object-cover border border-gray-100 flex-shrink-0"
                />
                <div className="space-y-2">
                  <h4 className="text-sm font-black text-gray-900">{trainer.fullName}</h4>
                  <span className="text-[10px] font-extrabold text-indigo-650 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider block w-max">
                    {trainer.specialization || "Lead Trainer"}
                  </span>
                  <p className="text-xs text-gray-500 leading-normal font-semibold">
                    {trainer.bio || "Industry lead working on building web layouts and coaching students to construct real production programs."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Checkout sidebar panel (Span 1) */}
          <div className="space-y-6">
            <div className="bg-white rounded-[32px] border border-gray-100 p-6 shadow-sm space-y-6 sticky top-28">
              
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Enrollment Price</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black text-gray-950">
                    <IndianRupee size={18} className="inline -mt-1" />
                    {course.fees ? course.fees.toLocaleString("en-IN") : "25,000"}
                  </span>
                  <span className="text-xs text-gray-450 font-bold">inclusive of GST</span>
                </div>
              </div>

              {/* Specs checklist */}
              <div className="space-y-4 pt-4 border-t border-gray-50 text-xs font-semibold text-gray-650">
                <div className="flex items-center gap-3">
                  <Clock size={16} className="text-indigo-500 flex-shrink-0" />
                  <span>Duration: <strong>{course.duration || "6 Months"}</strong></span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar size={16} className="text-indigo-500 flex-shrink-0" />
                  <span>Next Batch: <strong>{course.batches?.[0]?.daysOfWeek || "Mon,Wed,Fri"}</strong></span>
                </div>
                <div className="flex items-center gap-3">
                  <Layers size={16} className="text-indigo-500 flex-shrink-0" />
                  <span>Timing: <strong>{course.batches?.[0]?.timing || "10:30 AM - 12:30 PM"}</strong></span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin size={16} className="text-indigo-500 flex-shrink-0" />
                  <span>Location: <strong>Sector 62 Noida</strong></span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-50 space-y-3">
                <button 
                  onClick={handleBuyNow}
                  className="w-full py-4 bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-95 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-indigo-50 transition duration-200"
                >
                  Buy Course Now
                </button>
                <div className="flex items-center justify-center gap-1.5 text-[10px] text-gray-400 font-bold">
                  <Lock size={12} className="text-emerald-500" /> Secure checkout & SSL encrypted payments
                </div>
              </div>

              {/* Course Perks/Benefits */}
              <div className="pt-4 border-t border-gray-50 space-y-3 text-left">
                <span className="text-[10px] text-gray-400 font-black uppercase tracking-wider block">Course Benefits</span>
                <div className="space-y-2.5 text-[11px] font-bold text-gray-600">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={13} className="text-emerald-500 flex-shrink-0" />
                    <span>Industry Expert Mentorship</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={13} className="text-emerald-500 flex-shrink-0" />
                    <span>Live Capstone Projects</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={13} className="text-emerald-500 flex-shrink-0" />
                    <span>Verified TIMS Course Certificate</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={13} className="text-emerald-500 flex-shrink-0" />
                    <span>Active Placement Assistance</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
