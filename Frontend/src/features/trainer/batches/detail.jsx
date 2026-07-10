"use client";

import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Calendar,
  Clock,
  BookOpen,
  Users,
  Award,
  CheckCircle,
  FileText,
  User,
  ShieldAlert,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  Bookmark,
} from "lucide-react";
import Link from "next/link";
import useBatchStore from "@/store/batchStore";

// Helper to seed initial topics based on course name
const getInitialTopics = (courseName) => {
  const name = (courseName || "").toLowerCase();
  if (name.includes("react")) {
    return [
      { id: "1", name: "Introduction to React & JSX", completed: true },
      { id: "2", name: "Components, Props, and State", completed: true },
      { id: "3", name: "React Hooks (useState, useEffect)", completed: false },
      { id: "4", name: "Routing with React Router", completed: false },
      { id: "5", name: "State Management (Context API/Zustand)", completed: false },
      { id: "6", name: "API Integration & Axios", completed: false },
      { id: "7", name: "Testing & Deployment", completed: false }
    ];
  } else if (name.includes("mern") || name.includes("node") || name.includes("full stack")) {
    return [
      { id: "1", name: "HTML5, CSS3 & Responsive Design", completed: true },
      { id: "2", name: "Javascript ES6+ Core Concepts", completed: true },
      { id: "3", name: "React Frontend Framework", completed: false },
      { id: "4", name: "Node.js & Express.js Backend", completed: false },
      { id: "5", name: "MongoDB & Mongoose ODM", completed: false },
      { id: "6", name: "REST APIs & JWT Authentication", completed: false },
      { id: "7", name: "Deployment & Project Demo", completed: false }
    ];
  } else if (name.includes("ui") || name.includes("ux") || name.includes("design")) {
    return [
      { id: "1", name: "Introduction to UI/UX Design Fundamentals", completed: true },
      { id: "2", name: "User Research & Persona Creation", completed: true },
      { id: "3", name: "Wireframing & Low-Fidelity Prototyping", completed: false },
      { id: "4", name: "Figma Advanced Tools & Auto Layout", completed: false },
      { id: "5", name: "Visual Design Systems & Style Guides", completed: false },
      { id: "6", name: "High-Fidelity Prototyping & Micro-animations", completed: false },
      { id: "7", name: "Usability Testing & Design Handoff", completed: false }
    ];
  } else {
    return [
      { id: "1", name: "Topic 1: Course Fundamentals", completed: true },
      { id: "2", name: "Topic 2: Core Architecture", completed: false },
      { id: "3", name: "Topic 3: Intermediate Labs & Exercises", completed: false },
      { id: "4", name: "Topic 4: Advanced Frameworks", completed: false },
      { id: "5", name: "Topic 5: Final Review & Project Demo", completed: false }
    ];
  }
};

