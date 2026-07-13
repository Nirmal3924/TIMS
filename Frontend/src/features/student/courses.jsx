"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Calendar,
  User,
  Clock,
  Play,
  Award,
  Sparkles,
  Inbox
} from "lucide-react";
import api from "@/services/api";

export default function StudentCoursesPage() {
  const router = useRouter();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get("/students/my-courses");
        if (response.data?.success && Array.isArray(response.data?.data)) {
          setCourses(response.data.data);
        } else {
          setError("Failed to load enrolled courses.");
        }
      } catch (err) {
        console.error("Failed to load student courses:", err);
        setError(err.response?.data?.message || "Failed to load courses. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-650"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto mt-8 p-6 bg-red-50 border border-red-100 rounded-2xl text-red-800 text-center font-semibold">
        {error}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 text-gray-800 antialiased text-left">
      
      {/* Header */}
      <div className="text-left">
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">My Enrolled Courses</h1>
        <p className="text-xs text-gray-500 font-bold mt-1">Access your active learning courses, syllabus, progress, and certificates.</p>
      </div>

      {courses.length === 0 ? (
        /* Empty State */
        <div className="bg-white border border-gray-100 p-12 rounded-[32px] shadow-sm flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-pink-50 text-pink-500 rounded-full flex items-center justify-center mb-4">
            <Inbox size={32} className="stroke-[1.5]" />
          </div>
          <h3 className="text-base font-bold text-gray-900 mb-2">No Courses Enrolled</h3>
          <p className="text-xs text-gray-500 max-w-[280px] leading-relaxed mb-6">
            You are not enrolled in any program yet. Browse our program catalog to kickstart your journey.
          </p>
          <button
            onClick={() => router.push("/courses")}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-655 hover:to-purple-700 text-white font-extrabold text-xs rounded-2xl shadow-lg transition duration-200"
          >
            Browse Courses
          </button>
        </div>
      ) : (
        /* Courses List */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {courses.map((course) => (
            <div key={course.id} className="bg-white border border-gray-100/80 rounded-3xl p-6 shadow-sm hover:shadow-md transition duration-300 flex flex-col justify-between relative overflow-hidden group">
              <div>
                {/* Course Thumbnail / Image */}
                <div className="w-full h-40 bg-gray-50 rounded-2xl mb-4 overflow-hidden border border-gray-100 relative">
                  {course.courseThumbnail ? (
                    <img src={course.courseThumbnail} alt={course.courseName} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-indigo-200">
                      <BookOpen size={48} className="stroke-[1]" />
                    </div>
                  )}
                  {/* Status Badge */}
                  <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[9px] font-black border uppercase ${course.status === "Active" ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-gray-50 text-gray-550 border-gray-200"}`}>
                    {course.status}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="font-extrabold text-base text-gray-900 leading-snug group-hover:text-indigo-650 transition">
                    {course.courseName}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 pt-2 text-[10px] text-gray-400 font-bold">
                    <span className="flex items-center gap-1">
                      <User size={12} />
                      Trainer: <span className="text-gray-600">{course.trainerName || "To be assigned"}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {course.duration || "Self-Paced"}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-5 space-y-1.5">
                  <div className="flex justify-between text-[10px] font-bold text-gray-500">
                    <span>Course Progress</span>
                    <span>{course.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-gradient-to-r from-indigo-500 via-pink-400 to-yellow-400 h-2 rounded-full transition-all duration-500" style={{ width: `${course.progress}%` }} />
                  </div>
                </div>
              </div>

              {/* Resume Learning Button */}
              <button
                onClick={() => router.push(`/student`)}
                className="mt-6 w-full py-3.5 bg-gray-55/60 hover:bg-indigo-650 hover:text-white border border-gray-100 hover:border-indigo-650 text-indigo-650 font-extrabold text-xs rounded-2xl transition duration-150 flex items-center justify-center gap-1.5"
              >
                <Play size={12} fill="currentColor" />
                Resume Learning
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
