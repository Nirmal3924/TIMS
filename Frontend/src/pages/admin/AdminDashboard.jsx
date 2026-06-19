"use client";

import React, { useState, useEffect } from "react";
import WelcomeHeader from "@/components/dashboard/WelcomeHeader";
import StatsGrid from "@/components/dashboard/StatsGrid";
import ChartsGrid from "@/components/dashboard/ChartsGrid";
import ActivityGrid from "@/components/dashboard/ActivityGrid";
import FooterGrid from "@/components/dashboard/FooterGrid";
import useCourseStore from "@/store/courseStore";
import useBatchStore from "@/store/batchStore";
import useAuthStore from "@/store/authStore";
import api from "@/services/api";
import { X, BookOpen, Plus, Calendar, Clock, DollarSign, AlertCircle, CheckCircle2 } from "lucide-react";

export default function AdminDashboard() {
  const [mounted, setMounted] = useState(false);

  // Modal visibility states
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);

  // Course form inputs
  const [courseName, setCourseName] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [courseDesc, setCourseDesc] = useState("");
  const [courseDuration, setCourseDuration] = useState("");
  const [coursePrice, setCoursePrice] = useState("");
  const [courseImageUrl, setCourseImageUrl] = useState("");
  const [courseSyllabus, setCourseSyllabus] = useState("");
  const [coursePrerequisites, setCoursePrerequisites] = useState("");
  const [courseTrainerId, setCourseTrainerId] = useState("");
  const [courseProjectTitle, setCourseProjectTitle] = useState("");
  const [courseProjectDesc, setCourseProjectDesc] = useState("");
  const [courseProjectTech, setCourseProjectTech] = useState("");

  // Trainers list for dropdown selection
  const [trainersList, setTrainersList] = useState([]);

  // Batch form inputs
  const [batchCode, setBatchCode] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [batchTrainer, setBatchTrainer] = useState("John Trainer"); // Default to seeded trainer
  const [batchStartDate, setBatchStartDate] = useState("");
  const [batchEndDate, setBatchEndDate] = useState("");
  const [batchTiming, setBatchTiming] = useState("9:00 AM - 12:00 PM");
  const [batchDays, setBatchDays] = useState("Mon,Wed,Fri");
  const [batchRoom, setBatchRoom] = useState("Room 402");
  const [batchMaxStudents, setBatchMaxStudents] = useState("30");

  // Form feedback states
  const [formSuccess, setFormSuccess] = useState("");
  const [formError, setFormError] = useState("");

  const { courses, fetchCourses, createCourse, isSubmitting: isCourseSubmitting } = useCourseStore();
  const { createBatch, isSubmitting: isBatchSubmitting } = useBatchStore();
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    setMounted(true);
    fetchCourses();

    // Fetch trainers for dropdown
    const fetchTrainers = async () => {
      try {
        const res = await api.get("/hr/trainers");
        if (res.data?.success) {
          setTrainersList(res.data.data || []);
        }
      } catch (err) {
        console.error("Failed to load trainers for dropdown:", err);
      }
    };

    fetchTrainers();
  }, [fetchCourses]);

  const getFormattedDate = () => {
    return new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      weekday: "long",
    });
  };

  // Handle Course submission
  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!courseName || !courseCode || !courseDuration || !coursePrice) {
      setFormError("Please fill out all required fields.");
      return;
    }

    try {
      await createCourse({
        name: courseName,
        code: courseCode,
        description: courseDesc,
        duration: courseDuration,
        price: parseFloat(coursePrice) || 0,
        imageUrl: courseImageUrl,
        syllabus: courseSyllabus,
        prerequisites: coursePrerequisites,
        trainerId: courseTrainerId || undefined,
        projectTitle: courseProjectTitle || undefined,
        projectDescription: courseProjectDesc,
        projectTechnology: courseProjectTech,
      });

      setFormSuccess("Course created successfully!");
      // Reset fields
      setCourseName("");
      setCourseCode("");
      setCourseDesc("");
      setCourseDuration("");
      setCoursePrice("");
      setCourseImageUrl("");
      setCourseSyllabus("");
      setCoursePrerequisites("");
      setCourseTrainerId("");
      setCourseProjectTitle("");
      setCourseProjectDesc("");
      setCourseProjectTech("");
      
      // Close modal after success animation
      setTimeout(() => {
        setIsCourseModalOpen(false);
        setFormSuccess("");
      }, 1500);
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to create course. Ensure code is unique.");
    }
  };

  // Handle Batch submission
  const handleCreateBatch = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!batchCode || !selectedCourseId || !batchStartDate || !batchEndDate) {
      setFormError("Please fill out all required fields.");
      return;
    }

    try {
      await createBatch({
        batchCode: batchCode,
        courseId: selectedCourseId,
        startDate: new Date(batchStartDate).toISOString(),
        endDate: new Date(batchEndDate).toISOString(),
        maxStudents: parseInt(batchMaxStudents) || 30,
        timing: batchTiming,
        daysOfWeek: batchDays,
        roomNumber: batchRoom,
      });

      setFormSuccess("Batch created successfully!");
      // Reset fields
      setBatchCode("");
      setSelectedCourseId("");
      setBatchStartDate("");
      setBatchEndDate("");
      
      setTimeout(() => {
        setIsBatchModalOpen(false);
        setFormSuccess("");
      }, 1500);
    } catch (err) {
      setFormError(err.message || "Failed to create batch. Ensure batch code is unique.");
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6 pb-10 relative">
      {/* Welcome & Date Header */}
      <WelcomeHeader name={user?.name || "Admin"} date={getFormattedDate()} />

      {/* Analytics Mini Grid */}
      <StatsGrid mounted={mounted} />

      {/* Main Charts Row */}
      <ChartsGrid mounted={mounted} />

      {/* Grid: Recent Students, Recent Payments, Upcoming Classes */}
      <ActivityGrid />

      {/* Bottom Section: Quick Actions & System Overview */}
      <FooterGrid 
        mounted={mounted} 
        onCreateCourse={() => { setFormError(""); setFormSuccess(""); setIsCourseModalOpen(true); }}
        onCreateBatch={() => { setFormError(""); setFormSuccess(""); setIsBatchModalOpen(true); }}
      />

      {/* ============================================ */}
      {/* CREATE COURSE MODAL (Glassmorphic & Premium) */}
      {/* ============================================ */}
      {isCourseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white/95 border border-slate-100 rounded-3xl p-6 md:p-8 w-full max-w-xl shadow-2xl relative animate-in fade-in zoom-in-95 duration-250 text-left max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsCourseModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-gray-50 border border-gray-100 rounded-xl hover:bg-gray-100 transition text-gray-500"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600 border border-emerald-100/30">
                <BookOpen size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black text-gray-900 leading-none">Create New Course</h3>
                <p className="text-[10px] text-gray-400 font-bold mt-1.5 uppercase tracking-wider">Offline Classroom Program</p>
              </div>
            </div>

            {formError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 text-xs p-3.5 rounded-2xl mb-5 flex items-start gap-2.5">
                <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
                <span className="font-bold">{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs p-3.5 rounded-2xl mb-5 flex items-start gap-2.5">
                <CheckCircle2 size={15} className="mt-0.5 flex-shrink-0" />
                <span className="font-bold">{formSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateCourse} className="space-y-4 text-xs font-bold text-gray-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Course Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MERN Stack Dev"
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Course Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MERN-2026"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Course Description</label>
                <textarea
                  placeholder="Describe key technologies, project details, and goals..."
                  rows="3"
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition font-medium"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Duration (e.g. 4 Months) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 4 Months"
                    value={courseDuration}
                    onChange={(e) => setCourseDuration(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Course Price (₹) *</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                      <DollarSign size={13} />
                    </div>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 35000"
                      value={coursePrice}
                      onChange={(e) => setCoursePrice(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200/60 rounded-xl pl-8 pr-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Course Thumbnail Image URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={courseImageUrl}
                    onChange={(e) => setCourseImageUrl(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Prerequisites</label>
                  <input
                    type="text"
                    placeholder="e.g. Basic Javascript, HTML/CSS"
                    value={coursePrerequisites}
                    onChange={(e) => setCoursePrerequisites(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Technologies Covered (Comma-separated syllabus modules)</label>
                <input
                  type="text"
                  placeholder="e.g. React, Node.js, Express, MongoDB"
                  value={courseSyllabus}
                  onChange={(e) => setCourseSyllabus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition font-medium"
                />
              </div>

              {/* Optional Batch & Trainer assignment */}
              <div className="border-t border-dashed border-gray-200/60 pt-4 space-y-4">
                <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-wider">Assign Initial Trainer & Batch (Optional)</h4>
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Course Trainer</label>
                  <select
                    value={courseTrainerId}
                    onChange={(e) => setCourseTrainerId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition font-medium text-gray-700 font-bold"
                  >
                    <option value="">No trainer assigned initially...</option>
                    {trainersList.map((trainer) => (
                      <option key={trainer.id} value={trainer.id}>
                        {trainer.fullName} ({trainer.specialization || "Trainer"})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Optional Course Project assignment */}
              <div className="border-t border-dashed border-gray-200/60 pt-4 space-y-4">
                <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-wider">Create Initial Project Template (Optional)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Project Title</label>
                    <input
                      type="text"
                      placeholder="e.g. E-Commerce Backend API"
                      value={courseProjectTitle}
                      onChange={(e) => setCourseProjectTitle(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition font-medium"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Project Technology Stack</label>
                    <input
                      type="text"
                      placeholder="e.g. Node.js, Express, Sequelize"
                      value={courseProjectTech}
                      onChange={(e) => setCourseProjectTech(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition font-medium"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Project Description</label>
                  <textarea
                    placeholder="Describe project details, specifications, and scope..."
                    rows="2"
                    value={courseProjectDesc}
                    onChange={(e) => setCourseProjectDesc(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition font-medium"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-gray-50 mt-6">
                <button
                  type="button"
                  onClick={() => setIsCourseModalOpen(false)}
                  className="px-5 py-3 border border-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCourseSubmitting}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-100 transition disabled:bg-slate-100 disabled:text-slate-400"
                >
                  {isCourseSubmitting ? "Creating..." : "Save Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* CREATE BATCH MODAL (Glassmorphic & Premium)  */}
      {/* ============================================ */}
      {isBatchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white/95 border border-slate-100 rounded-3xl p-6 md:p-8 w-full max-w-lg shadow-2xl relative animate-in fade-in zoom-in-95 duration-250 text-left max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsBatchModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-gray-50 border border-gray-100 rounded-xl hover:bg-gray-100 transition text-gray-500"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-purple-50 rounded-2xl text-purple-600 border border-purple-100/30">
                <Plus size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black text-gray-900 leading-none">Create New Batch</h3>
                <p className="text-[10px] text-gray-400 font-bold mt-1.5 uppercase tracking-wider">Physical Batch Allocation</p>
              </div>
            </div>

            {formError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 text-xs p-3.5 rounded-2xl mb-5 flex items-start gap-2.5">
                <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
                <span className="font-bold">{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs p-3.5 rounded-2xl mb-5 flex items-start gap-2.5">
                <CheckCircle2 size={15} className="mt-0.5 flex-shrink-0" />
                <span className="font-bold">{formSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateBatch} className="space-y-4 text-xs font-bold text-gray-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Batch Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MERN-2026-01"
                    value={batchCode}
                    onChange={(e) => setBatchCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Select Course *</label>
                  <select
                    required
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition font-medium text-gray-700"
                  >
                    <option value="">Choose Course...</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.name} ({course.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={batchStartDate}
                    onChange={(e) => setBatchStartDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition font-medium text-gray-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">End Date *</label>
                  <input
                    type="date"
                    required
                    value={batchEndDate}
                    onChange={(e) => setBatchEndDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition font-medium text-gray-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Batch Timing (e.g. 9-12 AM)</label>
                  <input
                    type="text"
                    placeholder="9:00 AM - 12:00 PM"
                    value={batchTiming}
                    onChange={(e) => setBatchTiming(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Days (e.g. Mon,Wed,Fri)</label>
                  <input
                    type="text"
                    placeholder="Mon,Wed,Fri"
                    value={batchDays}
                    onChange={(e) => setBatchDays(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Room / Lab</label>
                  <input
                    type="text"
                    placeholder="Room 402"
                    value={batchRoom}
                    onChange={(e) => setBatchRoom(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Max Capacity</label>
                  <input
                    type="number"
                    value={batchMaxStudents}
                    onChange={(e) => setBatchMaxStudents(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-gray-500 uppercase text-[9px] tracking-wider">Assigned Trainer</label>
                  <input
                    type="text"
                    disabled
                    value={batchTrainer}
                    className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 text-gray-400 outline-none transition font-medium"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-gray-50 mt-6">
                <button
                  type="button"
                  onClick={() => setIsBatchModalOpen(false)}
                  className="px-5 py-3 border border-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isBatchSubmitting}
                  className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold shadow-md shadow-purple-100 transition disabled:bg-slate-100 disabled:text-slate-400"
                >
                  {isBatchSubmitting ? "Creating..." : "Save Batch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
