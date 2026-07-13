"use client";

import { useEffect, useState } from "react";
import {
  Upload,
  ExternalLink,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Plus,
  FileText,
  RefreshCw,
  Award,
  Send,
  Calendar,
  Percent,
  Check,
  ClipboardList,
  GraduationCap,
  Code
} from "lucide-react";
import useProjectStore from "@/store/projectStore";
import useAuthStore from "@/store/authStore";
import assignmentsService from "@/services/assignments.service";
import api from "@/services/api";
import AnalyticsCard from "@/shared/components/dashboard/AnalyticsCard";

const Github = (props) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

export default function StudentProjectsPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState("classroom"); // "classroom" | "independent"

  // ============================================
  // TAB 1: CLASSROOM PROJECTS (ASSIGNED BY TRAINER) STATE
  // ============================================
  const [classroomAssignments, setClassroomAssignments] = useState([]);
  const [classroomSubmissions, setClassroomSubmissions] = useState({}); // assignmentId -> submission
  const [isClassLoading, setIsClassLoading] = useState(false);
  const [classError, setClassError] = useState("");
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [submittingAssignment, setSubmittingAssignment] = useState(null);
  const [classSubmitForm, setClassSubmitForm] = useState({
    submissionUrl: "",
    attachmentUrl: ""
  });

  // ============================================
  // TAB 2: INDEPENDENT PROJECTS STATE & STORE
  // ============================================
  const [isIndepModalOpen, setIsIndepModalOpen] = useState(false);
  const [selectedIndepProject, setSelectedIndepProject] = useState(null);
  const [indepFormData, setIndepFormData] = useState({
    title: "",
    description: "",
    githubUrl: "",
    liveUrl: "",
    technology: "",
  });

  const {
    projects: indepProjects,
    isLoading: isIndepLoading,
    isSubmitting: isIndepSubmitting,
    error: indepError,
    fetchProjects: fetchIndepProjects,
    createProject: createIndepProject,
    clearErrors: clearIndepErrors,
  } = useProjectStore();

  // ============================================
  // LIFECYCLE HOOKS & LOADERS
  // ============================================

  // Fetch independent projects
  useEffect(() => {
    fetchIndepProjects();
  }, [fetchIndepProjects]);

  // Load classroom projects assigned to the student
  const loadClassroomData = async () => {
    setIsClassLoading(true);
    setClassError("");
    try {
      // Get student profile / batch details to filter assignments
      let studentBatchId = null;
      try {
        const profileRes = await api.get("/students/my-enrollments");
        const enrollments = profileRes.data?.data || [];
        if (enrollments.length > 0) {
          studentBatchId = enrollments[0].batchId;
        }
      } catch (e) {
        console.error("Failed to fetch student profile for batch filter:", e);
      }

      // Fetch all classroom project assignments
      const allAssignments = await assignmentsService.getAll();
      const nonMcqAssignments = (allAssignments || []).filter(item => !item.description?.startsWith("MCQ_QUIZ:"));
      
      // Filter assignments by student batch
      const filtered = studentBatchId
        ? nonMcqAssignments.filter(a => a.batchId === studentBatchId)
        : nonMcqAssignments;

      setClassroomAssignments(filtered);

      // For each assignment, fetch student's submission status
      const submissionMap = {};
      await Promise.all(
        filtered.map(async (ass) => {
          try {
            const subs = await assignmentsService.getSubmissions(ass.id);
            // Find student's own submission
            const mySub = subs.find(s => s.student?.email === user?.email || s.studentId === user?.studentProfileId);
            if (mySub) {
              submissionMap[ass.id] = mySub;
            }
          } catch (err) {
            console.error(`Failed to fetch submissions for assignment ${ass.id}:`, err);
          }
        })
      );
      setClassroomSubmissions(submissionMap);
    } catch (err) {
      console.error(err);
      setClassError("Failed to load classroom projects.");
    } finally {
      setIsClassLoading(false);
    }
  };

  useEffect(() => {
    loadClassroomData();
  }, [user]);

  // ============================================
  // EVENT HANDLERS
  // ============================================

  // Classroom submission handlers
  const handleClassSubmitClick = (assignment) => {
    setSubmittingAssignment(assignment);
    const existing = classroomSubmissions[assignment.id];
    setClassSubmitForm({
      submissionUrl: existing?.submissionUrl || "",
      attachmentUrl: existing?.attachmentUrl || ""
    });
    setIsSubmitModalOpen(true);
  };

  const handleClassSubmit = async (e) => {
    e.preventDefault();
    if (!submittingAssignment || !classSubmitForm.submissionUrl) return;

    try {
      const result = await assignmentsService.submitWork(
        submittingAssignment.id,
        classSubmitForm.submissionUrl
      );
      
      setClassroomSubmissions(prev => ({
        ...prev,
        [submittingAssignment.id]: result
      }));
      setIsSubmitModalOpen(false);
      loadClassroomData();
    } catch (err) {
      alert("Failed to submit classroom project work. Please try again.");
    }
  };

  // Independent project handlers
  const handleIndepInputChange = (e) => {
    const { name, value } = e.target;
    setIndepFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleIndepSubmit = async (e) => {
    e.preventDefault();
    try {
      await createIndepProject(indepFormData);
      setIsIndepModalOpen(false);
      setIndepFormData({
        title: "",
        description: "",
        githubUrl: "",
        liveUrl: "",
        technology: "",
      });
    } catch (err) {
      console.error("Failed to create independent project:", err);
    }
  };

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: "bg-yellow-100 text-yellow-800",
      IN_PROGRESS: "bg-blue-100 text-blue-800",
      SUBMITTED: "bg-purple-100 text-purple-800",
      EVALUATED: "bg-green-100 text-green-800",
    };
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${styles[status] || "bg-gray-150 text-gray-800"}`}>
        {status.replace("_", " ")}
      </span>
    );
  };

  const getGrade = (marks) => {
    if (marks === null || marks === undefined) return null;
    if (marks >= 90) return { grade: "A+", color: "text-emerald-600 bg-emerald-50" };
    if (marks >= 80) return { grade: "A", color: "text-emerald-500 bg-emerald-50" };
    if (marks >= 70) return { grade: "B+", color: "text-blue-600 bg-blue-50" };
    if (marks >= 60) return { grade: "B", color: "text-blue-500 bg-blue-50" };
    if (marks >= 50) return { grade: "C", color: "text-amber-600 bg-amber-50" };
    if (marks >= 40) return { grade: "D", color: "text-orange-600 bg-orange-50" };
    return { grade: "F", color: "text-red-600 bg-red-50" };
  };

  // Classroom stats calculation
  const classStats = {
    total: classroomAssignments.length,
    submitted: Object.keys(classroomSubmissions).length,
    evaluated: Object.values(classroomSubmissions).filter(s => s.status === "Graded").length,
  };

  // Independent stats calculation
  const indepStats = {
    total: indepProjects.length,
    submitted: indepProjects.filter(p => p.status === "SUBMITTED" || p.status === "EVALUATED").length,
    evaluated: indepProjects.filter(p => p.status === "EVALUATED").length,
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            My Projects Hub
          </h1>
          <p className="text-gray-600 mt-1">
            Submit classroom project work and keep track of your independent project portfolio.
          </p>
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab("classroom")}
          className={`py-3 px-6 font-bold text-sm border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "classroom"
              ? "border-indigo-650 text-indigo-650"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <GraduationCap size={16} />
          Classroom Projects (Trainer Assigned)
        </button>
        <button
          onClick={() => setActiveTab("independent")}
          className={`py-3 px-6 font-bold text-sm border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "independent"
              ? "border-indigo-650 text-indigo-650"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <Code size={16} />
          Independent Projects (My Portfolio)
        </button>
      </div>

      {/* RENDER ACTIVE TAB */}
      {activeTab === "classroom" ? (
        // ========================================================
        // TAB 1: CLASSROOM PROJECTS VIEW
        // ========================================================
        <div className="space-y-6">
          {/* Analytics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <AnalyticsCard
              title="Assigned Projects"
              value={classStats.total}
              icon={<ClipboardList size={28} />}
              color="blue"
            />
            <AnalyticsCard
              title="Work Submitted"
              value={classStats.submitted}
              icon={<FileText size={28} />}
              color="purple"
            />
            <AnalyticsCard
              title="Evaluated"
              value={classStats.evaluated}
              icon={<CheckCircle size={28} />}
              color="green"
            />
          </div>

          {classError && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center justify-between">
              <span className="text-sm font-semibold">{classError}</span>
            </div>
          )}

          {/* Classroom Projects List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isClassLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="card animate-pulse h-48 bg-slate-100 rounded-2xl" />
              ))
            ) : classroomAssignments.length === 0 ? (
              <div className="col-span-full text-center py-16 border-2 border-dashed border-slate-100 rounded-2xl bg-white">
                <FileText size={48} className="mx-auto text-slate-300 mb-2" />
                <p className="text-slate-500 text-sm font-bold">No classroom project assignments registered for your batch.</p>
              </div>
            ) : (
              classroomAssignments.map((ass) => {
                const submission = classroomSubmissions[ass.id];
                const isOverdue = new Date(ass.dueDate) < new Date();
                const grade = submission && getGrade(submission.marks);

                return (
                  <div key={ass.id} className="bg-white border border-slate-150 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black px-2 py-0.5 bg-slate-100 text-slate-700 rounded uppercase">
                          Class Project
                        </span>
                        {submission ? (
                          <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded ${
                            submission.status === "Graded" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-purple-55 text-purple-700 border border-purple-100"
                          }`}>
                            {submission.status === "Graded" ? "Graded" : "Submitted"}
                          </span>
                        ) : isOverdue ? (
                          <span className="text-[9px] font-extrabold bg-red-50 text-red-700 border border-red-100 px-2 py-0.5 rounded">Overdue</span>
                        ) : (
                          <span className="text-[9px] font-extrabold bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded">Pending</span>
                        )}
                      </div>

                      <h3 className="text-lg font-black text-slate-800 tracking-tight leading-snug">{ass.title}</h3>
                      <p className="text-xs text-slate-500 font-semibold line-clamp-3 leading-relaxed">{ass.description}</p>
                      
                      {ass.instructions && (
                        <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-100 text-[11px] font-bold text-slate-600">
                          <span className="text-slate-400 block mb-0.5">Instructions:</span>
                          {ass.instructions}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-4 space-y-3.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-gray-400">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          <span>Due: {formatDate(ass.dueDate)}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Percent size={12} />
                          <span>Max: {ass.maxMarks}</span>
                        </span>
                      </div>

                      {submission && submission.status === "Graded" && (
                        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3.5 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-emerald-800 font-extrabold block">Marks Obtained</span>
                            <span className="text-md font-black text-emerald-950">{submission.marks} <span className="text-xs font-normal text-emerald-800">/ {ass.maxMarks}</span></span>
                          </div>
                          {grade && (
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-black ${grade.color}`}>
                              Grade {grade.grade}
                            </span>
                          )}
                        </div>
                      )}

                      {submission?.feedback && (
                        <p className="text-[11px] italic font-semibold text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          Trainer feedback: "{submission.feedback}"
                        </p>
                      )}

                      <button
                        onClick={() => handleClassSubmitClick(ass)}
                        className={`w-full py-2.5 font-extrabold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-1.5 ${
                          submission 
                            ? "bg-slate-100 hover:bg-slate-200 text-slate-700" 
                            : "bg-indigo-650 hover:bg-indigo-700 text-white"
                        }`}
                      >
                        <Upload size={14} />
                        <span>{submission ? "Update Submission" : "Submit Classroom Work"}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        // ========================================================
        // TAB 2: INDEPENDENT PROJECTS VIEW
        // ========================================================
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <AnalyticsCard
              title="Portfolio Projects"
              value={indepStats.total}
              icon={<FileText size={28} />}
              color="blue"
            />
            <AnalyticsCard
              title="Submissions"
              value={indepStats.submitted}
              icon={<FileText size={28} />}
              color="purple"
            />
            <AnalyticsCard
              title="Evaluated"
              value={indepStats.evaluated}
              icon={<CheckCircle size={28} />}
              color="green"
            />
          </div>

          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-800">Independent Submissions</h2>
            <button
              onClick={() => setIsIndepModalOpen(true)}
              className="btn-primary flex items-center gap-2 bg-indigo-650 text-white"
            >
              <Plus size={18} />
              Submit Custom Project
            </button>
          </div>

          {indepError && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center justify-between">
              <span className="text-sm font-semibold">{indepError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isIndepLoading && indepProjects.length === 0 ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="card animate-pulse h-48 bg-slate-100 rounded-2xl" />
              ))
            ) : indepProjects.length === 0 ? (
              <div className="col-span-full text-center py-16 border-2 border-dashed border-slate-100 rounded-2xl bg-white">
                <Code size={48} className="mx-auto text-slate-300 mb-2" />
                <p className="text-slate-500 text-sm font-bold">No custom portfolio projects submitted yet.</p>
              </div>
            ) : (
              indepProjects.map((project) => {
                const grade = getGrade(project.marks);
                return (
                  <div key={project.id} className="bg-white border border-slate-150 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black px-2 py-0.5 bg-slate-100 text-slate-700 rounded uppercase">
                          {project.technology || "Custom Project"}
                        </span>
                        {getStatusBadge(project.status)}
                      </div>
                      <h3 className="text-lg font-black text-slate-800 tracking-tight">{project.title}</h3>
                      <p className="text-xs text-slate-500 font-semibold line-clamp-3 leading-relaxed">{project.description}</p>
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-4 space-y-3">
                      {project.status === "EVALUATED" && (
                        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3 flex items-center justify-between">
                          <div>
                            <span className="text-[9px] text-emerald-800 font-extrabold block">Evaluated Score</span>
                            <span className="text-sm font-black text-emerald-950">{project.marks} / 100</span>
                          </div>
                          {grade && (
                            <span className={`px-2 py-0.5 rounded text-xs font-black ${grade.color}`}>
                              Grade {grade.grade}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex gap-2">
                        {project.githubUrl && (
                          <a href={project.githubUrl} target="_blank" rel="noreferrer" className="flex-1 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-center text-xs font-bold rounded-xl transition flex items-center justify-center gap-1">
                            <Github size={14} /> Repository
                          </a>
                        )}
                        {project.liveUrl && (
                          <a href={project.liveUrl} target="_blank" rel="noreferrer" className="flex-1 py-2 bg-indigo-650 hover:bg-indigo-700 text-white text-center text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 shadow-sm">
                            <ExternalLink size={14} /> Live Demo
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ========================================================
      // MODAL 1: SUBMIT CLASSROOM PROJECT WORK
      // ======================================================== */}
      {isSubmitModalOpen && submittingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-md font-black text-slate-800 tracking-tight flex items-center gap-1.5">
                <Upload size={18} className="text-indigo-650" />
                <span>Submit Classroom Project Work</span>
              </h3>
              <button onClick={() => setIsSubmitModalOpen(false)} className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition">
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleClassSubmit} className="space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-500">Project Title</p>
                <p className="text-xs font-black text-slate-800">{submittingAssignment.title}</p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">GitHub Code Repository URL *</label>
                <input
                  type="url"
                  required
                  placeholder="https://github.com/your-username/your-repo"
                  value={classSubmitForm.submissionUrl}
                  onChange={(e) => setClassSubmitForm({ ...classSubmitForm, submissionUrl: e.target.value })}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-650 bg-slate-50/50"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button type="button" onClick={() => setIsSubmitModalOpen(false)} className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl transition">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition">
                  Submit Work
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
      // MODAL 2: SUBMIT INDEPENDENT PROJECT
      // ======================================================== */}
      {isIndepModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-md font-black text-slate-800 tracking-tight flex items-center gap-2">
                <Plus className="text-indigo-650" size={18} />
                <span>Submit Custom Project Details</span>
              </h3>
              <button onClick={() => setIsIndepModalOpen(false)} className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition">
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleIndepSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Project Title *</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={indepFormData.title}
                  onChange={handleIndepInputChange}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none bg-slate-50/50"
                  placeholder="Enter project title"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Description</label>
                <textarea
                  name="description"
                  rows={3}
                  value={indepFormData.description}
                  onChange={handleIndepInputChange}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none bg-slate-50/50 resize-none"
                  placeholder="Provide a detailed description of the custom project..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Technology Stack</label>
                  <input
                    type="text"
                    name="technology"
                    value={indepFormData.technology}
                    onChange={handleIndepInputChange}
                    className="w-full px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none bg-slate-50/50"
                    placeholder="e.g. Next.js, Node.js, Prisma"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">GitHub URL</label>
                  <input
                    type="url"
                    name="githubUrl"
                    value={indepFormData.githubUrl}
                    onChange={handleIndepInputChange}
                    className="w-full px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none bg-slate-50/50"
                    placeholder="https://github.com/username/project"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Live Demo URL</label>
                  <input
                    type="url"
                    name="liveUrl"
                    value={indepFormData.liveUrl}
                    onChange={handleIndepInputChange}
                    className="w-full px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl outline-none bg-slate-50/50"
                    placeholder="https://project.vercel.app"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button type="button" onClick={() => setIsIndepModalOpen(false)} className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl transition">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition" disabled={isIndepSubmitting}>
                  Submit Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
