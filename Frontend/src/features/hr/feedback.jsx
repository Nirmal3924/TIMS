"use client";

import { useState, useEffect } from "react";
import {
  MessageSquare,
  Star,
  Activity,
  Search,
  Filter,
  X,
  ShieldCheck,
  User,
  Eye,
  RefreshCw,
  Clock,
  Terminal,
  Send,
  Trash2,
} from "lucide-react";
import hrService from "@/services/hr.service";

// High-fidelity fallback database mock dataset matching Feedback schema
const MOCK_FEEDBACKS = [
  {
    id: "fb-101",
    student: { fullName: "Aarav Mehta", email: "aarav.m@gmail.com" },
    trainer: { fullName: "Dr. Alok Verma" },
    course: { name: "Full Stack Development" },
    type: "Trainer Feedback",
    rating: 4.8,
    title: "Outstanding curriculum coverage",
    comment: "Dr. Alok is very patient. He spends extra time on database synchronization and schema optimization rules.",
    isAnonymous: false,
    isRead: false,
    response: null,
    createdAt: "2026-06-12T11:20:00.000Z",
  },
  {
    id: "fb-102",
    student: { fullName: "Ishita Roy", email: "ishita.r@gmail.com" },
    trainer: { fullName: "Priya Sundaram" },
    course: { name: "Data Science & AI" },
    type: "Course Feedback",
    rating: 4.2,
    title: "Solid materials, but quick timeline",
    comment: "The Python labs are amazing. The neural network modules were covered slightly faster than anticipated.",
    isAnonymous: true,
    isRead: true,
    response: "Thank you for the input! We are scheduling an extra doubt session next week.",
    createdAt: "2026-06-14T09:45:00.000Z",
  },
  {
    id: "fb-103",
    student: { fullName: "Kabir Malhotra", email: "kabir.m@gmail.com" },
    trainer: { fullName: "Rohan Mehra" },
    course: { name: "UI/UX Design" },
    type: "Trainer Feedback",
    rating: 5.0,
    title: "Awesome layout critiques",
    comment: "Rohan's reviews on Figma layouts and micro-interactions helped me land an internship immediately.",
    isAnonymous: false,
    isRead: false,
    response: null,
    createdAt: "2026-06-15T15:30:00.000Z",
  },
];

// High-fidelity fallback database mock dataset matching AuditLog schema
const MOCK_AUDIT_LOGS = [
  {
    id: "log-501",
    userId: "usr-admin-01",
    action: "CREATE",
    entityType: "Trainer",
    entityId: "trn-99",
    changes: '{"fullName":"Neha Kapoor", "specialization":"Mobile App"}',
    ipAddress: "192.168.1.45",
    userAgent: "Mozilla/5.0 Chrome/120.0",
    createdAt: "2026-06-17T05:30:00.000Z",
  },
  {
    id: "log-502",
    userId: "usr-hr-02",
    action: "UPDATE",
    entityType: "Enrollment",
    entityId: "enr-12",
    changes: '{"progress": 100, "grade": "A+"}',
    ipAddress: "192.168.1.12",
    userAgent: "Mozilla/5.0 Safari/605.1",
    createdAt: "2026-06-17T06:15:00.000Z",
  },
  {
    id: "log-503",
    userId: "usr-admin-01",
    action: "DELETE",
    entityType: "Course",
    entityId: "crs-55",
    changes: '{"code":"CS-101", "name":"Intro to Cobol"}',
    ipAddress: "192.168.1.45",
    userAgent: "Mozilla/5.0 Chrome/120.0",
    createdAt: "2026-06-17T07:22:00.000Z",
  },
];

