"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  BookOpen, 
  Clock, 
  IndianRupee, 
  User, 
  MapPin, 
  Laptop, 
  Search, 
  Filter, 
  ChevronRight, 
  Sparkles, 
  Award 
} from "lucide-react";
import api from "@/services/api";
import Navbar from "@/components/common/Navbar";
import useAuthStore from "@/store/authStore";

export default function CoursesPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [categories, setCategories] = useState(["All"]);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        setLoading(true);
        // GET active courses from the public API
        const res = await api.get("/courses", {
          params: { status: "Active", limit: 100 }
        });
        const courseData = res.data?.data || [];
        setCourses(courseData);

        // Extract unique categories
        const cats = ["All", ...new Set(courseData.map(c => c.category).filter(Boolean))];
        setCategories(cats);
      } catch (err) {
        console.error("Failed to load courses:", err);
      } finally {
        setLoading(false);
      }
    };
    loadCourses();
  }, []);

  const filteredCourses = courses.filter(course => {
    const matchesSearch = 
      course.name?.toLowerCase().includes(search.toLowerCase()) ||
      course.description?.toLowerCase().includes(search.toLowerCase()) ||
      course.technologies?.toLowerCase().includes(search.toLowerCase());
    
    const matchesCategory = category === "All" || course.category === category;

    return matchesSearch && matchesCategory;
  });

  const handleBuyNow = (courseId) => {
    if (isAuthenticated) {
      router.push(`/checkout?courseId=${courseId}`);
    } else {
      router.push(`/auth/signup?course=${courseId}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-800 antialiased">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
        {/* Banner Section */}
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 md:p-12 mb-12 shadow-xl border border-slate-800">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-xs font-bold text-indigo-400 border border-indigo-500/20 shadow-sm uppercase tracking-wider mb-4">
              <Sparkles size={12} className="animate-pulse" />
              Explore Programs
            </span>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
              Upgrade Your Skills with <span className="bg-gradient-to-r from-indigo-400 to-pink-500 bg-clip-text text-transparent">TIMS Courses</span>
            </h1>
            <p className="mt-4 text-sm md:text-base font-semibold text-slate-300 leading-relaxed">
              Browse professional certification courses designed and delivered by industry experts. Get registered, complete payment, and launch your student dashboard instantly.
            </p>
          </div>
          {/* Pastel backgrounds */}
          <div className="absolute right-0 top-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-indigo-550/10 blur-3xl" />
          <div className="absolute right-1/3 bottom-0 -mb-16 w-60 h-60 rounded-full bg-pink-550/10 blur-3xl" />
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
          <div className="flex items-center bg-white border border-gray-200 rounded-2xl px-4 py-3 w-full md:max-w-md shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/20 transition duration-200">
            <Search size={18} className="text-gray-400 mr-3" />
            <input
              type="text"
              placeholder="Search courses, skills, technologies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-sm font-semibold text-gray-700 placeholder-gray-400 w-full outline-none"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition duration-200 whitespace-nowrap ${
                  category === cat
                    ? "bg-slate-900 text-white shadow-md shadow-slate-900/10"
                    : "bg-white border border-gray-200 hover:bg-gray-50 text-gray-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-12">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-3xl p-6 border border-gray-150 shadow-sm animate-pulse space-y-4">
                <div className="bg-gray-100 h-44 rounded-2xl w-full" />
                <div className="h-4 bg-gray-100 rounded w-2/3" />
                <div className="h-3 bg-gray-100 rounded w-full" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center shadow-sm">
            <BookOpen size={48} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-black text-gray-800">No Courses Found</h3>
            <p className="text-xs text-gray-400 font-bold mt-1">Try adjusting your search criteria or filters.</p>
          </div>
        ) : (
          /* Course Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {filteredCourses.map((course) => {
              const trainerName = course.batches?.[0]?.trainer?.fullName || "Industry Lead";
              const mode = course.learningOutcomes ? "Online/Offline" : "Classroom Hybrid";
              const firstBatchTiming = course.batches?.[0]?.timing || "Flexible schedule";

              return (
                <div 
                  key={course.id} 
                  className="bg-white border border-gray-100 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full overflow-hidden group"
                >
                  {/* Course Banner Image */}
                  <div className="relative h-48 bg-slate-900 overflow-hidden">
                    <img 
                      src={course.imageUrl || `https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=60`} 
                      alt={course.name}
                      className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md text-[10px] font-black text-white px-2.5 py-1 rounded-md uppercase tracking-wider">
                      {course.category || "Professional"}
                    </span>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <h3 className="text-lg font-extrabold text-gray-900 tracking-tight leading-tight group-hover:text-indigo-650 transition duration-200">
                        {course.name}
                      </h3>
                      <p className="text-xs text-gray-550 leading-relaxed font-semibold line-clamp-3">
                        {course.description || "Comprehensive hands-on training program designed to teach foundational and advanced concept domains."}
                      </p>

                      {/* Tech stack badges */}
                      {course.technologies && (
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {course.technologies.split(",").slice(0, 4).map(tech => (
                            <span key={tech} className="bg-slate-100 text-gray-700 font-bold text-[9px] px-2 py-0.5 rounded">
                              {tech.trim()}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-6 mt-6 border-t border-gray-50 space-y-4">
                      {/* Meta information */}
                      <div className="grid grid-cols-2 gap-3 text-[11px] font-bold text-gray-500">
                        <div className="flex items-center gap-1.5">
                          <Clock size={13} className="text-indigo-500" />
                          <span>{course.duration || "6 Months"}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Laptop size={13} className="text-indigo-500" />
                          <span>{mode}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <User size={13} className="text-indigo-500" />
                          <span className="truncate">{trainerName}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin size={13} className="text-indigo-500" />
                          <span>Sector 62 Noida</span>
                        </div>
                      </div>

                      {/* Fees & Action Buttons */}
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400 font-bold uppercase leading-none">Course Fee</span>
                          <span className="text-lg font-black text-gray-900 mt-1">
                            <IndianRupee size={14} className="inline -mt-0.5" />
                            {course.fees ? course.fees.toLocaleString("en-IN") : "25,000"}
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <Link 
                            href={`/courses/${course.id}`}
                            className="px-3.5 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold text-xs rounded-xl border border-gray-150 transition"
                          >
                            Details
                          </Link>
                          <button 
                            onClick={() => handleBuyNow(course.id)}
                            className="px-4 py-2.5 bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-md transition"
                          >
                            Buy Now
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
