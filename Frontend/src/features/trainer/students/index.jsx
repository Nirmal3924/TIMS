"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  Search,
  BookOpen,
  Mail,
  Phone,
  Calendar,
  Sparkles,
  ChevronRight,
  TrendingUp,
  UserCheck,
  X,
  FileText,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Award,
  Clock,
  MapPin
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import useBatchStore from "@/store/batchStore";
import batchService from "@/services/batch.service";
import studentService from "@/services/student.service";
import assignmentsService from "@/services/assignments.service";

export default function TrainerStudentsPage() {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [batchesList, setBatchesList] = useState([]);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Detail View State
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [studentDetails, setStudentDetails] = useState(null);
  const [batchAssignments, setBatchAssignments] = useState([]);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);

  // Lightbox State
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState("");

  const handleImageClick = (e, photoUrl) => {
    e.stopPropagation();
    setLightboxImage(photoUrl);
    setIsLightboxOpen(true);
  };

  const { user } = useAuthStore();
  const { fetchBatchesByTrainer } = useBatchStore();

  useEffect(() => {
    setMounted(true);
    const loadBatches = async () => {
      try {
        const trainerId = user?.trainerProfileId || user?.id;
        let list = [];
        if (trainerId) {
          list = await fetchBatchesByTrainer(trainerId);
        }
        
        // Fallback to all system batches if trainer-specific is empty
        if (!list || list.length === 0) {
          const res = await batchService.getAllBatches(1, 50);
          list = res.data || [];
        }

        setBatchesList(list);
        if (list && list.length > 0) {
          setSelectedBatchId(list[0].id);
        }
      } catch (err) {
        console.error("Failed to load batches", err);
      }
    };
    loadBatches();
  }, [user]);

  useEffect(() => {
    if (!selectedBatchId) {
      setStudents([]);
      return;
    }
    const loadStudentsData = async () => {
      setIsLoading(true);
      try {
        const res = await batchService.getBatchById(selectedBatchId);
        console.log("TrainerStudentsPage: getBatchById raw res =", res);
        
        // Resolve the actual batch object (details)
        const details = res?.data || res;
        console.log("TrainerStudentsPage: resolved details =", details);

        if (details && details.enrollments) {
          const batchStudents = details.enrollments.map(e => ({
            ...e.student,
            batchName: details.name,
            batchId: details.id,
            enrollmentDate: e.enrollmentDate
          })).filter(Boolean);
          setStudents(batchStudents);
        } else {
          const nestedDetails = details?.data;
          if (nestedDetails && nestedDetails.enrollments) {
            const batchStudents = nestedDetails.enrollments.map(e => ({
              ...e.student,
              batchName: nestedDetails.name,
              batchId: nestedDetails.id,
              enrollmentDate: e.enrollmentDate
            })).filter(Boolean);
            setStudents(batchStudents);
          } else {
            setStudents([]);
          }
        }
      } catch (err) {
        console.error("Failed to load students for batch", err);
        setStudents([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadStudentsData();
  }, [selectedBatchId]);

  const handleStudentClick = async (student) => {
    setSelectedStudent(student);
    setIsDetailOpen(true);
    setActiveTab("overview");
    setIsDetailsLoading(true);
    setStudentDetails(null);
    setBatchAssignments([]);
    try {
      // 1. Fetch detailed student with relations
      const detailsRes = await studentService.getStudentById(student.id);
      const details = detailsRes?.data || detailsRes;
      setStudentDetails(details);

      // 2. Fetch all assignments to filter for this batch
      const allAssignments = await assignmentsService.getAll();
      const filteredAssignments = allAssignments.filter(
        (a) => a.batchId === student.batchId || a.batchId === selectedBatchId
      );
      setBatchAssignments(filteredAssignments);
    } catch (err) {
      console.error("Error loading student details", err);
    } finally {
      setIsDetailsLoading(false);
    }
  };

  if (!mounted) return null;

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.studentId?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  // Calculations for detailed panel
  const getSubmissionsMap = () => {
    if (!studentDetails?.submissions) return {};
    const map = {};
    studentDetails.submissions.forEach(sub => {
      map[sub.assignmentId] = sub;
    });
    return map;
  };

  const submissionsMap = getSubmissionsMap();
  
  // MCQ Quizzes
  const mcqAssignments = batchAssignments.filter(a => a.description?.startsWith("MCQ_QUIZ:"));
  const totalBatchAssignments = mcqAssignments.length;
  const submittedCount = mcqAssignments.filter(a => submissionsMap[a.id]).length;
  const pendingCount = totalBatchAssignments - submittedCount;

  // Classroom & DB Projects
  const classroomProjects = batchAssignments.filter(a => !a.description?.startsWith("MCQ_QUIZ:"));
  const dbProjects = studentDetails?.projects || [];
  
  // Merge both classroom projects (which are assignments under the hood) and DB projects
  const combinedProjects = [
    ...classroomProjects.map(p => {
      const sub = submissionsMap[p.id];
      return {
        id: p.id,
        title: p.title,
        description: p.description || p.instructions || "",
        technology: "Classroom Project",
        status: sub ? sub.status : "Pending Submission",
        marks: sub?.marks !== undefined && sub?.marks !== null ? sub.marks : null,
        feedback: sub?.feedback || "",
        githubUrl: sub?.submissionUrl && (sub.submissionUrl.startsWith("http") || sub.submissionUrl.startsWith("/")) ? sub.submissionUrl : "",
        liveUrl: "",
        maxMarks: p.maxMarks || 100
      };
    }),
    ...dbProjects.map(p => ({
      id: p.id,
      title: p.title,
      description: p.description || "",
      technology: p.technology || "Independent Project",
      status: p.status,
      marks: p.marks,
      feedback: p.feedback,
      githubUrl: p.githubUrl,
      liveUrl: p.liveUrl,
      maxMarks: 100
    }))
  ];

  // Attendance stats
  const attendances = studentDetails?.attendances || [];
  const totalClasses = attendances.length;
  const presentClasses = attendances.filter(a => a.status === "PRESENT" || a.status === "LATE").length;
  const absentClasses = attendances.filter(a => a.status === "ABSENT").length;
  const attendancePercentage = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0;

  // Enrollment Grade Info
  const activeEnrollment = studentDetails?.enrollments?.find(e => e.batchId === selectedBatchId) || studentDetails?.enrollments?.[0];

  // Helper to resolve backend image urls
  const getPhotoUrl = (photoPath) => {
    if (!photoPath) return null;
    if (photoPath.startsWith("http")) return photoPath;
    const backendBase = process.env.NEXT_PUBLIC_API_URL 
      ? process.env.NEXT_PUBLIC_API_URL.replace("/api/v1", "") 
      : "http://localhost:5000";
    return `${backendBase}${photoPath}`;
  };

  return (
    <div className="space-y-8 pb-12 bg-gray-55/50 min-h-screen text-gray-800 antialiased relative">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-100/60 via-purple-100/40 to-pink-100/50 p-6 md:p-8 border border-white/60 shadow-sm backdrop-blur-md">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 text-[10px] font-bold text-indigo-600 border border-indigo-100/40 shadow-sm uppercase tracking-wider mb-3.5">
              <Users size={11} className="animate-pulse" />
              My Students Roster
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
              Class Cohorts & Students
            </h1>
            <p className="mt-2 text-xs md:text-sm font-semibold text-gray-650 leading-relaxed">
              Monitor, filter, and view details of all students enrolled in your allocated training batches. Click on a student to see their complete performance profile.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            {/* Batch Filter Dropdown */}
            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="px-4 py-2.5 text-xs font-semibold rounded-2xl bg-white/80 border border-white/80 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-sm transition bg-white cursor-pointer"
            >
              <option value="" disabled>Select Batch</option>
              {batchesList.map(b => (
                <option key={b.id} value={b.id}>{b.name || b.batchCode}</option>
              ))}
            </select>

            {/* Quick Search */}
            <div className="relative w-full sm:w-64">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-450" />
              <input
                type="text"
                placeholder="Search name, email, ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-xs font-semibold rounded-2xl bg-white/80 border border-white/80 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-sm focus:bg-white transition"
              />
            </div>
          </div>
        </div>

        {/* Abstract decoration blobs */}
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-purple-200/20 blur-3xl" />
      </div>

      {/* Main Content Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-bold text-gray-500">Loading student cohorts...</p>
        </div>
      ) : (
        <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-extrabold text-gray-900">Enrolled Students List</h3>
              <p className="text-[10px] text-gray-400 font-semibold mt-1">
                Showing {filteredStudents.length} of {students.length} total students. Click a row to view full academic profile.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-[10px] text-gray-400 font-black uppercase tracking-wider">
                  <th className="pb-3 pl-2">Student ID</th>
                  <th className="pb-3">Full Name</th>
                  <th className="pb-3">Batch Info</th>
                  <th className="pb-3">Contact Details</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 pr-2 text-right">Joining Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((st) => (
                    <tr
                      key={st.id}
                      onClick={() => handleStudentClick(st)}
                      className="hover:bg-indigo-50/20 cursor-pointer transition duration-200 group"
                    >
                      <td className="py-4 pl-2 text-xs font-black text-indigo-600 group-hover:text-indigo-700 transition">
                        {st.studentId}
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-xs font-black text-indigo-600 border border-indigo-100 group-hover:scale-105 transition overflow-hidden ${st.photo ? 'cursor-zoom-in' : ''}`}
                            onClick={(e) => {
                              if (st.photo) {
                                handleImageClick(e, getPhotoUrl(st.photo));
                              }
                            }}
                          >
                            {st.photo ? (
                              <img src={getPhotoUrl(st.photo)} alt={st.fullName} className="w-full h-full object-cover" />
                            ) : (
                              st.fullName?.charAt(0) || "S"
                            )}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-gray-900 block group-hover:text-indigo-905 transition">{st.fullName}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className="px-2 py-0.5 rounded bg-purple-50 text-[9px] font-black text-purple-600 border border-purple-100">
                          {st.batchName || "N/A"}
                        </span>
                      </td>
                      <td className="py-4">
                        <div className="space-y-1">
                          <span className="text-xs font-semibold text-gray-650 flex items-center gap-1.5">
                            <Mail size={12} className="text-gray-400" />
                            {st.email}
                          </span>
                          <span className="text-[10px] text-gray-450 flex items-center gap-1.5">
                            <Phone size={12} className="text-gray-400" />
                            {st.phone || "N/A"}
                          </span>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${
                          st.status === "Active" 
                            ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                            : "bg-amber-50 border-amber-100 text-amber-600"
                        }`}>
                          {st.status || "Active"}
                        </span>
                      </td>
                      <td className="py-4 pr-2 text-right text-xs font-semibold text-gray-500">
                        {st.joiningDate ? new Date(st.joiningDate).toLocaleDateString() : "N/A"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-xs text-gray-400 font-semibold">
                      No students found matching filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slide-over Detailed Student Drawer */}
      {isDetailOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
          <div className="absolute inset-0 overflow-hidden">
            {/* Overlay backdrop */}
            <div
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity duration-350 ease-out"
              onClick={() => setIsDetailOpen(false)}
            />

            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <div className="pointer-events-auto w-screen max-w-3xl transform transition duration-500 ease-in-out">
                <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-2xl border-l border-gray-150">
                  
                  {/* Drawer Header */}
                  <div className="relative px-6 py-6 bg-gradient-to-r from-indigo-900 to-indigo-950 text-white">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-xl font-black text-white border border-white/20 overflow-hidden ${selectedStudent?.photo ? 'cursor-zoom-in' : ''}`}
                          onClick={(e) => {
                            if (selectedStudent?.photo) {
                              handleImageClick(e, getPhotoUrl(selectedStudent.photo));
                            }
                          }}
                        >
                          {selectedStudent?.photo ? (
                            <img src={getPhotoUrl(selectedStudent.photo)} alt={selectedStudent.fullName} className="w-full h-full object-cover" />
                          ) : (
                            selectedStudent?.fullName?.charAt(0) || "S"
                          )}
                        </div>
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-indigo-250 bg-indigo-500/20 px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                            {selectedStudent?.studentId}
                          </span>
                          <h2 className="text-lg font-extrabold text-white mt-1.5">{selectedStudent?.fullName}</h2>
                          <p className="text-xs text-indigo-200 mt-0.5 font-medium flex items-center gap-1">
                            <BookOpen size={12} /> {selectedStudent?.course || "No Course Info"}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => setIsDetailOpen(false)}
                        className="rounded-xl bg-white/10 hover:bg-white/20 p-2 text-white/80 hover:text-white transition duration-200 border border-white/10"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    {/* Quick contact list inside header */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-6 pt-4 border-t border-white/10 text-xs text-indigo-100">
                      <div className="flex items-center gap-2">
                        <Mail size={13} className="text-indigo-300" />
                        <span className="truncate font-semibold">{selectedStudent?.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone size={13} className="text-indigo-300" />
                        <span className="font-semibold">{selectedStudent?.phone || "N/A"}</span>
                      </div>
                      <div className="flex items-center gap-2 col-span-2 md:col-span-1">
                        <Calendar size={13} className="text-indigo-300" />
                        <span className="font-semibold">Joined {selectedStudent?.joiningDate ? new Date(selectedStudent.joiningDate).toLocaleDateString() : "N/A"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Drawer Navigation Tabs */}
                  <div className="border-b border-gray-150 bg-gray-50/50 px-6 flex gap-6 text-xs font-bold text-gray-500">
                    {[
                      { id: "overview", label: "Overview", icon: TrendingUp },
                      { id: "assignments", label: `Assignments (${submittedCount}/${totalBatchAssignments})`, icon: FileText },
                      { id: "projects", label: `Projects (${combinedProjects.length})`, icon: Award },
                      { id: "attendance", label: "Attendance Log", icon: UserCheck }
                    ].map((tab) => {
                      const Icon = tab.icon;
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`py-3.5 border-b-2 flex items-center gap-1.5 transition ${
                            isActive 
                              ? "border-indigo-600 text-indigo-600 font-extrabold" 
                              : "border-transparent hover:text-gray-800"
                          }`}
                        >
                          <Icon size={14} />
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Drawer Body Content */}
                  <div className="flex-1 p-6 overflow-y-auto">
                    {isDetailsLoading ? (
                      <div className="flex flex-col items-center justify-center py-24 space-y-4">
                        <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-[11px] font-bold text-gray-400">Fetching academic telemetry...</p>
                      </div>
                    ) : (
                      <>
                        {/* 1. OVERVIEW TAB */}
                        {activeTab === "overview" && (
                          <div className="space-y-6">
                            {/* Grading and Progress Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/40 to-indigo-100/10 p-4">
                                <span className="text-[9px] font-black uppercase text-indigo-600 tracking-wider">Cohort Progress</span>
                                <div className="flex items-baseline gap-2 mt-1">
                                  <span className="text-2xl font-black text-indigo-950">{activeEnrollment?.progress || 0}%</span>
                                  <span className="text-xs text-gray-400 font-semibold">Completed</span>
                                </div>
                                <div className="w-full bg-indigo-100 rounded-full h-2 mt-3.5 overflow-hidden">
                                  <div
                                    className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                                    style={{ width: `${activeEnrollment?.progress || 0}%` }}
                                  />
                                </div>
                              </div>

                              <div className="rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50/40 to-purple-100/10 p-4">
                                <span className="text-[9px] font-black uppercase text-purple-600 tracking-wider">Evaluation Grade</span>
                                <div className="flex items-baseline gap-2 mt-1">
                                  <span className="text-2xl font-black text-purple-950">{activeEnrollment?.grade || "Ungraded"}</span>
                                  {activeEnrollment?.remarks && (
                                    <span className="text-[10px] text-gray-400 font-medium italic truncate max-w-[150px]">
                                      "{activeEnrollment.remarks}"
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-gray-450 mt-4 font-semibold">
                                  Grade allocated by trainer in current batch enrollment scope.
                                </p>
                              </div>
                            </div>

                            {/* Attendance Analytics Matrix */}
                            <div className="border border-gray-150 rounded-2xl p-4 space-y-4">
                              <h4 className="text-xs font-black text-gray-900 uppercase tracking-wide">Attendance Matrix</h4>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
                                  <span className="text-[9px] text-gray-400 font-extrabold uppercase">Attendance Rate</span>
                                  <span className="block text-lg font-black text-emerald-600 mt-1">{attendancePercentage}%</span>
                                </div>
                                <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
                                  <span className="text-[9px] text-gray-400 font-extrabold uppercase">Sessions Marked</span>
                                  <span className="block text-lg font-black text-gray-800 mt-1">{totalClasses}</span>
                                </div>
                                <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
                                  <span className="text-[9px] text-gray-400 font-extrabold uppercase">Present Days</span>
                                  <span className="block text-lg font-black text-indigo-600 mt-1">{presentClasses}</span>
                                </div>
                                <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
                                  <span className="text-[9px] text-gray-400 font-extrabold uppercase">Absent Days</span>
                                  <span className="block text-lg font-black text-rose-500 mt-1">{absentClasses}</span>
                                </div>
                              </div>
                            </div>

                            {/* Info fields list */}
                            <div className="border border-gray-150 rounded-2xl divide-y divide-gray-100 text-xs">
                              <div className="flex justify-between py-3 px-4">
                                <span className="text-gray-450 font-bold">Selected Course</span>
                                <span className="text-gray-800 font-black">{selectedStudent?.course || "N/A"}</span>
                              </div>
                              <div className="flex justify-between py-3 px-4">
                                <span className="text-gray-450 font-bold">Enrolled Batch Code</span>
                                <span className="text-gray-800 font-black">{selectedStudent?.batchName || "N/A"}</span>
                              </div>
                              <div className="flex justify-between py-3 px-4">
                                <span className="text-gray-450 font-bold">Scope Status</span>
                                <span className="text-gray-800 font-black flex items-center gap-1.5">
                                  <span className={`w-2 h-2 rounded-full ${selectedStudent?.status === "Active" ? "bg-emerald-500" : "bg-amber-500"}`} />
                                  {selectedStudent?.status}
                                </span>
                              </div>
                              <div className="flex justify-between py-3 px-4">
                                <span className="text-gray-450 font-bold">City / Location</span>
                                <span className="text-gray-800 font-black">{studentDetails?.city ? `${studentDetails.city}, ${studentDetails.state || ""}` : "No Address Data"}</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 2. ASSIGNMENTS TAB */}
                        {activeTab === "assignments" && (
                          <div className="space-y-4">
                            {/* Summary Bar */}
                            <div className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-150 rounded-2xl text-xs">
                              <span className="text-gray-500 font-bold">Assignment submission rate:</span>
                              <span className="font-extrabold text-indigo-750">
                                {submittedCount} Submitted / {totalBatchAssignments} Total ({totalBatchAssignments > 0 ? Math.round((submittedCount / totalBatchAssignments) * 100) : 0}%)
                              </span>
                            </div>

                            {/* Assignments List */}
                            {mcqAssignments.length > 0 ? (
                              <div className="space-y-3">
                                {mcqAssignments.map((assignment) => {
                                  const submission = submissionsMap[assignment.id];
                                  const isSubmitted = !!submission;
                                  const status = submission?.status || "Pending";

                                  return (
                                    <div key={assignment.id} className="border border-gray-150 rounded-2xl p-4 hover:border-indigo-150 transition">
                                      <div className="flex justify-between items-start gap-4">
                                        <div>
                                          <h4 className="text-xs font-extrabold text-gray-900">{assignment.title}</h4>
                                          <span className="text-[10px] text-gray-400 font-semibold block mt-1 flex items-center gap-1">
                                            <Clock size={11} /> Due: {new Date(assignment.dueDate).toLocaleDateString()}
                                          </span>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${
                                          status === "Graded" 
                                            ? "bg-blue-50 border-blue-100 text-blue-600"
                                            : status === "Submitted"
                                            ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                                            : "bg-amber-50 border-amber-100 text-amber-600"
                                        }`}>
                                          {status}
                                        </span>
                                      </div>

                                      {isSubmitted && (
                                        <div className="mt-3.5 pt-3.5 border-t border-gray-100 space-y-2 text-xs">
                                          <div className="flex justify-between">
                                            <span className="text-gray-450 font-bold">Marks Scored:</span>
                                            <span className="font-black text-gray-800">
                                              {submission.marks !== null ? `${submission.marks} / ${assignment.maxMarks || 100}` : `Pending Grade (Max: ${assignment.maxMarks || 100})`}
                                            </span>
                                          </div>
                                          {submission.submissionUrl && (
                                            <div className="flex justify-between items-center">
                                              <span className="text-gray-450 font-bold">Deliverable:</span>
                                              {submission.submissionUrl.startsWith("http") || submission.submissionUrl.startsWith("/") ? (
                                                <a
                                                  href={submission.submissionUrl}
                                                  target="_blank"
                                                  rel="noreferrer"
                                                  className="text-indigo-650 hover:underline flex items-center gap-1 font-semibold"
                                                >
                                                  Open Work <ExternalLink size={12} />
                                                </a>
                                              ) : (
                                                <span className="text-gray-800 font-semibold">{submission.submissionUrl}</span>
                                              )}
                                            </div>
                                          )}
                                          {submission.feedback && (
                                            <div className="bg-gray-50 border border-gray-100 p-2.5 rounded-xl mt-2">
                                              <span className="text-[10px] font-black uppercase text-indigo-500 block mb-0.5">Trainer Feedback:</span>
                                              <p className="text-[11px] text-gray-600 font-medium italic">"{submission.feedback}"</p>
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="text-center py-12 text-xs text-gray-400 font-semibold border border-dashed border-gray-200 rounded-2xl">
                                No assignments found for this batch.
                              </div>
                            )}
                          </div>
                        )}

                        {/* 3. PROJECTS TAB */}
                        {activeTab === "projects" && (
                          <div className="space-y-4">
                            {combinedProjects && combinedProjects.length > 0 ? (
                              <div className="space-y-4">
                                {combinedProjects.map((project) => (
                                  <div key={project.id} className="border border-gray-150 rounded-2xl p-4 bg-white shadow-sm space-y-3">
                                    <div className="flex justify-between items-start gap-4">
                                      <div>
                                        <h4 className="text-xs font-extrabold text-gray-900">{project.title}</h4>
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gray-100 text-[9px] font-bold text-gray-500 border border-gray-150 mt-1.5">
                                          {project.technology || "Unknown Tech Stack"}
                                        </span>
                                      </div>
                                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${
                                        project.status === "EVALUATED" || project.status === "Approved"
                                          ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                                          : "bg-amber-50 border-amber-100 text-amber-600"
                                      }`}>
                                        {project.status || "Pending Evaluation"}
                                      </span>
                                    </div>

                                    {project.description && (
                                      <p className="text-[11px] text-gray-500 leading-relaxed font-semibold">
                                        {project.description}
                                      </p>
                                    )}

                                    {/* Links */}
                                    <div className="flex gap-4 pt-1 text-xs">
                                      {project.githubUrl && (
                                        <a
                                          href={project.githubUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="text-indigo-650 hover:underline flex items-center gap-1 font-extrabold"
                                        >
                                          GitHub Repo <ExternalLink size={12} />
                                        </a>
                                      )}
                                      {project.liveUrl && (
                                        <a
                                          href={project.liveUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="text-purple-650 hover:underline flex items-center gap-1 font-extrabold"
                                        >
                                          Live Application <ExternalLink size={12} />
                                        </a>
                                      )}
                                    </div>

                                    {/* Marks & Feedback */}
                                    <div className="pt-3 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                      <div>
                                        <span className="text-gray-450 font-bold block">Marks Scored:</span>
                                        <span className="font-black text-gray-800">
                                          {project.marks !== null ? `${project.marks} Marks` : "Not Evaluated yet"}
                                        </span>
                                      </div>
                                      {project.feedback && (
                                        <div>
                                          <span className="text-gray-450 font-bold block">Feedback:</span>
                                          <span className="text-gray-650 font-medium italic">"{project.feedback}"</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-12 text-xs text-gray-400 font-semibold border border-dashed border-gray-200 rounded-2xl">
                                No submitted projects found for this student.
                              </div>
                            )}
                          </div>
                        )}

                        {/* 4. ATTENDANCE LOG TAB */}
                        {activeTab === "attendance" && (
                          <div className="space-y-4">
                            {attendances.length > 0 ? (
                              <div className="border border-gray-150 rounded-2xl overflow-hidden divide-y divide-gray-100">
                                {attendances.map((att) => (
                                  <div key={att.id} className="flex justify-between items-center p-3.5 text-xs hover:bg-gray-50 transition">
                                    <div className="flex items-center gap-3">
                                      <Calendar size={14} className="text-gray-400" />
                                      <div>
                                        <span className="font-extrabold text-gray-900">
                                          {new Date(att.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                                        </span>
                                        {att.remarks && (
                                          <span className="text-[10px] text-gray-400 block font-medium mt-0.5">{att.remarks}</span>
                                        )}
                                      </div>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${
                                      att.status === "PRESENT" 
                                        ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                                        : att.status === "LATE"
                                        ? "bg-amber-50 border-amber-100 text-amber-600"
                                        : "bg-rose-50 border-rose-100 text-rose-600"
                                    }`}>
                                      {att.status}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-12 text-xs text-gray-400 font-semibold border border-dashed border-gray-200 rounded-2xl">
                                No attendance markers found.
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Lightbox Modal */}
      {isLightboxOpen && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm transition-opacity duration-300 cursor-zoom-out"
          onClick={() => setIsLightboxOpen(false)}
        >
          <button 
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition border border-white/10"
            onClick={() => setIsLightboxOpen(false)}
          >
            <X size={20} />
          </button>
          <img 
            src={lightboxImage} 
            alt="Enlarged profile picture" 
            className="max-w-[90%] max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-white/10" 
            onClick={(e) => e.stopPropagation()} 
          />
        </div>
      )}
    </div>
  );
}