export default function HRFeedbackAuditPage() {
  const [activeTab, setActiveTab] = useState("feedback"); // feedback, audit
  const [feedbacks, setFeedbacks] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [filteredFeedbacks, setFilteredFeedbacks] = useState([]);
  const [filteredAuditLogs, setFilteredAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [ratingFilter, setRatingFilter] = useState("All"); // All, 5, 4, 3
  const [auditActionFilter, setAuditActionFilter] = useState("All"); // All, CREATE, UPDATE, DELETE

  // Response UI controls
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [selectedAuditLog, setSelectedAuditLog] = useState(null);

  const fetchLogsAndReviews = async () => {
    setLoading(true);
    try {
      // Fetch reviews and audit logs from live API
      const feedbacksRes = await hrService.getAllFeedbacks();
      const auditRes = await hrService.getAllAuditLogs();
      
      if (feedbacksRes?.success && feedbacksRes.data?.length > 0) {
        setFeedbacks(feedbacksRes.data);
      } else {
        setFeedbacks(MOCK_FEEDBACKS);
      }

      if (auditRes?.success && auditRes.data?.length > 0) {
        setAuditLogs(auditRes.data);
      } else {
        setAuditLogs(MOCK_AUDIT_LOGS);
      }
    } catch (err) {
      console.warn("Unable to load reviews/logs from backend, using fallbacks:", err);
      setFeedbacks(MOCK_FEEDBACKS);
      setAuditLogs(MOCK_AUDIT_LOGS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogsAndReviews();
  }, []);

  // Filter application
  useEffect(() => {
    if (activeTab === "feedback") {
      let output = feedbacks;
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        output = output.filter(
          (fb) =>
            fb.title?.toLowerCase().includes(q) ||
            fb.comment?.toLowerCase().includes(q) ||
            fb.trainer?.fullName?.toLowerCase().includes(q)
        );
      }
      if (ratingFilter !== "All") {
        const minRating = Number(ratingFilter);
        output = output.filter((fb) => fb.rating >= minRating && fb.rating < minRating + 1);
      }
      setFilteredFeedbacks(output);
    } else {
      let output = auditLogs;
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        output = output.filter(
          (log) =>
            log.entityType?.toLowerCase().includes(q) ||
            log.userId?.toLowerCase().includes(q) ||
            log.action?.toLowerCase().includes(q)
        );
      }
      if (auditActionFilter !== "All") {
        output = output.filter((log) => log.action === auditActionFilter);
      }
      setFilteredAuditLogs(output);
    }
  }, [activeTab, feedbacks, auditLogs, searchQuery, ratingFilter, auditActionFilter]);

  // Reply handler
  const handleSendResponse = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !replyTarget) return;

    try {
      const res = await hrService.replyToFeedback(replyTarget.id, replyText);
      if (res.success) {
        setReplyTarget(null);
        setReplyText("");
        fetchLogsAndReviews();
      }
    } catch (err) {
      console.error("Failed to post reply:", err);
      alert(err.message || "Failed to dispatch response");
    }
  };

  // Log Drop handler
  const handleDropLog = (id) => {
    if (!confirm("Are you sure you want to drop this audit log from memory cache?")) return;
    setAuditLogs((prev) => prev.filter((log) => log.id !== id));
  };

  const avgRating = (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length || 0).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0d162d]/50 p-6 rounded-2xl border border-slate-800/80 backdrop-blur-md">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Reviews & Audit Logs Panel</h1>
          <p className="text-slate-400 text-sm mt-1">
            Track student course reviews (Feedback schema) and config modification transactions (AuditLog schema).
          </p>
        </div>
        <button
          onClick={fetchLogsAndReviews}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold text-sm rounded-xl transition-all"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Sync Log Store
        </button>
      </div>

      {/* Overview Metric Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-gradient-to-br from-[#0e172e]/80 to-[#0c1325]/80 p-5 rounded-2xl border border-slate-800/80 backdrop-blur-md flex items-center gap-4">
          <div className="p-3 bg-yellow-500/10 text-yellow-400 rounded-xl border border-yellow-500/20">
            <Star size={22} className="fill-current" />
          </div>
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase block">Instructor Index Score</span>
            <span className="text-2xl font-black text-white mt-1 block">
              {avgRating} <span className="text-slate-500 text-sm font-normal">/ 5.0 Rating</span>
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#0e172e]/80 to-[#0c1325]/80 p-5 rounded-2xl border border-slate-800/80 backdrop-blur-md flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
            <MessageSquare size={22} />
          </div>
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase block">Reviews Processed</span>
            <span className="text-2xl font-black text-white mt-1 block">
              {feedbacks.length} <span className="text-slate-500 text-sm font-normal">Submissions</span>
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#0e172e]/80 to-[#0c1325]/80 p-5 rounded-2xl border border-slate-800/80 backdrop-blur-md flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
            <Activity size={22} />
          </div>
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase block">Transaction Audit Logs</span>
            <span className="text-2xl font-black text-white mt-1 block">{auditLogs.length} Records</span>
          </div>
        </div>
      </div>

      {/* Main interactive area */}
      <div className="bg-[#0b1222]/50 border border-slate-800/80 rounded-2xl backdrop-blur-md overflow-hidden">
        {/* Tab switcher */}
        <div className="p-5 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-950/20">
          <div className="flex bg-slate-900/85 p-1.5 rounded-xl border border-slate-800/80 self-start">
            <button
              onClick={() => {
                setActiveTab("feedback");
                setSearchQuery("");
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "feedback"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Feedback & Reviews
            </button>
            <button
              onClick={() => {
                setActiveTab("audit");
                setSearchQuery("");
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "audit" ? "bg-blue-600 text-white shadow-md shadow-blue-500/10" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              System Configuration Logs
            </button>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] sm:w-64">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder={activeTab === "feedback" ? "Search reviews..." : "Search entity name..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            {activeTab === "feedback" ? (
              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-300 text-xs focus:outline-none focus:border-blue-500"
              >
                <option value="All">All Ratings</option>
                <option value="5">5.0 Star Rated</option>
                <option value="4">4.0 Star Rated</option>
                <option value="3">3.0 Star Rated</option>
              </select>
            ) : (
              <select
                value={auditActionFilter}
                onChange={(e) => setAuditActionFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-300 text-xs focus:outline-none focus:border-blue-500"
              >
                <option value="All">All Actions</option>
                <option value="CREATE">CREATE</option>
                <option value="UPDATE">UPDATE</option>
                <option value="DELETE">DELETE</option>
              </select>
            )}
          </div>
        </div>

        {/* Tab Contents */}
        <div className="min-h-[300px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <RefreshCw className="animate-spin text-blue-500" size={30} />
              <p className="text-slate-400 text-xs">Fetching model collections...</p>
            </div>
          ) : activeTab === "feedback" ? (
            /* FEEDBACK FLOW VIEW */
            <div className="p-6 space-y-4">
              {filteredFeedbacks.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredFeedbacks.map((fb) => (
                    <div
                      key={fb.id}
                      className={`p-5 bg-slate-950/40 border rounded-2xl relative transition-all duration-300 ${
                        !fb.isRead ? "border-blue-500/20 bg-blue-500/[0.02]" : "border-slate-800/80"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-3.5">
                        <div>
                          <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded text-[10px] uppercase font-semibold border border-indigo-500/20">
                            {fb.type}
                          </span>
                          <h4 className="text-sm font-bold text-white mt-2">{fb.title}</h4>
                        </div>
                        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-yellow-500/10 text-yellow-400 rounded-lg border border-yellow-500/20 font-bold text-xs">
                          <Star size={13} className="fill-current" />
                          <span>{fb.rating.toFixed(1)}</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-350 italic mb-4 leading-relaxed bg-slate-950/20 p-3 rounded-lg border border-slate-900/60">
                        "{fb.comment}"
                      </p>

                      {fb.response && (
                        <div className="p-3 bg-blue-500/5 border border-blue-500/10 text-slate-300 rounded-xl mb-4 text-xs leading-relaxed">
                          <span className="font-bold text-blue-400 block mb-0.5">HR Official Response:</span>
                          "{fb.response}"
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-3 border-t border-slate-900">
                        <div>
                          Student:{" "}
                          <span className="text-slate-300 font-medium">
                            {fb.isAnonymous ? "Anonymous Student" : fb.student.fullName}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-slate-500">Instructor: {fb.trainer.fullName}</span>
                          {!fb.response && (
                            <button
                              onClick={() => setReplyTarget(fb)}
                              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold text-[10px] transition-colors"
                            >
                              Respond
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500 text-sm">No student reviews match your query filters.</div>
              )}
            </div>
          ) : (
            /* SYSTEM AUDIT LOGS VIEW */
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-850 bg-slate-950/40 text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    <th className="p-4">Transaction ID</th>
                    <th className="p-4">Operator User</th>
                    <th className="p-4">Action</th>
                    <th className="p-4">Entity Class</th>
                    <th className="p-4">IP Address</th>
                    <th className="p-4">Timestamp</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-300 text-xs">
                  {filteredAuditLogs.length > 0 ? (
                    filteredAuditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-900/20 transition-colors">
                        <td className="p-4 font-mono font-bold text-indigo-400">{log.id}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-1.5">
                            <User size={13} className="text-slate-500" />
                            <span className="font-semibold text-white">{log.userId}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.action === "CREATE"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : log.action === "UPDATE"
                                  ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                  : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            }`}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td className="p-4 font-semibold text-slate-200">
                          {log.entityType} <span className="text-slate-500 font-mono text-[10px]">({log.entityId})</span>
                        </td>
                        <td className="p-4 text-slate-400 font-mono">{log.ipAddress}</td>
                        <td className="p-4 text-slate-400">
                          {new Date(log.createdAt).toLocaleString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2.5">
                            <button
                              onClick={() => setSelectedAuditLog(log)}
                              className="p-1.5 hover:bg-slate-800 hover:text-blue-400 text-slate-500 rounded-lg transition-colors"
                              title="Inspect payload data"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              onClick={() => handleDropLog(log.id)}
                              className="p-1.5 hover:bg-slate-800 hover:text-rose-400 text-slate-500 rounded-lg transition-colors"
                              title="Drop log"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="p-8 text-center text-slate-500">
                        No config audit logs found matching selected action filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Respond Modal */}
      {replyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setReplyTarget(null)} />
          <div className="relative bg-[#0d1527] w-full max-w-md rounded-2xl border border-slate-800 shadow-2xl p-6 text-slate-200">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="font-mono text-xs text-slate-500 block">SUBMIT REVIEW RESPONSE</span>
                <h3 className="text-base font-bold text-white mt-1">Replying to: "{replyTarget.title}"</h3>
              </div>
              <button onClick={() => setReplyTarget(null)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSendResponse} className="space-y-4 text-xs">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 italic text-slate-400">
                "{replyTarget.comment}"
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1.5">Official Response Text</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Draft response to student feedback..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-colors"
                >
                  <Send size={14} />
                  Dispatch Response
                </button>
                <button
                  type="button"
                  onClick={() => setReplyTarget(null)}
                  className="flex-1 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-350 font-semibold rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Log Modal */}
      {selectedAuditLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedAuditLog(null)} />
          <div className="relative bg-[#0d1527] w-full max-w-lg rounded-2xl border border-slate-800 shadow-2xl p-6 text-slate-200">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="font-mono text-xs text-indigo-400 font-bold block">AUDIT TRANSACTION RUNTIME</span>
                <h3 className="text-base font-bold text-white mt-1">Inspection Log ID: {selectedAuditLog.id}</h3>
              </div>
              <button onClick={() => setSelectedAuditLog(null)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex items-start gap-2.5">
                <Terminal size={16} className="text-indigo-400 mt-0.5 flex-shrink-0" />
                <div className="w-full">
                  <span className="text-slate-500 font-bold uppercase tracking-wider block mb-1">State Payload Diff</span>
                  <pre className="text-slate-300 font-mono text-[10px] overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(JSON.parse(selectedAuditLog.changes), null, 2)}
                  </pre>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850">
                  <span className="text-slate-500 font-semibold block">Operator UUID</span>
                  <span className="text-xs font-bold text-white mt-1 block">{selectedAuditLog.userId}</span>
                </div>
                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850">
                  <span className="text-slate-500 font-semibold block">Action Trigger</span>
                  <span className="text-xs font-bold text-white mt-1 block">{selectedAuditLog.action}</span>
                </div>
              </div>

              <div className="space-y-1.5 p-3 bg-slate-950/60 rounded-xl border border-slate-850 text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-500">Client User Agent:</span>
                  <span className="text-slate-350">{selectedAuditLog.userAgent}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">IP address:</span>
                  <span className="text-slate-350">{selectedAuditLog.ipAddress}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Server Clock Timestamp:</span>
                  <span className="text-slate-350">{new Date(selectedAuditLog.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