export default function TrainerBatchDetailPage({ id }) {
  const [mounted, setMounted] = useState(false);
  const { selectedBatch, isLoading, fetchBatchById } = useBatchStore();

  // Custom states for Syllabus tracker and Logs
  const [topics, setTopics] = useState([]);
  const [logs, setLogs] = useState([]);
  
  // Log form states
  const [selectedTopicId, setSelectedTopicId] = useState("");
  const [customTopicName, setCustomTopicName] = useState("");
  const [logSummary, setLogSummary] = useState("");
  const [logDate, setLogDate] = useState("");
  const [newTopicInput, setNewTopicInput] = useState("");

  // Fetch Batch Details
  useEffect(() => {
    setMounted(true);
    if (id) {
      fetchBatchById(id);
    }
  }, [id, fetchBatchById]);

  // Load syllabus progress & logs from LocalStorage once batch is available
  useEffect(() => {
    if (selectedBatch && id) {
      // 1. Load Topics
      const savedTopics = localStorage.getItem(`trainer_syllabus_topics_${id}`);
      if (savedTopics) {
        setTopics(JSON.parse(savedTopics));
      } else {
        const initial = getInitialTopics(selectedBatch.course?.name || selectedBatch.course);
        setTopics(initial);
        localStorage.setItem(`trainer_syllabus_topics_${id}`, JSON.stringify(initial));
      }

      // 2. Load Logs
      const savedLogs = localStorage.getItem(`trainer_syllabus_logs_${id}`);
      if (savedLogs) {
        setLogs(JSON.parse(savedLogs));
      } else {
        // Seed default log if empty
        const initialLogs = [
          {
            id: "log_seed_1",
            date: new Date(Date.now() - 86400000 * 2).toISOString().split("T")[0],
            topicName: "Introduction & Basic Setup",
            summary: "Conducted initial batch orientation, shared development tools guidelines, and covered first week roadmap."
          }
        ];
        setLogs(initialLogs);
        localStorage.setItem(`trainer_syllabus_logs_${id}`, JSON.stringify(initialLogs));
      }

      // Set default log date to today
      setLogDate(new Date().toISOString().split("T")[0]);
    }
  }, [selectedBatch, id]);

  if (!mounted || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!selectedBatch) {
    return (
      <div className="text-center py-16">
        <ShieldAlert size={48} className="mx-auto text-amber-500 mb-4" />
        <h3 className="text-lg font-bold text-gray-900 mb-2">Batch not found</h3>
        <p className="text-gray-600 mb-6">The requested batch could not be found or you do not have permission to view it.</p>
        <Link href="/trainer/batches" className="btn-primary inline-flex items-center gap-2">
          <ArrowLeft size={16} /> Back to Batches
        </Link>
      </div>
    );
  }

  const batchStudents = selectedBatch.enrollments?.map(e => e.student).filter(Boolean) || selectedBatch.students || [];
  
  // Calculate dynamic progress
  const totalTopics = topics.length;
  const completedTopics = topics.filter(t => t.completed).length;
  const dynamicProgress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  // Toggle topic completion status
  const handleToggleTopic = (topicId) => {
    const updated = topics.map(t => t.id === topicId ? { ...t, completed: !t.completed } : t);
    setTopics(updated);
    localStorage.setItem(`trainer_syllabus_topics_${id}`, JSON.stringify(updated));
  };

  // Add new topic to curriculum checklist
  const handleAddTopic = (e) => {
    e.preventDefault();
    if (!newTopicInput.trim()) return;

    const newTopic = {
      id: Date.now().toString(),
      name: newTopicInput.trim(),
      completed: false
    };

    const updated = [...topics, newTopic];
    setTopics(updated);
    localStorage.setItem(`trainer_syllabus_topics_${id}`, JSON.stringify(updated));
    setNewTopicInput("");
  };

  // Delete topic from checklist
  const handleDeleteTopic = (topicId) => {
    const updated = topics.filter(t => t.id !== topicId);
    setTopics(updated);
    localStorage.setItem(`trainer_syllabus_topics_${id}`, JSON.stringify(updated));
  };

  // Add daily class syllabus log
  const handleAddClassLog = (e) => {
    e.preventDefault();
    
    let topicName = "";
    if (selectedTopicId === "custom") {
      if (!customTopicName.trim()) return;
      topicName = customTopicName.trim();
    } else {
      const topicObj = topics.find(t => t.id === selectedTopicId);
      if (!topicObj) return;
      topicName = topicObj.name;
    }

    if (!logSummary.trim() || !logDate) return;

    const newLog = {
      id: Date.now().toString(),
      date: logDate,
      topicName,
      summary: logSummary.trim()
    };

    // Auto mark the selected topic as completed if it was selected from dropdown list
    let updatedTopics = [...topics];
    if (selectedTopicId !== "custom") {
      updatedTopics = topics.map(t => t.id === selectedTopicId ? { ...t, completed: true } : t);
      setTopics(updatedTopics);
      localStorage.setItem(`trainer_syllabus_topics_${id}`, JSON.stringify(updatedTopics));
    }

    const updatedLogs = [newLog, ...logs];
    setLogs(updatedLogs);
    localStorage.setItem(`trainer_syllabus_logs_${id}`, JSON.stringify(updatedLogs));

    // Reset log form states
    setSelectedTopicId("");
    setCustomTopicName("");
    setLogSummary("");
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "Completed":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "Paused":
        return "bg-amber-100 text-amber-800 border-amber-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  return (
    <div className="space-y-6">
      {/* Back navigation & Page Header */}
      <div className="flex flex-col gap-4">
        <Link
          href="/trainer/batches"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-indigo-600 transition-colors w-fit"
        >
          <ArrowLeft size={16} />
          Back to Batches
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-extrabold text-gray-900">
                {selectedBatch.course?.name || "Offline Classroom Training"}
              </h1>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(selectedBatch.status)}`}>
                {selectedBatch.status || "Active"}
              </span>
              <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-150 px-3 py-1 rounded-full">
                {selectedBatch.batchCode}
              </span>
            </div>
            <p className="text-gray-600 mt-1.5">{selectedBatch.name || "Active Training Cohort"}</p>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Metadata, Info, Dynamic Progress, Enrolled Students & Activities */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Syllabus Progress Card (Calculated Dynamically!) */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <BookOpen size={18} className="text-indigo-600" />
                Course Progress
              </h3>
              <span className="text-sm font-black text-indigo-655 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-lg">
                {dynamicProgress}% Complete
              </span>
            </div>
            <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-350"
                style={{ width: `${dynamicProgress}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 font-semibold leading-relaxed">
              Calculated dynamically based on completed topics checklist: {completedTopics} of {totalTopics} topics covered.
            </p>
          </div>

          {/* Batch Information Details */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="text-base font-bold text-gray-900 border-b border-gray-50 pb-3 flex items-center gap-2">
              <Award size={18} className="text-indigo-600" />
              Batch Information
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400">Course</label>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{selectedBatch.course?.name || "N/A"}</p>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400">Timing & Schedule</label>
                <div className="flex items-center gap-2 mt-1 text-sm font-semibold text-gray-900">
                  <Clock size={16} className="text-gray-400" />
                  <span>{selectedBatch.timing || "Mon, Wed, Fri - 10:00 AM to 12:00 PM"}</span>
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400">Batch Duration</label>
                <div className="flex items-center gap-2 mt-1 text-sm font-semibold text-gray-900">
                  <Calendar size={16} className="text-gray-400" />
                  <span>{formatDate(selectedBatch.startDate)} – {formatDate(selectedBatch.endDate)}</span>
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400">Instructor / Trainer</label>
                <div className="flex items-center gap-2 mt-1 text-sm font-semibold text-gray-900">
                  <User size={16} className="text-gray-400" />
                  <span>{selectedBatch.trainer?.fullName || selectedBatch.trainer?.user?.name || "Trainer"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Enrolled Students */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-gray-50 pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Users size={18} className="text-indigo-600" />
                Enrolled Students
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-bold">
                {batchStudents.length} Students
              </span>
            </div>

            {batchStudents.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Users size={36} className="mx-auto mb-2 text-gray-300" />
                <p className="text-sm font-bold">No students allocated to this batch yet.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1">
                {batchStudents.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center gap-3 p-3 border border-gray-50 rounded-2xl bg-slate-50/50 hover:bg-slate-50 transition duration-200"
                  >
                    <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-lg flex items-center justify-center font-bold text-xs border border-indigo-200 shrink-0">
                      {student.fullName?.charAt(0) || student.name?.charAt(0) || "S"}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-800 truncate">{student.fullName || student.name || "Student"}</p>
                      <p className="text-[10px] text-gray-500 truncate">{student.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Activities & Grading Portal (Moved to Left Column under Enrolled Students!) */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-gray-900 border-b border-gray-50 pb-3 flex items-center gap-2">
              <FileText size={18} className="text-indigo-600" />
              Activities & Grading Portal
            </h3>
            <p className="text-xs text-gray-500 font-semibold leading-relaxed">
              Evaluate student tasks, set certification grades, or manage assignments:
            </p>
            <div className="flex flex-col gap-2.5 pt-1">
              <Link
                href="/trainer/grades"
                className="flex items-center justify-between p-3.5 border border-gray-105 hover:border-indigo-200 hover:bg-indigo-50/20 rounded-2xl transition duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle size={18} className="text-indigo-600" />
                  <span className="text-sm font-bold text-gray-700 group-hover:text-indigo-700">Manage Grades</span>
                </div>
                <span className="text-gray-400 font-bold group-hover:text-indigo-600">&rarr;</span>
              </Link>
              
              <Link
                href="/trainer/projects"
                className="flex items-center justify-between p-3.5 border border-gray-105 hover:border-indigo-200 hover:bg-indigo-50/20 rounded-2xl transition duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <Award size={18} className="text-indigo-600" />
                  <span className="text-sm font-bold text-gray-700 group-hover:text-indigo-700">Project Tasks</span>
                </div>
                <span className="text-gray-400 font-bold group-hover:text-indigo-600">&rarr;</span>
              </Link>

              <Link
                href="/trainer/assignments"
                className="flex items-center justify-between p-3.5 border border-gray-105 hover:border-indigo-200 hover:bg-indigo-50/20 rounded-2xl transition duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <FileText size={18} className="text-indigo-600" />
                  <span className="text-sm font-bold text-gray-700 group-hover:text-indigo-700">Assignments</span>
                </div>
                <span className="text-gray-400 font-bold group-hover:text-indigo-600">&rarr;</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Columns: Syllabus Topics, Add what was taught, and Timeline logs */}
        <div className="lg:col-span-2 space-y-6">

          {/* Checklist of Syllabus Topics */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-gray-900 border-b border-gray-50 pb-3 flex items-center gap-2">
              <CheckCircle size={18} className="text-indigo-600" />
              Syllabus Topics & Curriculum Checklist
            </h3>

            {/* Checklist */}
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {topics.map((topic) => (
                <div
                  key={topic.id}
                  className="flex items-center justify-between p-3 border border-gray-50 rounded-2xl bg-slate-50/50 hover:bg-slate-50 transition duration-150"
                >
                  <div
                    onClick={() => handleToggleTopic(topic.id)}
                    className="flex items-center gap-3 cursor-pointer select-none min-w-0"
                  >
                    {topic.completed ? (
                      <CheckSquare size={20} className="text-indigo-655 shrink-0" />
                    ) : (
                      <Square size={20} className="text-gray-400 shrink-0" />
                    )}
                    <span className={`text-sm font-semibold truncate ${topic.completed ? "line-through text-gray-400" : "text-gray-700"}`}>
                      {topic.name}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDeleteTopic(topic.id)}
                    className="p-1 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    title="Delete Topic"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Topic Input */}
            <form onSubmit={handleAddTopic} className="flex gap-2 pt-2">
              <input
                type="text"
                placeholder="Add a new syllabus topic name..."
                value={newTopicInput}
                onChange={(e) => setNewTopicInput(e.target.value)}
                className="input-field py-2 text-xs flex-1"
              />
              <button
                type="submit"
                className="btn-primary py-2 px-4 text-xs font-bold flex items-center gap-1 shrink-0"
              >
                <Plus size={14} /> Add Topic
              </button>
            </form>
          </div>

          {/* Add Today's Lesson/Topic Taught Form */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-gray-900 border-b border-gray-50 pb-3 flex items-center gap-2">
              <Bookmark size={18} className="text-indigo-600" />
              Log Lesson Taught Today
            </h3>

            <form onSubmit={handleAddClassLog} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Select Topic Taught</label>
                  <select
                    value={selectedTopicId}
                    onChange={(e) => setSelectedTopicId(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-gray-250 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                  >
                    <option value="" disabled>-- Select Topic --</option>
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} {t.completed ? "(Already Completed)" : ""}
                      </option>
                    ))}
                    <option value="custom">Other / Custom Topic...</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Class Date</label>
                  <input
                    type="date"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-gray-250 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                  />
                </div>
              </div>

              {selectedTopicId === "custom" && (
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Custom Topic Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter what you taught today..."
                    value={customTopicName}
                    onChange={(e) => setCustomTopicName(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-gray-250 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Lesson Summary & Lecture Notes</label>
                <textarea
                  placeholder="Summarize the topics covered today, student queries resolved, or labs conducted..."
                  value={logSummary}
                  onChange={(e) => setLogSummary(e.target.value)}
                  required
                  rows={2}
                  className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-gray-250 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="btn-primary py-2 px-5 text-xs font-extrabold flex items-center gap-1.5 shadow-md"
                >
                  <CheckCircle size={14} /> Save Class Log
                </button>
              </div>
            </form>
          </div>

          {/* Daily Teaching Timeline Logs */}
          <div className="bg-white border border-gray-150 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-gray-900 border-b border-gray-50 pb-3 flex items-center gap-2">
              <Calendar size={18} className="text-indigo-600" />
              Daily Class Syllabus Logs
            </h3>

            {logs.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <p className="text-xs font-semibold">No class logs recorded yet. Use the form above to add one.</p>
              </div>
            ) : (
              <div className="space-y-4 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-gray-100 pr-1 max-h-[350px] overflow-y-auto">
                {logs.map((log) => (
                  <div key={log.id} className="relative pl-8 group">
                    {/* Timeline dot */}
                    <div className="absolute left-1.5 top-1.5 w-4 h-4 rounded-full border-2 border-indigo-650 bg-white group-hover:bg-indigo-600 transition" />
                    
                    <div className="p-4 border border-gray-100 rounded-2xl bg-slate-50/50 hover:bg-white hover:shadow-sm transition duration-150 space-y-1">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                        <h4 className="font-extrabold text-indigo-700">{log.topicName}</h4>
                        <span className="font-mono text-gray-450 font-bold">{formatDate(log.date)}</span>
                      </div>
                      <p className="text-xs text-gray-650 leading-relaxed font-semibold">{log.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
