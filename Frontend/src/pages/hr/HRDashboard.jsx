import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  X,
  Sparkles,
  Search,
  Plus,
  Clock,
  FileText,
  IndianRupee,
  UserCheck,
  ArrowUpRight,
  GraduationCap,
  Users,
  ShieldCheck,
  Mail,
  Send,
  Phone,
  AlertCircle,
  Volume2
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import useStudentStore from "@/store/studentStore";
import useBatchStore from "@/store/batchStore";
import useFeeStore from "@/store/feeStore";

export default function HRDashboard() {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [activeCommTab, setActiveCommTab] = useState("emails");
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);

  const { user } = useAuthStore();
  const { students: storeStudents, fetchStudents, updateStudentStatus } = useStudentStore();
  const { batches: storeBatches, fetchBatches } = useBatchStore();
  const { fees: storeFees } = useFeeStore();

  // Form state for adding new student
  const [newStudent, setNewStudent] = useState({
    name: "",
    course: "Full Stack Web Development (MERN)",
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
    status: "Pending",
  });

  // Mock Student Applications List
  const [applications, setApplications] = useState([
    {
      id: 1,
      name: "Aarav Sharma",
      course: "Full Stack Web Development (MERN)",
      date: "Jun 16, 2026",
      status: "Pending",
      photo: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    },
    {
      id: 2,
      name: "Sneha Patel",
      course: "Data Science & Machine Learning",
      date: "Jun 15, 2026",
      status: "Verified",
      photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    },
    {
      id: 3,
      name: "Rohan Das",
      course: "UI/UX Design Masterclass",
      date: "Jun 14, 2026",
      status: "Pending",
      photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    },
    {
      id: 4,
      name: "Priya Nair",
      course: "Full Stack Web Development (MERN)",
      date: "Jun 12, 2026",
      status: "Approved",
      photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    },
  ]);

  // Document Verification Queue State
  const [documentsQueue, setDocumentsQueue] = useState([
    {
      id: 101,
      studentName: "Devendra Verma",
      aadhaar: "Verified",
      resume: "Pending",
      collegeId: "Verified",
      marksheet: "Pending",
      overallStatus: "Under Verification",
    },
    {
      id: 102,
      studentName: "Ananya Iyer",
      aadhaar: "Verified",
      resume: "Verified",
      collegeId: "Pending",
      marksheet: "Verified",
      overallStatus: "Under Verification",
    },
    {
      id: 103,
      studentName: "Kabir Mehta",
      aadhaar: "Pending",
      resume: "Pending",
      collegeId: "Pending",
      marksheet: "Pending",
      overallStatus: "Pending Docs",
    },
  ]);

  // Fee collection list
  const [feePayments, setFeePayments] = useState([
    { id: 201, studentName: "Aditya Roy", amount: "₹15,000", status: "Pending", due: "Due in 3 days" },
    { id: 202, studentName: "Meera Sen", amount: "₹20,000", status: "Recently Paid", due: "Paid Today" },
    { id: 203, studentName: "Varun Malhotra", amount: "₹12,500", status: "Pending", due: "Due in 5 days" },
    { id: 204, studentName: "Riya Kapoor", amount: "₹18,000", status: "Due This Week", due: "Due Tomorrow" },
  ]);

  // Tasks Checklist
  const [tasks, setTasks] = useState([
    { id: 1, text: "Verify Devendra Verma's Resume", completed: false },
    { id: 2, text: "Approve Sneha Patel's MERN Admission", completed: false },
    { id: 3, text: "Assign Batch to Priya Nair", completed: true },
    { id: 4, text: "Generate Student ID for Rohan Das", completed: false },
    { id: 5, text: "Follow-up Aditya Roy's Pending Fees", completed: false },
  ]);

  // Metrics (computed from state)
  const newEnrollmentsToday = 8;
  const studentsUnderVerification = documentsQueue.length;
  const pendingDocsCount = documentsQueue.reduce(
    (acc, curr) =>
      acc +
      (curr.aadhaar === "Pending" ? 1 : 0) +
      (curr.resume === "Pending" ? 1 : 0) +
      (curr.collegeId === "Pending" ? 1 : 0) +
      (curr.marksheet === "Pending" ? 1 : 0),
    0
  );
  const pendingFeesCount = feePayments.filter((f) => f.status !== "Recently Paid").length;
  const enrolledCount = applications.filter((a) => a.status === "Approved").length + 42;
  const admissionRequestsCount = applications.filter((a) => a.status === "Pending").length;

  useEffect(() => {
    setMounted(true);
    const loadHRData = async () => {
      try {
        await fetchStudents(1);
        await fetchBatches(1);
      } catch (err) {
        console.warn("Backend fetch failed, using fallback:", err);
      }
    };
    loadHRData();
  }, []);

  // Sync store students to applications & document queue
  useEffect(() => {
    if (storeStudents && storeStudents.length > 0) {
      const mappedApplications = storeStudents.map((st) => ({
        id: st.id || st._id,
        name: st.fullName || st.name || "Student",
        course: st.course?.name || "Offline Training Program",
        date: st.createdAt ? new Date(st.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "Jun 16, 2026",
        status: st.status || "Pending",
        photo: st.photo || "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
      }));
      setApplications(mappedApplications);

      const docQueue = storeStudents
        .filter(st => st.status !== "Approved")
        .slice(0, 5)
        .map(st => ({
          id: st.id || st._id,
          studentName: st.fullName || st.name || "Student",
          aadhaar: st.aadhaarVerified ? "Verified" : "Pending",
          resume: st.resumeUploaded ? "Verified" : "Pending",
          collegeId: st.collegeIdVerified ? "Verified" : "Pending",
          marksheet: st.marksheetVerified ? "Verified" : "Pending",
          overallStatus: st.status === "Verified" ? "Verified" : "Under Verification"
        }));
      if (docQueue.length > 0) {
        setDocumentsQueue(docQueue);
      }
    }
  }, [storeStudents]);

  // Sync store fees
  useEffect(() => {
    if (storeFees && storeFees.length > 0) {
      const mappedFees = storeFees.slice(0, 5).map(f => ({
        id: f.id || f._id,
        studentName: f.student?.fullName || "Student",
        amount: `₹${f.amount?.toLocaleString() || "15,000"}`,
        status: f.status === "PAID" ? "Recently Paid" : "Pending",
        due: f.dueDate ? `Due ${new Date(f.dueDate).toLocaleDateString()}` : "Due in 3 days"
      }));
      setFeePayments(mappedFees);
    }
  }, [storeFees]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3500);
  };

  const handleQuickApprove = (id, name) => {
    setApplications(
      applications.map((app) => (app.id === id ? { ...app, status: "Approved" } : app))
    );
    triggerToast(`Application for ${name} has been approved successfully! 🎉`);
  };

  const handleVerifyDocument = (studentId, docName) => {
    setDocumentsQueue(
      documentsQueue.map((item) => {
        if (item.id === studentId) {
          const updated = { ...item, [docName]: "Verified" };
          // If all verified, change overallStatus
          const docs = ["aadhaar", "resume", "collegeId", "marksheet"];
          const allVerified = docs.every((doc) => updated[doc] === "Verified");
          if (allVerified) {
            updated.overallStatus = "Fully Verified";
          }
          return updated;
        }
        return item;
      })
    );
    triggerToast(`Document '${docName.toUpperCase()}' has been verified! Checkmark applied.`);
  };

  const handleSendReminder = (studentName) => {
    triggerToast(`Payment reminder notification sent to ${studentName} via Email & WhatsApp! 📩`);
  };

  const handleToggleTask = (id) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    if (!newStudent.name) return;
    const added = {
      id: Date.now(),
      ...newStudent,
    };
    setApplications([added, ...applications]);
    setShowAddStudentModal(false);
    setNewStudent({
      name: "",
      course: "Full Stack Web Development (MERN)",
      photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
      date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
      status: "Pending",
    });
    triggerToast(`New student ${added.name} added to the admission pipeline!`);
  };

  const filteredApplications = applications.filter((app) => {
    const query = searchQuery.toLowerCase();
    return app.name.toLowerCase().includes(query) || app.course.toLowerCase().includes(query);
  });

  if (!mounted) return null;

  return (
    <div className="space-y-8 pb-12 bg-gray-50/50 min-h-screen text-gray-800 antialiased relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-white/90 backdrop-blur-md border border-emerald-100 shadow-xl px-5 py-3.5 rounded-2xl animate-bounce">
          <div className="p-1.5 bg-emerald-50 rounded-full text-emerald-600">
            <CheckCircle2 size={18} />
          </div>
          <p className="text-xs font-bold text-gray-850">{toastMessage}</p>
        </div>
      )}

      {/* Add Student Mockup Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-150 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gradient-to-r from-pink-50 to-indigo-50/60">
              <h3 className="text-base font-black text-gray-900 flex items-center gap-2">
                <Sparkles size={16} className="text-pink-500" />
                Add New Student Enrollment
              </h3>
              <button 
                onClick={() => setShowAddStudentModal(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition"
              >
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleAddStudent} className="p-6 space-y-4">
              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Student Full Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Priyanshu Ranjan"
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition"
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Course Selection</label>
                <select 
                  className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition bg-white"
                  value={newStudent.course}
                  onChange={(e) => setNewStudent({ ...newStudent, course: e.target.value })}
                >
                  <option>Full Stack Web Development (MERN)</option>
                  <option>Data Science & Machine Learning</option>
                  <option>UI/UX Design Masterclass</option>
                  <option>Cybersecurity Essentials</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Initial Status</label>
                  <select 
                    className="w-full text-xs font-semibold px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition bg-white"
                    value={newStudent.status}
                    onChange={(e) => setNewStudent({ ...newStudent, status: e.target.value })}
                  >
                    <option>Pending</option>
                    <option>Verified</option>
                    <option>Approved</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 font-bold block uppercase leading-none mb-2">Profile Image</label>
                  <div className="flex items-center gap-3 py-1">
                    <img 
                      src={newStudent.photo} 
                      className="w-8 h-8 rounded-full border shadow-sm"
                      alt="avatar"
                    />
                    <span className="text-[9px] text-indigo-500 font-bold">Auto-generated</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-50 pt-4 mt-6 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-4 py-2.5 bg-gray-55 hover:bg-gray-100 rounded-xl text-xs font-bold text-gray-500 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-95 text-white font-extrabold text-xs rounded-xl shadow-lg transition"
                >
                  Add Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Welcome Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-pink-100/60 via-yellow-100/40 to-indigo-100/50 p-6 md:p-8 border border-white/60 shadow-sm backdrop-blur-md">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 text-[10px] font-bold text-pink-600 border border-pink-100/40 shadow-sm uppercase tracking-wider mb-3.5">
              <Sparkles size={11} className="animate-pulse" />
              HR Portal Active
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
              Good Morning, {user?.fullName || user?.name || "HR Manager"} 👋
            </h1>
            <p className="mt-2 text-xs md:text-sm font-semibold text-gray-600 leading-relaxed">
              Manage admissions, onboarding, and student coordination efficiently.
            </p>
          </div>
          
          {/* Quick Search */}
          <div className="w-full md:w-72 relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search students or courses..."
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

      {/* Top 6 Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
        {/* Card 1: New Enrollments Today */}
        <div className="bg-white/80 backdrop-blur-md border border-pink-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-pink-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-115" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Enrollments Today</span>
            <div className="p-2 bg-pink-50 rounded-xl text-pink-600">
              <Plus size={14} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">{newEnrollmentsToday}</h3>
            <p className="text-[9px] text-gray-500 font-bold mt-2 flex items-center gap-1">
              <span className="text-emerald-500">↑ 15%</span> vs yesterday
            </p>
          </div>
        </div>

        {/* Card 2: Students Under Verification */}
        <div className="bg-white/80 backdrop-blur-md border border-purple-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-115" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Under Verification</span>
            <div className="p-2 bg-purple-50 rounded-xl text-purple-600">
              <Clock size={14} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">{studentsUnderVerification}</h3>
            <p className="text-[9px] text-gray-500 font-bold mt-2">
              Queue active • 3 items fast track
            </p>
          </div>
        </div>

        {/* Card 3: Documents Pending */}
        <div className="bg-white/80 backdrop-blur-md border border-yellow-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-115" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Docs Pending</span>
            <div className="p-2 bg-yellow-50 rounded-xl text-yellow-600">
              <FileText size={14} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">{pendingDocsCount}</h3>
            <p className="text-[9px] text-rose-500 font-bold mt-2 flex items-center gap-1">
              <AlertCircle size={10} /> Action required
            </p>
          </div>
        </div>

        {/* Card 4: Fees Pending Collection */}
        <div className="bg-white/80 backdrop-blur-md border border-rose-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-115" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Fees Pending</span>
            <div className="p-2 bg-rose-50 rounded-xl text-rose-600">
              <IndianRupee size={14} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">{pendingFeesCount}</h3>
            <p className="text-[9px] text-gray-500 font-bold mt-2">
              Next trigger: 10:00 AM
            </p>
          </div>
        </div>

        {/* Card 5: Students Successfully Enrolled */}
        <div className="bg-white/80 backdrop-blur-md border border-emerald-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-115" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Total Enrolled</span>
            <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
              <UserCheck size={14} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">{enrolledCount}</h3>
            <p className="text-[9px] text-gray-500 font-bold mt-2">
              Active in batches
            </p>
          </div>
        </div>

        {/* Card 6: New Admission Requests */}
        <div className="bg-white/80 backdrop-blur-md border border-indigo-100/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/40 rounded-bl-full transition-transform duration-300 group-hover:scale-115" />
          <div className="flex justify-between items-start mb-3 relative z-10">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Admission Requests</span>
            <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
              <Plus size={14} />
            </div>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 leading-none">{admissionRequestsCount}</h3>
            <p className="text-[9px] text-indigo-500 font-bold mt-2">
              Pending review
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns (Span 2) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Recent Admission Applications Table */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900">Recent Student Applications</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">Review, approve, and track new applicant status.</p>
              </div>
              <button 
                onClick={() => setShowAddStudentModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-pink-500 hover:bg-pink-600 text-white font-extrabold text-[10px] rounded-xl shadow-sm transition"
              >
                <Plus size={12} />
                Add Student
              </button>
            </div>

            {/* Responsive Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-[10px] text-gray-400 font-black uppercase tracking-wider">
                    <th className="pb-3 pl-2">Student</th>
                    <th className="pb-3">Applied Course</th>
                    <th className="pb-3">Applied Date</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 pr-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredApplications.length > 0 ? (
                    filteredApplications.map((app) => (
                      <tr key={app.id} className="hover:bg-gray-50/50 transition duration-200">
                        <td className="py-3.5 pl-2 flex items-center gap-3">
                          <img 
                            src={app.photo} 
                            alt={app.name} 
                            className="w-8 h-8 rounded-full object-cover border border-gray-100 shadow-sm"
                          />
                          <span className="text-xs font-bold text-gray-800">{app.name}</span>
                        </td>
                        <td className="py-3.5 text-xs font-semibold text-gray-600">{app.course}</td>
                        <td className="py-3.5 text-xs font-bold text-gray-450">{app.date}</td>
                        <td className="py-3.5">
                          <span className={`px-2.5 py-1 rounded-full text-[9px] font-black border uppercase ${
                            app.status === "Approved" 
                              ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                              : app.status === "Verified" 
                                ? "bg-indigo-50 text-indigo-600 border-indigo-100" 
                                : "bg-yellow-50 text-yellow-600 border-yellow-100"
                          }`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="py-3.5 pr-2 text-right">
                          {app.status !== "Approved" ? (
                            <button 
                              onClick={() => handleQuickApprove(app.id, app.name)}
                              className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-[10px] font-extrabold text-indigo-600 rounded-lg border border-indigo-100/50 transition duration-150"
                            >
                              Approve
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-extrabold pr-2">
                              <Check size={12} className="stroke-[3]" />
                              Approved
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-6 text-center text-xs text-gray-400 font-semibold">
                        No applications found matching search query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Document Verification Queue Section */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-2">Document Verification Queue</h3>
            <p className="text-[10px] text-gray-400 font-semibold mb-6">Review upload checklist. Tap labels to approve instantly.</p>
            
            <div className="space-y-4">
              {documentsQueue.map((item) => (
                <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-50/60 rounded-2xl border border-gray-100/60 hover:bg-gray-50 transition duration-200 gap-4">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-gray-800">{item.studentName}</h4>
                    <span className="inline-flex items-center gap-1.5 text-[9px] font-black uppercase text-purple-500">
                      <Clock size={10} />
                      {item.overallStatus}
                    </span>
                  </div>

                  {/* Document pills grid */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Aadhaar */}
                    <button 
                      onClick={() => item.aadhaar !== "Verified" && handleVerifyDocument(item.id, "aadhaar")}
                      className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase border transition ${
                        item.aadhaar === "Verified" 
                          ? "bg-emerald-50 text-emerald-600 border-emerald-100 cursor-default" 
                          : "bg-white text-gray-400 border-gray-150 hover:border-pink-300 hover:text-pink-500"
                      }`}
                    >
                      Aadhaar: {item.aadhaar}
                    </button>

                    {/* Resume */}
                    <button 
                      onClick={() => item.resume !== "Verified" && handleVerifyDocument(item.id, "resume")}
                      className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase border transition ${
                        item.resume === "Verified" 
                          ? "bg-emerald-50 text-emerald-600 border-emerald-100 cursor-default" 
                          : "bg-white text-gray-400 border-gray-150 hover:border-pink-300 hover:text-pink-500"
                      }`}
                    >
                      Resume: {item.resume}
                    </button>

                    {/* College ID */}
                    <button 
                      onClick={() => item.collegeId !== "Verified" && handleVerifyDocument(item.id, "collegeId")}
                      className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase border transition ${
                        item.collegeId === "Verified" 
                          ? "bg-emerald-50 text-emerald-600 border-emerald-100 cursor-default" 
                          : "bg-white text-gray-400 border-gray-150 hover:border-pink-300 hover:text-pink-500"
                      }`}
                    >
                      College ID: {item.collegeId}
                    </button>

                    {/* Marksheet */}
                    <button 
                      onClick={() => item.marksheet !== "Verified" && handleVerifyDocument(item.id, "marksheet")}
                      className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase border transition ${
                        item.marksheet === "Verified" 
                          ? "bg-emerald-50 text-emerald-600 border-emerald-100 cursor-default" 
                          : "bg-white text-gray-400 border-gray-150 hover:border-pink-300 hover:text-pink-500"
                      }`}
                    >
                      Marksheet: {item.marksheet}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fee Collection & Communication Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Fee Collection Status */}
            <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center justify-between">
                  <span>Fee Collection Status</span>
                  <span className="px-2 py-0.5 rounded bg-rose-50 text-[9px] font-black text-rose-500 border border-rose-100">
                    Cycle Active
                  </span>
                </h3>
                
                <div className="space-y-3.5">
                  {feePayments.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50/75 rounded-2xl border border-gray-100/50 hover:bg-gray-50 transition">
                      <div>
                        <h4 className="text-xs font-bold text-gray-800 leading-tight">{payment.studentName}</h4>
                        <span className="text-[9px] text-gray-400 font-bold block mt-0.5">{payment.due}</span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-extrabold text-gray-900">{payment.amount}</span>
                        {payment.status === "Recently Paid" ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[8px] font-black text-emerald-600 border border-emerald-100">
                            Paid
                          </span>
                        ) : (
                          <button 
                            onClick={() => handleSendReminder(payment.studentName)}
                            title="Send payment reminder notification"
                            className="p-1.5 bg-rose-50 rounded-lg text-rose-500 border border-rose-100/50 hover:bg-rose-100 transition"
                          >
                            <Send size={11} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Communication Panel */}
            <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900 mb-3">Communication Panel</h3>
                
                {/* Tab selections */}
                <div className="flex border-b border-gray-100 mb-4">
                  <button 
                    onClick={() => setActiveCommTab("emails")}
                    className={`flex-1 pb-2 text-center text-[10px] font-black uppercase transition-all ${
                      activeCommTab === "emails" ? "border-b-2 border-pink-500 text-pink-500" : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    Emails
                  </button>
                  <button 
                    onClick={() => setActiveCommTab("whatsapp")}
                    className={`flex-1 pb-2 text-center text-[10px] font-black uppercase transition-all ${
                      activeCommTab === "whatsapp" ? "border-b-2 border-pink-500 text-pink-500" : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    WhatsApp
                  </button>
                  <button 
                    onClick={() => setActiveCommTab("queries")}
                    className={`flex-1 pb-2 text-center text-[10px] font-black uppercase transition-all ${
                      activeCommTab === "queries" ? "border-b-2 border-pink-500 text-pink-500" : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    Queries
                  </button>
                </div>

                <div className="space-y-3.5">
                  {activeCommTab === "emails" && (
                    <>
                      <div className="p-3 bg-indigo-50/40 rounded-2xl border border-indigo-100/20">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-black text-indigo-600">Onboarding Info</span>
                          <span className="text-[8px] text-gray-400 font-bold">1h ago</span>
                        </div>
                        <p className="text-[10px] text-gray-500 leading-normal">Welcome email sent to Priya Nair with workspace access links.</p>
                      </div>
                      <div className="p-3 bg-gray-50/70 rounded-2xl border border-gray-100/50">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-bold text-gray-800">Doc Resubmission</span>
                          <span className="text-[8px] text-gray-400 font-bold">Yesterday</span>
                        </div>
                        <p className="text-[10px] text-gray-500 leading-normal">Requested Kabir Mehta to re-upload high resolution Marksheet scans.</p>
                      </div>
                    </>
                  )}

                  {activeCommTab === "whatsapp" && (
                    <>
                      <div className="p-3 bg-emerald-50/40 rounded-2xl border border-emerald-100/20">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-black text-emerald-600 flex items-center gap-1">
                            <Phone size={10} /> WhatsApp Notification
                          </span>
                          <span className="text-[8px] text-gray-400 font-bold">30m ago</span>
                        </div>
                        <p className="text-[10px] text-gray-500 leading-normal">Batch MERN_FS_06 starting notification dispatched to 12 students.</p>
                      </div>
                      <div className="p-3 bg-gray-50/70 rounded-2xl border border-gray-100/50">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-bold text-gray-850">Verification Alert</span>
                          <span className="text-[8px] text-gray-400 font-bold">3h ago</span>
                        </div>
                        <p className="text-[10px] text-gray-500 leading-normal">Automated reminder sent to Devendra Verma to verify pending files.</p>
                      </div>
                    </>
                  )}

                  {activeCommTab === "queries" && (
                    <>
                      <div className="p-3 bg-yellow-50/40 rounded-2xl border border-yellow-100/30">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-black text-yellow-600">Amit Verma • Student Query</span>
                          <span className="text-[8px] text-gray-400 font-bold">Just Now</span>
                        </div>
                        <p className="text-[10px] text-gray-500 leading-normal">"When will my student ID card be generated for offline lab access?"</p>
                        <button className="text-[9px] font-black text-indigo-500 mt-2 hover:underline">Reply Query</button>
                      </div>
                      <div className="p-3 bg-gray-50/70 rounded-2xl border border-gray-100/50">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-bold text-gray-800">Shreya Gupta • Admission Query</span>
                          <span className="text-[8px] text-gray-400 font-bold">2d ago</span>
                        </div>
                        <p className="text-[10px] text-gray-500 leading-normal">Inquired about installment options for Full Stack Web Dev course.</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Right Sidebar Columns (Span 1) */}
        <div className="space-y-8">
          
          {/* Quick Actions Panel */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-4">Quick Actions</h3>
            
            <div className="grid grid-cols-2 gap-3.5">
              {/* Add New Student */}
              <button 
                onClick={() => setShowAddStudentModal(true)}
                className="flex flex-col items-start p-3 bg-pink-50/40 hover:bg-pink-50 border border-pink-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-pink-500 shadow-sm mb-3">
                  <Plus size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 flex items-center gap-1 group-hover:text-pink-600 transition">
                  Add Student
                  <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition" />
                </span>
              </button>

              {/* Verify Documents */}
              <button 
                onClick={() => triggerToast("Directing to Document Verification pipeline... 📑")}
                className="flex flex-col items-start p-3 bg-purple-50/40 hover:bg-purple-50 border border-purple-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-purple-500 shadow-sm mb-3">
                  <FileText size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 flex items-center gap-1 group-hover:text-purple-600 transition">
                  Verify Docs
                  <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition" />
                </span>
              </button>

              {/* Assign Course */}
              <button 
                onClick={() => triggerToast("Opening Course Allocation panel... 📚")}
                className="flex flex-col items-start p-3 bg-yellow-50/40 hover:bg-yellow-50 border border-yellow-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-yellow-500 shadow-sm mb-3">
                  <GraduationCap size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 flex items-center gap-1 group-hover:text-yellow-600 transition">
                  Assign Course
                  <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition" />
                </span>
              </button>

              {/* Assign Batch */}
              <button 
                onClick={() => triggerToast("Opening Batch Allocation dashboard... 👥")}
                className="flex flex-col items-start p-3 bg-indigo-50/40 hover:bg-indigo-50 border border-indigo-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-indigo-500 shadow-sm mb-3">
                  <Users size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 flex items-center gap-1 group-hover:text-indigo-600 transition">
                  Assign Batch
                  <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition" />
                </span>
              </button>

              {/* Collect Fee */}
              <button 
                onClick={() => triggerToast("Loading invoice billing dashboard... 💳")}
                className="flex flex-col items-start p-3 bg-emerald-50/40 hover:bg-emerald-50 border border-emerald-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-emerald-500 shadow-sm mb-3">
                  <IndianRupee size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 flex items-center gap-1 group-hover:text-emerald-600 transition">
                  Collect Fee
                  <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition" />
                </span>
              </button>

              {/* Generate Student ID */}
              <button 
                onClick={() => triggerToast("Student RFID Badge ID successfully generated and queued for printing! 🪪")}
                className="flex flex-col items-start p-3 bg-rose-50/40 hover:bg-rose-50 border border-rose-100/30 rounded-2xl transition duration-200 text-left group"
              >
                <div className="p-2 bg-white rounded-xl text-rose-500 shadow-sm mb-3">
                  <ShieldCheck size={16} />
                </div>
                <span className="text-[11px] font-black text-gray-800 flex items-center gap-1 group-hover:text-rose-600 transition">
                  Generate ID
                  <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition" />
                </span>
              </button>
            </div>
            
            {/* Full width bottom action */}
            <button 
              onClick={() => triggerToast("Welcome email dispatch process triggered for all new admission intakes. 📨")}
              className="w-full mt-4 flex items-center justify-center gap-2 p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
            >
              <Mail size={14} />
              Send Welcome Email
            </button>
          </div>

          {/* Today's Schedule */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-5 flex items-center justify-between">
              <span>Today's Schedule</span>
              <span className="px-2 py-0.5 rounded bg-pink-50 text-[9px] font-black text-pink-500 border border-pink-100">
                17 Jun
              </span>
            </h3>

            <div className="space-y-5 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[1.5px] before:bg-gray-100">
              
              {/* Event 1 */}
              <div className="relative pl-7 group">
                <div className="absolute left-1.5 top-1.5 w-3.5 h-3.5 rounded-full bg-pink-500 border-2 border-white shadow-sm ring-4 ring-pink-50 transition group-hover:scale-110" />
                <div className="space-y-1">
                  <span className="text-[9px] text-pink-600 font-black tracking-wider uppercase bg-pink-50 px-1.5 py-0.5 rounded">
                    09:30 AM - 10:30 AM
                  </span>
                  <h4 className="text-xs font-black text-gray-800 leading-tight">Student Interviews</h4>
                  <p className="text-[10px] text-gray-400 font-bold">
                    Reviewing MERN stack applications.
                  </p>
                </div>
              </div>

              {/* Event 2 */}
              <div className="relative pl-7 group">
                <div className="absolute left-2.5 top-1.5 w-1.5 h-1.5 rounded-full bg-gray-400 border border-white shadow-sm transition group-hover:scale-110" />
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">11:00 AM - 12:00 PM</span>
                  <h4 className="text-xs font-bold text-gray-700 leading-tight">Admission Meetings</h4>
                  <p className="text-[10px] text-gray-400 font-bold">
                    Briefing on fee structure adjustments.
                  </p>
                </div>
              </div>

              {/* Event 3 */}
              <div className="relative pl-7 group">
                <div className="absolute left-2.5 top-1.5 w-1.5 h-1.5 rounded-full bg-gray-400 border border-white shadow-sm transition group-hover:scale-110" />
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">02:30 PM - 03:30 PM</span>
                  <h4 className="text-xs font-bold text-gray-700 leading-tight">Document Verification</h4>
                  <p className="text-[10px] text-gray-400 font-bold">
                    Cross verifying educational certificates.
                  </p>
                </div>
              </div>

              {/* Event 4 */}
              <div className="relative pl-7 group">
                <div className="absolute left-2.5 top-1.5 w-1.5 h-1.5 rounded-full bg-gray-400 border border-white shadow-sm transition group-hover:scale-110" />
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">04:00 PM - 05:00 PM</span>
                  <h4 className="text-xs font-bold text-gray-700 leading-tight">HR Follow-up Calls</h4>
                  <p className="text-[10px] text-gray-400 font-bold">
                    Cold calls to pending admission query list.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Pending Tasks Checklist */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center justify-between">
              <span>Pending Tasks</span>
              <span className="text-[10px] text-gray-400 font-bold">
                {tasks.filter((t) => !t.completed).length} items remaining
              </span>
            </h3>

            <div className="space-y-3">
              {tasks.map((task) => (
                <label 
                  key={task.id} 
                  className={`flex items-start gap-3 p-3 rounded-2xl border transition duration-150 cursor-pointer ${
                    task.completed 
                      ? "bg-gray-50 border-gray-100 opacity-60" 
                      : "bg-white border-gray-100 hover:border-pink-200"
                  }`}
                >
                  <input 
                    type="checkbox" 
                    checked={task.completed}
                    onChange={() => handleToggleTask(task.id)}
                    className="mt-0.5 h-4 w-4 rounded-md border-gray-300 text-pink-500 focus:ring-pink-500/20 cursor-pointer"
                  />
                  <span className={`text-xs font-semibold text-gray-705 ${task.completed ? "line-through text-gray-400" : ""}`}>
                    {task.text}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Recent Activities */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-4">Recent Activities</h3>
            
            <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[1.5px] before:bg-gray-100">
              {/* Act 1 */}
              <div className="relative pl-7">
                <div className="absolute left-2.5 top-1.5 w-1.5 h-1.5 rounded-full bg-pink-500 border border-white shadow-sm" />
                <p className="text-xs font-semibold text-gray-700 leading-tight">Student enrolled in MERN</p>
                <span className="text-[9px] text-gray-450 font-bold block mt-0.5">20 mins ago</span>
              </div>

              {/* Act 2 */}
              <div className="relative pl-7">
                <div className="absolute left-2.5 top-1.5 w-1.5 h-1.5 rounded-full bg-purple-500 border border-white shadow-sm" />
                <p className="text-xs font-semibold text-gray-700 leading-tight">Documents approved for Snhea Patel</p>
                <span className="text-[9px] text-gray-450 font-bold block mt-0.5">2 hours ago</span>
              </div>

              {/* Act 3 */}
              <div className="relative pl-7">
                <div className="absolute left-2.5 top-1.5 w-1.5 h-1.5 rounded-full bg-yellow-500 border border-white shadow-sm" />
                <p className="text-xs font-semibold text-gray-700 leading-tight">Batch MERN_FS_06 assigned to 4 students</p>
                <span className="text-[9px] text-gray-450 font-bold block mt-0.5">4 hours ago</span>
              </div>

              {/* Act 4 */}
              <div className="relative pl-7">
                <div className="absolute left-2.5 top-1.5 w-1.5 h-1.5 rounded-full bg-emerald-50 border border-white shadow-sm" />
                <p className="text-xs font-semibold text-gray-700 leading-tight">Fee received from Meera Sen</p>
                <span className="text-[9px] text-gray-450 font-bold block mt-0.5">6 hours ago</span>
              </div>

              {/* Act 5 */}
              <div className="relative pl-7">
                <div className="absolute left-2.5 top-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 border border-white shadow-sm" />
                <p className="text-xs font-semibold text-gray-700 leading-tight">Welcome email sent to newly enrolled students</p>
                <span className="text-[9px] text-gray-450 font-bold block mt-0.5">1 day ago</span>
              </div>
            </div>
          </div>

          {/* Announcements Section */}
          <div className="bg-white/80 backdrop-blur-md border border-gray-150 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-gray-900 mb-4 flex items-center gap-2">
              <Volume2 size={16} className="text-pink-500 animate-bounce" />
              Announcements
            </h3>

            <div className="space-y-4">
              <div className="p-3.5 bg-gradient-to-r from-pink-50/60 to-indigo-50/60 border border-indigo-100/20 rounded-2xl">
                <h4 className="text-xs font-black text-gray-800 leading-tight">New Batch Starting</h4>
                <p className="text-[10px] text-gray-500 mt-1 leading-normal">
                  MERN Fullstack batch commences next Monday. Verify all student docs before Sunday evening.
                </p>
                <span className="text-[8px] text-indigo-500 font-extrabold uppercase mt-2.5 block">Posted 2 hours ago</span>
              </div>

              <div className="p-3 bg-gray-55 border border-gray-100 rounded-2xl">
                <h4 className="text-xs font-bold text-gray-800 leading-tight">Admission Deadline</h4>
                <p className="text-[10px] text-gray-500 mt-1 leading-normal">
                  Phase 1 registrations for AI/ML close on June 20. Clear all pending queries today.
                </p>
                <span className="text-[8px] text-gray-400 font-bold uppercase mt-2.5 block">Posted 1 day ago</span>
              </div>

              <div className="p-3 bg-gray-55 border border-gray-100 rounded-2xl">
                <h4 className="text-xs font-bold text-gray-800 leading-tight">Holiday Notice</h4>
                <p className="text-[10px] text-gray-500 mt-1 leading-normal">
                  Offline campus will remain closed on Friday for maintenance work. Classes run online.
                </p>
                <span className="text-[8px] text-gray-400 font-bold uppercase mt-2.5 block">Posted 3 days ago</span>
              </div>

              <div className="p-3 bg-gray-55 border border-gray-100 rounded-2xl">
                <h4 className="text-xs font-bold text-gray-800 leading-tight">Fee Reminder</h4>
                <p className="text-[10px] text-gray-500 mt-1 leading-normal">
                  Final reminders for students with overdue installment balances need to be dispatched.
                </p>
                <span className="text-[8px] text-gray-400 font-bold uppercase mt-2.5 block">Posted 4 days ago</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
