"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Sparkles,
  BookOpen,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  Star,
  Plus,
  Search,
  Check,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  Award,
  Bell,
  MessageSquare,
  Volume2,
  X,
  Link as LinkIcon,
  Video,
  Bookmark,
  Share2,
  Send,
  UserCheck,
  MapPin
} from "lucide-react";

// Mock Github icon svg component
const GithubIcon = ({ className = "w-4 h-4" }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

import useAuthStore from "@/store/authStore";
import useBatchStore from "@/store/batchStore";
import useProjectStore from "@/store/projectStore";
import batchService from "@/services/batch.service";
import assignmentsService from "@/services/assignments.service";
import { useRouter } from "next/navigation";

export default function TrainerDashboard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const { user } = useAuthStore();
  const { batches: storeBatches, fetchBatches, fetchBatchesByTrainer } = useBatchStore();
  const { projects: storeProjects, fetchProjects, evaluateProject } = useProjectStore();
  
  // Tab states
  const [performanceTab, setPerformanceTab] = useState("top"); // "top" | "attention" | "attendance"
  const [activeMessageTab, setActiveMessageTab] = useState("student"); // "student" | "hr" | "admin"

  // Modal states
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showEvaluateModal, setShowEvaluateModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [showCreateAssignmentModal, setShowCreateAssignmentModal] = useState(false);
  const [showUploadMaterialModal, setShowUploadMaterialModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  // Form states
  const [evaluationGrade, setEvaluationGrade] = useState("A");
  const [evaluationScore, setEvaluationScore] = useState("85");
  const [evaluationFeedback, setEvaluationFeedback] = useState("");
  const [attendanceBatch, setAttendanceBatch] = useState("");
  const [attendanceStudents, setAttendanceStudents] = useState([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [attendanceStatusList, setAttendanceStatusList] = useState({});
  const [newAssignment, setNewAssignment] = useState({ title: "", batch: "", deadline: "" });
  const [newMaterial, setNewMaterial] = useState({ title: "", type: "PDF", link: "" });

  // Mock Data definitions
  const [batches, setBatches] = useState([]);
  const [loadingAssignments, setLoadingAssignments] = useState(false);

  const loadAssignmentsAndSubmissions = async () => {
    if (!storeBatches || storeBatches.length === 0) return;
    try {
      setLoadingAssignments(true);
      const allAssignments = await assignmentsService.getAll();
      
      const trainerBatchIds = new Set(storeBatches.map(b => b.id));
      const trainerAssignments = (allAssignments || []).filter(a => trainerBatchIds.has(a.batchId));
      
      const allSubmissions = [];
      for (const ass of trainerAssignments) {
        try {
          const subs = await assignmentsService.getSubmissions(ass.id);
          const pending = (subs || []).filter(s => s.status !== "Graded");
          pending.forEach(s => {
            allSubmissions.push({
              id: s.id,
              studentName: s.student?.fullName || s.student?.user?.name || "Unknown Student",
              assignment: ass.title,
              submittedOn: s.updatedAt ? new Date(s.updatedAt).toLocaleDateString() : "Pending",
              batch: storeBatches.find(b => b.id === ass.batchId)?.name || ass.batchId
            });
          });
        } catch (err) {
          console.error(err);
        }
      }
      setPendingAssignments(allSubmissions);
    } catch (err) {
      console.warn("Failed to load assignments", err);
    } finally {
      setLoadingAssignments(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    // Fetch live data
    const loadTrainerData = async () => {
      try {
        const trainerId = user?.trainerProfileId || user?.id;
        if (trainerId) {
          await fetchBatchesByTrainer(trainerId);
        } else {
          await fetchBatches(1);
        }
        await fetchProjects(1);
      } catch (err) {
        console.warn("Backend fetch failed, using premium mock fallback:", err);
      }
    };
    loadTrainerData();
  }, [user]);

  // Sync store data to view if available
  useEffect(() => {
    const colors = [
      "from-rose-100/50 to-rose-200/40 border-rose-200 text-rose-700",
      "from-emerald-100/50 to-emerald-200/40 border-emerald-200 text-emerald-700",
      "from-purple-100/50 to-purple-200/40 border-purple-200 text-purple-700",
      "from-amber-100/50 to-amber-200/40 border-amber-200 text-amber-700"
    ];

    if (storeBatches && storeBatches.length > 0) {
      const mappedBatches = storeBatches.map((b, idx) => ({
        id: b.id || b.batchCode || `BATCH_${idx}`,
        name: b.name || `Batch ${b.batchCode || idx}`,
        course: b.course?.name || "Offline Classroom Training",
        students: b._count?.enrollments || b.studentCount || b.students?.length || 0,
        attendance: b.averageAttendance || 85,
        progress: b.syllabusProgress || 50,
        pendingAssignments: b.pendingAssignmentsCount || 0,
        color: colors[idx % colors.length]
      }));
      setBatches(mappedBatches);
      if (mappedBatches.length > 0) {
        setAttendanceBatch(mappedBatches[0].id);
        setNewAssignment(prev => ({ ...prev, batch: mappedBatches[0].id }));
      }

      // Map today's teaching schedule classes dynamically from active batches
      const todayDay = new Date().toLocaleDateString("en-US", { weekday: "long" });
      const runsOnDay = (batchOrClass, dayName) => {
        const days = (batchOrClass.daysOfWeek || "").split(",").map((d) => d.trim()).filter(Boolean);
        return days.some(
          (d) =>
            d.toLowerCase() === dayName.toLowerCase() ||
            d.toLowerCase().substring(0, 3) === dayName.toLowerCase().substring(0, 3)
        );
      };

      const mappedClasses = storeBatches
        .filter(b => runsOnDay(b, todayDay))
        .map((b, idx) => ({
          id: b.id || `CLASS_${idx}`,
          courseName: b.course?.name || "Offline Classroom Lecture",
          batch: b.name || `Batch ${b.batchCode || idx}`,
          batchId: b.id,
          room: b.roomNumber ? `Lab Room ${b.roomNumber}` : `Lab Room ${idx + 3} - Floor ${idx % 2 === 0 ? '2' : '3'}`,
          time: b.timing || "10:00 AM - 12:30 PM",
          status: "Upcoming"
        }));
      setClassesToday(mappedClasses);

      loadAssignmentsAndSubmissions();
    } else {
      // Premium offline fallback when database batches are empty/not seeded yet for current trainer
      const defaultBatches = [
        {
          id: "MERN_FS_06",
          name: "MERN Alpha 6",
          course: "Full Stack MERN Developer",
          students: 34,
          attendance: 88,
          progress: 72,
          pendingAssignments: 6,
          color: colors[0],
          daysOfWeek: "Mon,Wed,Fri"
        },
        {
          id: "DS_ML_03",
          name: "Data Science Masters 3",
          course: "Data Science & Machine Learning",
          students: 42,
          attendance: 92,
          progress: 45,
          pendingAssignments: 8,
          color: colors[1],
          daysOfWeek: "Tue,Thu"
        },
        {
          id: "UI_UX_09",
          name: "UI/UX Design Studio 9",
          course: "UI/UX Masterclass",
          students: 28,
          attendance: 84,
          progress: 90,
          pendingAssignments: 4,
          color: colors[2],
          daysOfWeek: "Mon,Wed,Fri"
        },
        {
          id: "CYBER_02",
          name: "Cybersecurity Pro 2",
          course: "Cybersecurity Essentials",
          students: 24,
          attendance: 78,
          progress: 60,
          pendingAssignments: 3,
          color: colors[3],
          daysOfWeek: "Mon,Fri"
        }
      ];
      setBatches(defaultBatches);
      setAttendanceBatch(defaultBatches[0].id);
      setNewAssignment(prev => ({ ...prev, batch: defaultBatches[0].id }));

      const defaultClasses = [
        {
          id: 1,
          courseName: "React State Management (Redux Toolkit)",
          batch: "MERN Alpha 6",
          batchId: "MERN_FS_06",
          room: "Lab Room 3 - Second Floor",
          time: "10:00 AM - 12:30 PM",
          status: "Upcoming",
          daysOfWeek: "Mon,Wed,Fri"
        },
        {
          id: 2,
          courseName: "Machine Learning Regression Models",
          batch: "Data Science Masters 3",
          batchId: "DS_ML_03",
          room: "Lab Room 5 - Third Floor",
          time: "02:00 PM - 04:30 PM",
          status: "Upcoming",
          daysOfWeek: "Tue,Thu"
        },
        {
          id: 3,
          courseName: "Figma Prototyping & Micro-interactions",
          batch: "UI/UX Design Studio 9",
          batchId: "UI_UX_09",
          room: "Design Studio Room A",
          time: "05:00 PM - 06:30 PM",
          status: "Upcoming",
          daysOfWeek: "Mon,Wed,Fri"
        }
      ];

      const todayDay = new Date().toLocaleDateString("en-US", { weekday: "long" });
      const runsOnDay = (cls, dayName) => {
        const days = (cls.daysOfWeek || "").split(",").map((d) => d.trim()).filter(Boolean);
        return days.some(
          (d) =>
            d.toLowerCase() === dayName.toLowerCase() ||
            d.toLowerCase().substring(0, 3) === dayName.toLowerCase().substring(0, 3)
        );
      };

      setClassesToday(defaultClasses.filter(c => runsOnDay(c, todayDay)));
    }
  }, [storeBatches]);

  // Sync store projects if available
  useEffect(() => {
    if (storeProjects && storeProjects.length > 0) {
      const pending = storeProjects.filter(p => p.status === "Submitted" || !p.marks);
      const mapped = pending.map(p => ({
        id: p.id,
        student: p.student?.fullName || p.student?.user?.name || "Unknown Student",
        projectName: p.title || p.projectName || "Untitled Project",
        github: p.githubUrl || p.github || "#",
        deadline: p.dueDate ? new Date(p.dueDate).toLocaleDateString() : "N/A",
        batch: p.batch?.name || p.batch?.batchCode || p.batchId || "General"
      }));
      setPendingProjects(mapped);
    }
  }, [storeProjects]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const [classesToday, setClassesToday] = useState([
    {
      id: 1,
      courseName: "React State Management (Redux Toolkit)",
      batch: "MERN Alpha 6",
      batchId: "MERN_FS_06",
      room: "Lab Room 3 - Second Floor",
      time: "10:00 AM - 12:30 PM",
      status: "Upcoming"
    },
    {
      id: 2,
      courseName: "Machine Learning Regression Models",
      batch: "Data Science Masters 3",
      batchId: "DS_ML_03",
      room: "Lab Room 5 - Third Floor",
      time: "02:00 PM - 04:30 PM",
      status: "Upcoming"
    },
    {
      id: 3,
      courseName: "Figma Prototyping & Micro-interactions",
      batch: "UI/UX Design Studio 9",
      batchId: "UI_UX_09",
      room: "Design Studio Room A",
      time: "05:00 PM - 06:30 PM",
      status: "Upcoming"
    }
  ]);

  const [pendingAssignments, setPendingAssignments] = useState([
    {
      id: 101,
      studentName: "Aditya Roy",
      assignment: "Express API & Middleware Integration",
      submittedOn: "Today, 11:20 AM",
      batch: "MERN Alpha 6"
    },
    {
      id: 102,
      studentName: "Meera Sen",
      assignment: "Pandas Data Cleaning Exercise",
      submittedOn: "Yesterday, 04:15 PM",
      batch: "Data Science Masters 3"
    },
    {
      id: 103,
      studentName: "Varun Malhotra",
      assignment: "Portfolio Landing Page Wireframes",
      submittedOn: "Yesterday, 02:30 PM",
      batch: "UI/UX Design Studio 9"
    },
    {
      id: 104,
      studentName: "Shreya Gupta",
      assignment: "MongoDB Schema Design & Validation",
      submittedOn: "Jun 15, 2026",
      batch: "MERN Alpha 6"
    }
  ]);

  const [pendingProjects, setPendingProjects] = useState([
    {
      id: 201,
      student: "Rohan Das",
      projectName: "SaaS CRM Dashboard with React",
      github: "https://github.com/rohandas/saas-crm",
      deadline: "Jun 20, 2026",
      batch: "MERN Alpha 6"
    },
    {
      id: 202,
      student: "Sneha Patel",
      projectName: "Predictive Housing Analytics Model",
      github: "https://github.com/sneha/housing-ml",
      deadline: "Jun 22, 2026",
      batch: "Data Science Masters 3"
    },
    {
      id: 203,
      student: "Kabir Mehta",
      projectName: "E-Commerce App Redesign Blueprint",
      github: "https://github.com/kabir/e-commerce-ux",
      deadline: "Jun 25, 2026",
      batch: "UI/UX Design Studio 9"
    }
  ]);

  // Performance categories
  const topPerformers = [
    { name: "Sneha Patel", score: "96%", badge: "Excellent", batch: "Data Science Masters 3" },
    { name: "Priya Nair", score: "94%", badge: "Consistent", batch: "MERN Alpha 6" },
    { name: "Ananya Iyer", score: "92%", badge: "Top Scorer", batch: "UI/UX Design Studio 9" }
  ];

  const needsAttentionList = [
    { name: "Kabir Mehta", status: "Struggling in Labs", progress: "38%", batch: "UI/UX Design Studio 9" },
    { name: "Aarav Sharma", status: "Missed 2 Assignments", progress: "42%", batch: "MERN Alpha 6" },
    { name: "Devendra Verma", status: "No Code Submissions", progress: "25%", batch: "MERN Alpha 6" }
  ];

  const attendanceWarnings = [
    { name: "Varun Malhotra", attendance: "68%", limit: "Required 75%", batch: "UI/UX Design Studio 9" },
    { name: "Devendra Verma", attendance: "71%", limit: "Required 75%", batch: "MERN Alpha 6" },
    { name: "Aarav Sharma", attendance: "73%", limit: "Required 75%", batch: "MERN Alpha 6" }
  ];

  const [recentActivities, setRecentActivities] = useState([
    { id: 1, text: "Aditya Roy submitted Express API assignment", type: "assignment", time: "10 mins ago" },
    { id: 2, text: "Sneha Patel uploaded housing-ml project to Github", type: "project", time: "1 hour ago" },
    { id: 3, text: "Attendance marked for MERN Alpha 6 session", type: "attendance", time: "3 hours ago" },
    { id: 4, text: "Uploaded PDF: Redux Toolkit Cheatsheet", type: "material", time: "5 hours ago" },
    { id: 5, text: "Kabir Mehta completed Quiz 4 (UX Principles)", type: "quiz", time: "Yesterday" }
  ]);

  const announcements = [
    { id: 1, title: "📅 Summer Internship Holiday Notice", desc: "Campus closed on June 22nd due to local event. Classes resume online.", tag: "Important", color: "bg-rose-50 text-rose-600 border-rose-100" },
    { id: 2, title: "🚀 MERN Alpha Batch Project Submission", desc: "First phase review deadline scheduled for June 20th. Ensure GitHub repos are public.", tag: "Batch Update", color: "bg-purple-50 text-purple-600 border-purple-100" },
    { id: 3, title: "📝 Quiz 3 Marks Published", desc: "Data Science Quiz 3 results are updated on portal gradesheet.", tag: "Marks", color: "bg-emerald-50 text-emerald-600 border-emerald-100" }
  ];

  const messages = {
    student: [
      { name: "Aarav Sharma", query: "Can you review my React Router v6 submission? I pushed updates last night.", time: "15m ago" },
      { name: "Kabir Mehta", query: "Regarding Figma component variants; I'm getting an prototype link error. Help?", time: "2h ago" }
    ],
    hr: [
      { name: "HR Placement Cell", query: "Candidate list needed for Web Dev mock interviews starting next week.", time: "4h ago" },
      { name: "Internship Manager", query: "Status of Sneha Patel's internship project clearance for company portal?", time: "Yesterday" }
    ],
    admin: [
      { name: "System Admin", query: "Server maintenance on Friday 11:00 PM to Saturday 02:00 AM.", time: "1d ago" },
      { name: "Principal Coordinator", query: "Please submit syllabus progress sheets for current batch cycles.", time: "3d ago" }
    ]
  };

  const upcomingDeadlines = [
    { name: "Assignment Review - MERN Redux", date: "June 18, 11:59 PM", urgency: "Urgent", color: "border-l-4 border-l-rose-400" },
    { name: "Project Evaluation phase 1", date: "June 20, 06:00 PM", urgency: "2 days left", color: "border-l-4 border-l-purple-400" },
    { name: "Quiz 4 Schedule - DS & ML", date: "June 24, 10:00 AM", urgency: "Weekly", color: "border-l-4 border-l-amber-400" },
    { name: "Batch MERN Alpha Completion", date: "July 12, 2026", urgency: "Next Month", color: "border-l-4 border-l-emerald-400" }
  ];

  // Action handlers
  const handleOpenReview = (item) => {
    setSelectedItem(item);
    setEvaluationScore("90");
    setEvaluationGrade("A+");
    setEvaluationFeedback("");
    setShowReviewModal(true);
  };

  const handleOpenEvaluate = (item) => {
    setSelectedItem(item);
    setEvaluationScore("85");
    setEvaluationGrade("A");
    setEvaluationFeedback("");
    setShowEvaluateModal(true);
  };

  const loadAttendanceStudents = async (batchId) => {
    if (!batchId) return;
    setIsLoadingStudents(true);
    try {
      const details = await batchService.getBatchById(batchId);
      const enrollments = details?.enrollments || details?.data?.enrollments || [];
      const mapped = enrollments.map(e => ({
        id: e.student?.id || e.id,
        name: e.student?.fullName || e.student?.user?.name || "Unknown Student",
        present: true
      }));
      setAttendanceStudents(mapped);
      
      // Initialize attendance status list
      const initialStatus = {};
      mapped.forEach(s => {
        initialStatus[s.id] = true;
      });
      setAttendanceStatusList(initialStatus);
    } catch (err) {
      console.error("Failed to load students for attendance", err);
    } finally {
      setIsLoadingStudents(false);
    }
  };

  const handleOpenAttendance = () => {
    setShowAttendanceModal(true);
    const activeBatchId = attendanceBatch || (batches && batches.length > 0 ? batches[0].id : "");
    if (activeBatchId) {
      setAttendanceBatch(activeBatchId);
      loadAttendanceStudents(activeBatchId);
    }
  };

  const submitAttendance = () => {
    triggerToast(`Attendance marked successfully for batch ${attendanceBatch}! 📝`);
    setShowAttendanceModal(false);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      if (selectedItem.id && String(selectedItem.id).startsWith("BATCH_") === false) {
        await assignmentsService.gradeSubmission(selectedItem.id, evaluationScore, "Graded", evaluationFeedback);
      }
      setPendingAssignments(prev => prev.filter(p => p.id !== selectedItem.id));
      
      const activityText = `Reviewed & graded ${selectedItem.studentName}'s assignment (${evaluationScore}/100, Grade ${evaluationGrade})`;
      setRecentActivities([
        { id: Date.now(), text: activityText, type: "assignment", time: "Just Now" },
        ...recentActivities
      ]);

      triggerToast(`Successfully graded ${selectedItem.studentName}'s submission!`);
      setShowReviewModal(false);
    } catch (err) {
      console.error(err);
      triggerToast("Failed to submit assignment review.");
    }
  };

  const submitEvaluate = async (e) => {
    e.preventDefault();
    try {
      if (selectedItem.id && String(selectedItem.id).startsWith("BATCH_") === false) {
        await evaluateProject(selectedItem.id, Number(evaluationScore), evaluationFeedback, user?.fullName || user?.name || "Trainer");
      }
      setPendingProjects(prev => prev.filter(p => p.id !== selectedItem.id));
      
      const activityText = `Evaluated project "${selectedItem.projectName}" by ${selectedItem.student} (${evaluationScore}/100)`;
      setRecentActivities([
        { id: Date.now(), text: activityText, type: "project", time: "Just Now" },
        ...recentActivities
      ]);

      triggerToast(`Successfully evaluated project: "${selectedItem.projectName}"!`);
      setShowEvaluateModal(false);
    } catch (err) {
      console.error(err);
      triggerToast("Failed to publish project evaluation.");
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!newAssignment.title) return;
    
    try {
      await assignmentsService.create({
        title: newAssignment.title,
        batchId: newAssignment.batch,
        dueDate: newAssignment.deadline || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Trainer Dashboard Created Assignment"
      });
      
      triggerToast(`New assignment "${newAssignment.title}" published for batch ${newAssignment.batch}!`);
      setShowCreateAssignmentModal(false);
      setNewAssignment({ title: "", batch: batches && batches.length > 0 ? batches[0].id : "", deadline: "" });
      
      loadAssignmentsAndSubmissions();
    } catch (err) {
      console.error(err);
      triggerToast("Failed to create new assignment.");
    }
  };

  const handleUploadMaterial = (e) => {
    e.preventDefault();
    if (!newMaterial.title || !newMaterial.link) return;
    
    setRecentActivities([
      { id: Date.now(), text: `Uploaded ${newMaterial.type}: ${newMaterial.title}`, type: "material", time: "Just Now" },
      ...recentActivities
    ]);

    triggerToast(`Study material "${newMaterial.title}" uploaded successfully!`);
    setShowUploadMaterialModal(false);
    setNewMaterial({ title: "", type: "PDF", link: "" });
  };

  if (!mounted) return null;

  // Search filter applied to batches and tables
  const filteredBatches = batches.filter(
    b => b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
         b.course.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-12 bg-gray-55/50 min-h-screen text-gray-800 antialiased relative">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-white/90 backdrop-blur-md border border-pink-100 shadow-xl px-5 py-3.5 rounded-2xl animate-bounce">
          <div className="p-1.5 bg-pink-50 rounded-full text-pink-600">
            <Sparkles size={18} className="animate-spin" />
          </div>
          <p className="text-xs font-bold text-gray-800">{toastMessage}</p>
        </div>
      )}

      {/* Review Assignment Modal */}
      {showReviewModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-150 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gradient-to-r from-pink-50 to-rose-50/60">
              <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                <FileText size={16} className="text-pink-500" />
                Review Assignment Submission
              </h3>
              <button onClick={() => setShowReviewModal(false)} className="p-1 text-gray-400 hover:text-gray-600 rounded-lg">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={submitReview} className="p-6 space-y-4">
              <div>
                <p className="text-xs font-bold text-gray-500">Student</p>
                <p className="text-sm font-extrabold text-gray-950 mt-0.5">{selectedItem.studentName}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500">Assignment Title</p>
                <p className="text-xs font-semibold text-gray-700 mt-0.5 leading-relaxed">{selectedItem.assignment}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Score (out of 100)</label>
                  <input 
                    type="number" 
                    min="0" 
                    max="100"
                    required
                    value={evaluationScore}
                    onChange={(e) => setEvaluationScore(e.target.value)}
                    className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Grade</label>
                  <select 
                    value={evaluationGrade}
                    onChange={(e) => setEvaluationGrade(e.target.value)}
                    className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition bg-white"
                  >
                    <option>A+</option>
                    <option>A</option>
                    <option>B+</option>
                    <option>B</option>
                    <option>C</option>
                    <option>F</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Feedback Comments</label>
                <textarea 
                  rows="3"
                  placeholder="Provide constructive feedback here..."
                  value={evaluationFeedback}
                  onChange={(e) => setEvaluationFeedback(e.target.value)}
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition"
                ></textarea>
              </div>
              <div className="border-t border-gray-50 pt-4 mt-6 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl text-xs font-bold text-gray-500 transition animate-pulse-once"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-lg transition"
                >
                  Publish Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Evaluate Project Modal */}
      {showEvaluateModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-150 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gradient-to-r from-purple-50 to-indigo-50/60">
              <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                <Star size={16} className="text-purple-500" />
                Evaluate Project Submission
              </h3>
              <button onClick={() => setShowEvaluateModal(false)} className="p-1 text-gray-400 hover:text-gray-600 rounded-lg">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={submitEvaluate} className="p-6 space-y-4">
              <div>
                <p className="text-xs font-bold text-gray-500">Student</p>
                <p className="text-sm font-extrabold text-gray-950 mt-0.5">{selectedItem.student}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500">Project Name</p>
                <p className="text-xs font-semibold text-gray-700 mt-0.5 leading-relaxed">{selectedItem.projectName}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500">Repository Link</p>
                <a href={selectedItem.github} target="_blank" rel="noreferrer" className="text-xs font-extrabold text-indigo-600 flex items-center gap-1.5 mt-1 hover:underline">
                  <GithubIcon className="w-3.5 h-3.5" />
                  GitHub Repository
                </a>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Score (out of 100)</label>
                  <input 
                    type="number" 
                    min="0" 
                    max="100"
                    required
                    value={evaluationScore}
                    onChange={(e) => setEvaluationScore(e.target.value)}
                    className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Grade</label>
                  <select 
                    value={evaluationGrade}
                    onChange={(e) => setEvaluationGrade(e.target.value)}
                    className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition bg-white"
                  >
                    <option>A+</option>
                    <option>A</option>
                    <option>B+</option>
                    <option>B</option>
                    <option>C</option>
                    <option>F</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Feedback Comments</label>
                <textarea 
                  rows="3"
                  placeholder="Provide constructive feedback here..."
                  value={evaluationFeedback}
                  onChange={(e) => setEvaluationFeedback(e.target.value)}
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition"
                ></textarea>
              </div>
              <div className="border-t border-gray-50 pt-4 mt-6 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowEvaluateModal(false)}
                  className="px-4 py-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl text-xs font-bold text-gray-500 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-lg transition"
                >
                  Publish Evaluation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mark Attendance Modal */}
      {showAttendanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-150 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gradient-to-r from-emerald-50 to-teal-50/60">
              <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                <UserCheck size={16} className="text-emerald-600" />
                Mark Today's Attendance
              </h3>
              <button onClick={() => setShowAttendanceModal(false)} className="p-1 text-gray-400 hover:text-gray-600 rounded-lg">
                <X size={18} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Select Active Batch</label>
                <select 
                  value={attendanceBatch}
                  onChange={(e) => {
                    setAttendanceBatch(e.target.value);
                    loadAttendanceStudents(e.target.value);
                  }}
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition bg-white"
                >
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name || `Batch - ${b.id}`}</option>
                  ))}
                </select>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-3">Students Attendance Roster</p>
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {isLoadingStudents ? (
                    <div className="text-center py-6 text-xs text-gray-500 font-semibold">
                      Loading roster from backend...
                    </div>
                  ) : attendanceStudents.length === 0 ? (
                    <div className="text-center py-6 text-xs text-gray-500 font-semibold">
                      No enrolled students found in this batch.
                    </div>
                  ) : (
                    attendanceStudents.map((st) => (
                      <div key={st.id} className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                        <span className="text-xs font-bold text-gray-800">{st.name}</span>
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => setAttendanceStatusList({...attendanceStatusList, [st.id]: true})}
                            className={`px-2.5 py-1 text-[9px] font-black uppercase rounded-lg border transition ${
                              attendanceStatusList[st.id] === true
                                ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                                : "bg-white text-gray-400 border-gray-200 hover:bg-gray-50"
                            }`}
                          >
                            Present
                          </button>
                          <button 
                            onClick={() => setAttendanceStatusList({...attendanceStatusList, [st.id]: false})}
                            className={`px-2.5 py-1 text-[9px] font-black uppercase rounded-lg border transition ${
                              attendanceStatusList[st.id] === false
                                ? "bg-rose-50 border-rose-200 text-rose-600"
                                : "bg-white text-gray-400 border-gray-200 hover:bg-gray-50"
                            }`}
                          >
                            Absent
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="border-t border-gray-50 pt-4 mt-6 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowAttendanceModal(false)}
                  className="px-4 py-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl text-xs font-bold text-gray-500 transition"
                >
                  Cancel
                </button>
                <button 
                  onClick={submitAttendance}
                  className="px-5 py-2.5 bg-emerald-500 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-lg transition"
                >
                  Save Attendance
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Assignment Modal */}
      {showCreateAssignmentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-150 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gradient-to-r from-pink-50 to-indigo-50/60">
              <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                <FileText size={16} className="text-pink-500 animate-pulse" />
                Create New Assignment
              </h3>
              <button onClick={() => setShowCreateAssignmentModal(false)} className="p-1 text-gray-400 hover:text-gray-600 rounded-lg">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleCreateAssignment} className="p-6 space-y-4">
              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Assignment Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Next.js Routing & Layouts"
                  value={newAssignment.title}
                  onChange={(e) => setNewAssignment({...newAssignment, title: e.target.value})}
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Select Target Batch</label>
                <select 
                  value={newAssignment.batch}
                  onChange={(e) => setNewAssignment({...newAssignment, batch: e.target.value})}
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition bg-white"
                >
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name || `Batch - ${b.id}`}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Submission Deadline</label>
                <input 
                  type="datetime-local"
                  required
                  value={newAssignment.deadline}
                  onChange={(e) => setNewAssignment({...newAssignment, deadline: e.target.value})}
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition"
                />
              </div>

              <div className="border-t border-gray-50 pt-4 mt-6 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowCreateAssignmentModal(false)}
                  className="px-4 py-2.5 bg-gray-55 hover:bg-gray-100 rounded-xl text-xs font-bold text-gray-500 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-lg transition"
                >
                  Create & Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Study Material Modal */}
      {showUploadMaterialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-150 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gradient-to-r from-yellow-50 to-amber-50/60">
              <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                <Bookmark size={16} className="text-amber-500" />
                Upload Study Material
              </h3>
              <button onClick={() => setShowUploadMaterialModal(false)} className="p-1 text-gray-400 hover:text-gray-600 rounded-lg">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleUploadMaterial} className="p-6 space-y-4">
              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Material Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Redux Toolkit Advanced Patterns CheatSheet"
                  value={newMaterial.title}
                  onChange={(e) => setNewMaterial({...newMaterial, title: e.target.value})}
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Format Type</label>
                  <select 
                    value={newMaterial.type}
                    onChange={(e) => setNewMaterial({...newMaterial, type: e.target.value})}
                    className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition bg-white"
                  >
                    <option>PDF</option>
                    <option>Slides (PPTX)</option>
                    <option>Video Link</option>
                    <option>Code Snippet</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Resource URL</label>
                  <input 
                    type="url" 
                    required
                    placeholder="https://drive.google.com/..."
                    value={newMaterial.link}
                    onChange={(e) => setNewMaterial({...newMaterial, link: e.target.value})}
                    className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition"
                  />
                </div>
              </div>

              <div className="border-t border-gray-50 pt-4 mt-6 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowUploadMaterialModal(false)}
                  className="px-4 py-2.5 bg-gray-55 hover:bg-gray-100 rounded-xl text-xs font-bold text-gray-500 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-600 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-lg transition"
                >
                  Upload Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Welcome & Search Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-pink-100/60 via-yellow-100/40 to-indigo-100/50 p-6 md:p-8 border border-white/60 shadow-sm backdrop-blur-md">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 text-[10px] font-bold text-pink-600 border border-pink-100/40 shadow-sm uppercase tracking-wider mb-3.5">
              <Sparkles size={11} className="animate-pulse" />
              Trainer Portal Active
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
              Good Morning, {user?.fullName || user?.name || "Trainer"} 👋
            </h1>
            <p className="mt-2 text-xs md:text-sm font-semibold text-gray-600 leading-relaxed">
              Manage your classes, students, and assignments efficiently.
            </p>
          </div>
          
          {/* Quick Search */}
          <div className="w-full md:w-72 relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search batches, courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-xs font-semibold rounded-2xl bg-white/80 border border-white/80 focus:outline-none focus:ring-2 focus:ring-pink-500/20 shadow-sm focus:bg-white transition"
            />
          </div>
        </div>
        
        {/* Abstract decoration blobs */}
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-yellow-200/20 blur-3xl" />
        <div className="absolute right-1/4 bottom-0 -mb-12 w-48 h-48 rounded-full bg-pink-200/20 blur-2xl" />
      </div>

      {/* Top 5 Summary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {/* 1. Assigned Batches */}
        <div className="bg-white/80 backdrop-blur-md border border-pink-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md hover:scale-[1.01] transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-pink-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Assigned Batches</span>
            <div className="p-2 bg-pink-50 rounded-xl text-pink-600">
              <BookOpen size={14} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">{batches.length}</h3>
            <p className="text-[9px] text-gray-500 font-bold mt-2">Active academic tracks</p>
          </div>
        </div>

        {/* 2. Total Students */}
        <div className="bg-white/80 backdrop-blur-md border border-emerald-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md hover:scale-[1.01] transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Total Students</span>
            <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
              <Users size={14} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">
              {batches.reduce((acc, curr) => acc + (curr.students || 0), 0) || 128}
            </h3>
            <p className="text-[9px] text-gray-500 font-bold mt-2">Across all allocated modules</p>
          </div>
        </div>

        {/* 3. Classes Today */}
        <div className="bg-white/80 backdrop-blur-md border border-purple-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md hover:scale-[1.01] transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Classes Today</span>
            <div className="p-2 bg-purple-50 rounded-xl text-purple-600">
              <Calendar size={14} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">{classesToday.length} Sessions</h3>
            <p className="text-[9px] text-gray-500 font-bold mt-2">Lab & Online modules</p>
          </div>
        </div>

        {/* 4. Pending Assignment Reviews */}
        <div className="bg-white/80 backdrop-blur-md border border-amber-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md hover:scale-[1.01] transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Pending Assignments</span>
            <div className="p-2 bg-amber-50 rounded-xl text-amber-600">
              <FileText size={14} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">{pendingAssignments.length} submissions</h3>
            <p className="text-[9px] text-amber-500 font-bold mt-2 flex items-center gap-1">
              <Clock size={10} /> Action required
            </p>
          </div>
        </div>

        {/* 5. Pending Project Evaluations */}
        <div className="bg-white/80 backdrop-blur-md border border-rose-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md hover:scale-[1.01] transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-rose-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Project Reviews</span>
            <div className="p-2 bg-rose-50 rounded-xl text-rose-600">
              <Star size={14} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">{pendingProjects.length} Evaluations</h3>
            <p className="text-[9px] text-rose-500 font-bold mt-2 flex items-center gap-1">
              <AlertCircle size={10} /> GitHub milestones
            </p>
          </div>
        </div>
      </div>

      {/* Main Core Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side Section (2 Columns width) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Today's Classes & Timeline */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900">Today's Teaching Schedule</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">Review scheduled classrooms, physical lab spaces, and time slots.</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-pink-50 text-[10px] font-black text-pink-600 border border-pink-100 uppercase tracking-wide">
                Live Timeline
              </span>
            </div>

            <div className="space-y-4">
              {classesToday.map((cls, idx) => (
                <div key={cls.id} className="relative pl-6 sm:pl-8 pb-4 last:pb-0 border-l-2 border-dashed border-gray-150">
                  {/* Timeline Dot */}
                  <span className="absolute left-0 top-1.5 -translate-x-[50%] w-4 h-4 rounded-full bg-white border-2 border-indigo-400 flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  </span>
                  
                  <div className="p-4 rounded-2xl bg-gray-50/70 hover:bg-gray-50 border border-gray-100 hover:shadow-sm transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-white border border-gray-200 text-[9px] font-black text-gray-500">{cls.batch}</span>
                        <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                          <Clock size={11} />
                          {cls.time}
                        </span>
                      </div>
                      <h4 className="text-xs font-black text-gray-950">{cls.courseName}</h4>
                      <p className="text-[10px] text-gray-500 font-semibold flex items-center gap-1">
                        <MapPin size={10} className="text-indigo-400" />
                        {cls.room}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          setAttendanceBatch(cls.batchId);
                          handleOpenAttendance();
                        }}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] rounded-lg shadow-sm transition flex items-center gap-1"
                      >
                        <UserCheck size={11} />
                        Mark Attendance
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* My Batches Panel */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900">My Allocated Batches</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">Syllabus progression, average attendance and current review statuses.</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-400 font-bold">Sort: Active</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredBatches.map((batch) => (
                <div key={batch.id} className={`rounded-2xl border bg-gradient-to-br p-5 hover:shadow-md hover:scale-[1.01] transition-all duration-300 ${batch.color}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-wider opacity-60">{batch.course}</span>
                      <h4 className="text-sm font-black text-gray-900 leading-snug mt-0.5">{batch.name}</h4>
                    </div>
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-white/60 border border-white/80 text-gray-800">
                      ID: {batch.id}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-t border-black/5 pt-3.5 pb-4 mt-3">
                    <div>
                      <span className="text-[9px] text-gray-500 font-bold block">Students</span>
                      <span className="text-xs font-black text-gray-800">{batch.students}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-gray-500 font-bold block">Attendance</span>
                      <span className="text-xs font-black text-gray-800">{batch.attendance}%</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-gray-500 font-bold block">Pending Revs</span>
                      <span className="text-xs font-black text-rose-600">{batch.pendingAssignments}</span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[9px] font-bold text-gray-500">
                      <span>Syllabus Progress</span>
                      <span>{batch.progress}%</span>
                    </div>
                    <div className="w-full bg-black/5 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500" style={{ width: `${batch.progress}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Table: Pending Assignment Reviews */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900">Pending Assignment Reviews</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">Review lab submissions, submit score, and provide feedbacks.</p>
              </div>
              <span className="text-[9px] px-2 py-0.5 rounded bg-pink-50 border border-pink-100 text-pink-600 font-bold uppercase">
                {pendingAssignments.length} Pending
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-[10px] text-gray-400 font-black uppercase tracking-wider">
                    <th className="pb-3 pl-2">Student</th>
                    <th className="pb-3">Assignment Topic</th>
                    <th className="pb-3">Batch</th>
                    <th className="pb-3">Submitted On</th>
                    <th className="pb-3 pr-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {pendingAssignments.length > 0 ? (
                    pendingAssignments.map((pa) => (
                      <tr key={pa.id} className="hover:bg-gray-50/50 transition duration-200">
                        <td className="py-3 pl-2 text-xs font-bold text-gray-900">{pa.studentName}</td>
                        <td className="py-3 text-xs font-semibold text-gray-600">{pa.assignment}</td>
                        <td className="py-3 text-xs font-bold text-indigo-500">{pa.batch}</td>
                        <td className="py-3 text-xs font-semibold text-gray-450">{pa.submittedOn}</td>
                        <td className="py-3 pr-2 text-right">
                          <button 
                            onClick={() => handleOpenReview(pa)}
                            className="px-3 py-1.5 bg-pink-50 hover:bg-pink-100 text-[10px] font-extrabold text-pink-600 border border-pink-100 rounded-lg transition"
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-6 text-center text-xs text-gray-400 font-semibold">
                        All assignments reviewed! Great job! 🎉
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pending Project Reviews List */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900">Pending Project Evaluations</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">Review capstone milestones, github repositories, and design specs.</p>
              </div>
              <span className="text-[9px] px-2 py-0.5 rounded bg-purple-50 border border-purple-100 text-purple-600 font-bold uppercase">
                GitHub Integrated
              </span>
            </div>

            <div className="space-y-4.5">
              {pendingProjects.length > 0 ? (
                pendingProjects.map((p) => (
                  <div key={p.id} className="p-4 bg-gray-55/60 rounded-2xl border border-gray-100 hover:bg-gray-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-xs font-black text-gray-900">{p.student}</h4>
                        <span className="px-2 py-0.2 rounded bg-white text-[9px] font-bold text-purple-600 border border-purple-100">{p.batch}</span>
                      </div>
                      <p className="text-xs text-gray-600 font-semibold">{p.projectName}</p>
                      
                      <div className="flex items-center gap-3 mt-1.5">
                        <a href={p.github} target="_blank" rel="noreferrer" className="text-[10px] text-indigo-500 font-bold flex items-center gap-1 hover:underline">
                          <GithubIcon className="w-3.5 h-3.5" />
                          View Repository
                        </a>
                        <span className="text-[9px] text-gray-400 font-semibold">Deadline: {p.deadline}</span>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleOpenEvaluate(p)}
                      className="px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 hover:opacity-95 text-white font-extrabold text-[10px] rounded-xl shadow-sm transition"
                    >
                      Evaluate Project
                    </button>
                  </div>
                ))
              ) : (
                <p className="py-6 text-center text-xs text-gray-400 font-semibold">No pending project evaluations.</p>
              )}
            </div>
          </div>

          {/* Student Performance lists with internal tabs */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900">Student Performance Trackers</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">Track student cohorts needing attention or attendance warnings.</p>
              </div>

              {/* Internal Tab selectors */}
              <div className="flex rounded-xl bg-gray-50 p-1 border border-gray-100 self-start sm:self-auto">
                <button 
                  onClick={() => setPerformanceTab("top")}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                    performanceTab === "top" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  Top Performers
                </button>
                <button 
                  onClick={() => setPerformanceTab("attention")}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                    performanceTab === "attention" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  Needing Attention
                </button>
                <button 
                  onClick={() => setPerformanceTab("attendance")}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                    performanceTab === "attendance" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  Attendance Warnings
                </button>
              </div>
            </div>

            {/* Tab content */}
            <div className="space-y-3">
              {performanceTab === "top" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {topPerformers.map((st, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-emerald-50/30 border border-emerald-100/50 hover:bg-emerald-50/50 transition">
                      <div className="flex justify-between items-start">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-[9px] font-black text-emerald-600 border border-emerald-100 uppercase">
                          {st.badge}
                        </span>
                        <TrendingUp size={14} className="text-emerald-500" />
                      </div>
                      <h4 className="text-xs font-black text-gray-900 mt-3">{st.name}</h4>
                      <p className="text-[9px] text-gray-500 mt-0.5">{st.batch}</p>
                      <div className="border-t border-emerald-100/40 pt-2.5 mt-3 flex justify-between items-center text-[10px] font-bold text-gray-700">
                        <span>Avg Score</span>
                        <span className="text-emerald-600 font-extrabold text-xs">{st.score}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {performanceTab === "attention" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {needsAttentionList.map((st, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-rose-50/20 border border-rose-100/50 hover:bg-rose-50/30 transition">
                      <div className="flex justify-between items-start">
                        <span className="px-2 py-0.5 rounded bg-rose-50 text-[9px] font-black text-rose-500 border border-rose-100 uppercase">
                          Attention
                        </span>
                        <AlertTriangle size={14} className="text-rose-400" />
                      </div>
                      <h4 className="text-xs font-black text-gray-900 mt-3">{st.name}</h4>
                      <p className="text-[9px] text-gray-505 mt-0.5">{st.batch}</p>
                      <p className="text-[10px] text-rose-500 font-bold mt-1.5">{st.status}</p>
                      <div className="border-t border-rose-100/40 pt-2.5 mt-2.5 flex justify-between items-center text-[10px] font-semibold text-gray-650">
                        <span>Labs Progress</span>
                        <span className="text-rose-500 font-extrabold text-xs">{st.progress}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {performanceTab === "attendance" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {attendanceWarnings.map((st, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-amber-50/20 border border-amber-100/50 hover:bg-amber-50/30 transition">
                      <div className="flex justify-between items-start">
                        <span className="px-2 py-0.5 rounded bg-amber-50 text-[9px] font-black text-amber-600 border border-amber-100 uppercase">
                          Warning
                        </span>
                        <AlertCircle size={14} className="text-amber-500" />
                      </div>
                      <h4 className="text-xs font-black text-gray-900 mt-3">{st.name}</h4>
                      <p className="text-[9px] text-gray-500 mt-0.5">{st.batch}</p>
                      <p className="text-[10px] text-amber-600 font-bold mt-1.5">{st.limit}</p>
                      <div className="border-t border-amber-100/40 pt-2.5 mt-2.5 flex justify-between items-center text-[10px] font-semibold text-gray-700">
                        <span>Attendance</span>
                        <span className="text-amber-600 font-extrabold text-xs">{st.attendance}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Attendance Panel & Summary */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-2">Attendance Panel</h3>
            <p className="text-[10px] text-gray-400 font-semibold mb-6">Review today's attendance statuses across your batches.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
                  <div>
                    <h4 className="text-xs font-bold text-gray-800">MERN Alpha 6</h4>
                    <span className="text-[9px] text-gray-400 font-semibold">Today's Class Status</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[9px] font-black border border-emerald-100 text-emerald-600 uppercase">
                    Marked (88%)
                  </span>
                </div>
                <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
                  <div>
                    <h4 className="text-xs font-bold text-gray-800">Data Science Masters 3</h4>
                    <span className="text-[9px] text-gray-400 font-semibold">Today's Class Status</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-yellow-50 text-[9px] font-black border border-yellow-100 text-yellow-600 uppercase">
                    Pending
                  </span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-indigo-50/30 border border-indigo-100/50 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-black text-indigo-950">Daily Attendance Summary</h4>
                  <p className="text-[10px] text-gray-500 mt-1 leading-normal">Ensure attendance is marked within 30 minutes of class completion to sync with student portals.</p>
                </div>
                <button 
                  onClick={handleOpenAttendance}
                  className="mt-4 w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition"
                >
                  Mark Attendance Now
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side Column (Span 1 width) */}
        <div className="space-y-8">
          
          {/* Quick Actions Panel */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-4">Quick Actions</h3>
            
            <div className="grid grid-cols-2 gap-3.5">
              {/* Mark Attendance */}
              <button 
                onClick={() => router.push("/trainer/attendance")}
                className="flex flex-col items-start p-3 bg-emerald-50/40 hover:bg-emerald-50 border border-emerald-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-emerald-500 shadow-sm mb-3">
                  <UserCheck size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 group-hover:text-emerald-600 transition">
                  Mark Attendance
                </span>
              </button>

              {/* Create Assignment */}
              <button 
                onClick={() => router.push("/trainer/assignments")}
                className="flex flex-col items-start p-3 bg-pink-50/40 hover:bg-pink-50 border border-pink-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-pink-500 shadow-sm mb-3">
                  <Plus size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 group-hover:text-pink-600 transition">
                  Create Assignment
                </span>
              </button>

              {/* Upload Study Material */}
              <button 
                onClick={() => router.push("/trainer/study-material")}
                className="flex flex-col items-start p-3 bg-amber-50/40 hover:bg-amber-50 border border-amber-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-amber-500 shadow-sm mb-3">
                  <Bookmark size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 group-hover:text-amber-600 transition">
                  Upload Material
                </span>
              </button>

              {/* Evaluate Project */}
              <button 
                onClick={() => router.push("/trainer/projects")}
                className="flex flex-col items-start p-3 bg-purple-50/40 hover:bg-purple-50 border border-purple-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-purple-500 shadow-sm mb-3">
                  <Star size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 group-hover:text-purple-600 transition">
                  Evaluate Project
                </span>
              </button>

              {/* Publish Marks */}
              <button 
                onClick={() => router.push("/trainer/grades")}
                className="flex flex-col items-start p-3 bg-indigo-50/40 hover:bg-indigo-50 border border-indigo-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-indigo-500 shadow-sm mb-3">
                  <Award size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 group-hover:text-indigo-600 transition">
                  Publish Marks
                </span>
              </button>

              {/* Schedule Assessment */}
              <button 
                onClick={() => router.push("/trainer/schedule")}
                className="flex flex-col items-start p-3 bg-rose-50/40 hover:bg-rose-50 border border-rose-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-rose-500 shadow-sm mb-3">
                  <Calendar size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 group-hover:text-rose-600 transition">
                  Schedule Assessment
                </span>
              </button>
            </div>
          </div>

          {/* Recent Activities */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-4">Recent Activities</h3>
            
            <div className="space-y-4">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-3">
                  <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                    act.type === "assignment" ? "bg-pink-400" :
                    act.type === "project" ? "bg-purple-400" :
                    act.type === "attendance" ? "bg-emerald-400" :
                    act.type === "material" ? "bg-amber-400" : "bg-indigo-400"
                  }`} />
                  <div>
                    <p className="text-xs font-semibold text-gray-700 leading-normal">{act.text}</p>
                    <span className="text-[9px] text-gray-400 font-bold">{act.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Announcements Bulletin */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-4">Announcements</h3>
            
            <div className="space-y-4">
              {announcements.map((ann) => (
                <div key={ann.id} className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${ann.color}`}>
                      {ann.tag}
                    </span>
                  </div>
                  <h4 className="text-xs font-black text-gray-900 pt-1 leading-tight">{ann.title}</h4>
                  <p className="text-[10px] text-gray-505 leading-relaxed">{ann.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Messages Inbox */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-extrabold text-gray-900">Messages</h3>
              <div className="flex border border-gray-100 rounded-lg p-0.5 bg-gray-50">
                <button 
                  onClick={() => setActiveMessageTab("student")}
                  className={`px-2 py-1 rounded-md text-[8px] font-black uppercase transition ${
                    activeMessageTab === "student" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  Student
                </button>
                <button 
                  onClick={() => setActiveMessageTab("hr")}
                  className={`px-2 py-1 rounded-md text-[8px] font-black uppercase transition ${
                    activeMessageTab === "hr" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  HR
                </button>
                <button 
                  onClick={() => setActiveMessageTab("admin")}
                  className={`px-2 py-1 rounded-md text-[8px] font-black uppercase transition ${
                    activeMessageTab === "admin" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  Admin
                </button>
              </div>
            </div>

            <div className="space-y-3.5">
              {messages[activeMessageTab].map((msg, idx) => (
                <div key={idx} className="p-3 bg-gray-50/70 rounded-2xl border border-gray-100 hover:bg-gray-50 transition">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-gray-900">{msg.name}</span>
                    <span className="text-[8px] text-gray-400 font-bold">{msg.time}</span>
                  </div>
                  <p className="text-[10px] text-gray-505 leading-relaxed font-medium italic">"{msg.query}"</p>
                  <button 
                    onClick={() => triggerToast(`Replying to message from ${msg.name}... 💬`)}
                    className="text-[9px] font-black text-indigo-500 mt-2 hover:underline block"
                  >
                    Reply Message
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Deadlines */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-4">Upcoming Deadlines</h3>
            
            <div className="space-y-3.5">
              {upcomingDeadlines.map((dl, idx) => (
                <div key={idx} className={`p-3 bg-gray-50 rounded-2xl border border-gray-100 ${dl.color} flex justify-between items-center gap-3`}>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 leading-tight">{dl.name}</h4>
                    <span className="text-[9px] text-gray-400 font-semibold block mt-0.5">Due: {dl.date}</span>
                  </div>
                  <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded bg-white text-gray-500 border border-gray-200">
                    {dl.urgency}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
