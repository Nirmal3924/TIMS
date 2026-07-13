"use client";

import { useState, useEffect } from "react";
import {
  Bell,
  Send,
  Calendar,
  Sparkles,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  X,
  ExternalLink,
  Trash2,
  AlertTriangle
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import useBatchStore from "@/store/batchStore";
import batchService from "@/services/batch.service";
import communicationService from "@/services/communication.service";

export default function TrainerAnnouncementsPage() {
  const { user } = useAuthStore();
  const { fetchBatchesByTrainer } = useBatchStore();

  const [activeTab, setActiveTab] = useState("history"); // "history" | "create"
  const [batchesList, setBatchesList] = useState([]);
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [announcements, setAnnouncements] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Form Fields
  const [targetBatchId, setTargetBatchId] = useState("");
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annPriority, setAnnPriority] = useState("medium"); // "low" | "medium" | "high"
  const [annScheduledAt, setAnnScheduledAt] = useState("");
  const [annAttachment, setAnnAttachment] = useState("");
  const [isSending, setIsSending] = useState(false);

  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3000);
  };

  // 1. Fetch Batches
  useEffect(() => {
    const loadBatches = async () => {
      try {
        const trainerId = user?.trainerProfileId || user?.id;
        let list = [];
        if (trainerId) {
          list = await fetchBatchesByTrainer(trainerId);
        }
        
        if (!list || list.length === 0) {
          const res = await batchService.getAllBatches(1, 100);
          list = res.data || [];
        }

        setBatchesList(list);
        if (list && list.length > 0) {
          setSelectedBatchId(list[0].id);
          setTargetBatchId(list[0].id);
        }
      } catch (err) {
        console.error("Failed to load batches", err);
      }
    };
    loadBatches();
  }, [user]);

  // 2. Fetch Announcements when selected batch changes
  const loadAnnouncements = async () => {
    if (!selectedBatchId) return;
    setIsLoading(true);
    try {
      const res = await communicationService.getAnnouncements(selectedBatchId);
      if (res && res.success) {
        setAnnouncements(res.data || []);
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to sync announcements", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, [selectedBatchId]);

  // 3. Handle Submit Announcement
  const handlePublish = async (e) => {
    e.preventDefault();
    if (!annTitle || !annContent || !targetBatchId) {
      showToast("Please fill in the title, content, and select a batch.", "error");
      return;
    }

    setIsSending(true);
    try {
      // Priority serialized in metadata or title prefix
      const titleWithPriority = `[${annPriority.toUpperCase()}] ${annTitle}`;
      
      const payload = {
        batchId: targetBatchId,
        type: "announcement",
        title: titleWithPriority,
        content: annContent,
        isBroadcast: false,
        attachmentUrl: annAttachment || null,
        scheduledAt: annScheduledAt ? new Date(annScheduledAt).toISOString() : null
      };

      await communicationService.sendMessage(payload);

      showToast(annScheduledAt ? "Announcement scheduled successfully!" : "Announcement published successfully!");
      
      // Reset Form fields
      setAnnTitle("");
      setAnnContent("");
      setAnnAttachment("");
      setAnnScheduledAt("");
      setAnnPriority("medium");

      // Switch to History & Reload
      setActiveTab("history");
      setSelectedBatchId(targetBatchId);
      loadAnnouncements();
    } catch (err) {
      console.error(err);
      showToast("Failed to deliver announcement.", "error");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-8 bg-slate-50 min-h-screen p-4 sm:p-6 text-left">
      {/* Toast Alert */}
      {toast.show && (
        <div className={`fixed top-5 right-5 z-55 flex items-center gap-2 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold transition-all duration-300 transform translate-y-0 ${
          toast.type === "error" 
            ? "bg-rose-50 border-rose-100 text-rose-800" 
            : "bg-emerald-50 border-emerald-100 text-emerald-800"
        }`}>
          {toast.type === "error" ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Banner Header */}
      <div className="bg-gradient-to-br from-slate-900 via-violet-950 to-fuchsia-950 rounded-3xl p-6 sm:p-8 border border-violet-900/30 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-fuchsia-500/10 rounded-full blur-3xl -z-10" />
        
        <div className="text-center md:text-left space-y-3 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/20 text-[10px] font-black text-fuchsia-300 border border-violet-500/30 uppercase tracking-widest">
            <Bell size={11} className="animate-pulse" />
            Communication Hub
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight bg-gradient-to-r from-white via-violet-100 to-fuchsia-200 bg-clip-text text-transparent">
            Announcements & Bulletins
          </h1>
          <p className="text-violet-200/70 text-xs sm:text-sm font-semibold max-w-xl">
            Dispatch announcements, deadlines, updates, or attachments immediately to your batch students.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto justify-center md:justify-end relative z-10">
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] text-violet-200/60 font-bold uppercase tracking-wider">Active Batch:</span>
            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="text-xs font-black px-4 py-3 border border-violet-850 rounded-2xl outline-none bg-slate-900/90 text-white min-w-[200px] shadow-lg focus:ring-2 focus:ring-fuchsia-500/20 cursor-pointer"
            >
              {batchesList.map((b) => (
                <option key={b.id} value={b.id} className="bg-slate-950 text-white">{b.name || b.batchCode}</option>
              ))}
            </select>
          </div>
          <button 
            onClick={loadAnnouncements}
            className="p-3 bg-slate-900/95 hover:bg-slate-800 text-violet-200 hover:text-white rounded-2xl transition border border-violet-850 shadow-lg"
            title="Reload Data"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab("history")}
          className={`flex items-center gap-2 px-6 py-3.5 text-xs font-bold border-b-2 transition -mb-px ${
            activeTab === "history"
              ? "border-violet-650 text-violet-650 bg-violet-50/30 rounded-t-xl"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <Clock size={16} />
          <span>Announcements Timeline</span>
        </button>
        <button
          onClick={() => setActiveTab("create")}
          className={`flex items-center gap-2 px-6 py-3.5 text-xs font-bold border-b-2 transition -mb-px ${
            activeTab === "create"
              ? "border-violet-650 text-violet-650 bg-violet-50/30 rounded-t-xl"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <Send size={16} />
          <span>Compose New Announcement</span>
        </button>
      </div>

      {/* Tab 1: Timeline History */}
      {activeTab === "history" && (
        <div className="space-y-6 max-w-4xl mx-auto">
          {isLoading ? (
            <div className="text-center py-16">
              <RefreshCw size={24} className="animate-spin text-violet-600 mx-auto mb-2" />
              <p className="text-xs font-bold text-gray-500">Retrieving timeline...</p>
            </div>
          ) : announcements.length === 0 ? (
            <div className="text-center py-20 bg-white border border-slate-200 rounded-3xl shadow-sm">
              <Bell size={40} className="text-slate-350 mx-auto mb-3" />
              <p className="text-slate-500 text-xs font-bold">No announcements sent to this batch yet.</p>
              <button
                onClick={() => setActiveTab("create")}
                className="mt-4 px-4 py-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white font-extrabold text-xs rounded-xl shadow-md"
              >
                Create Announcement
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {announcements.map((ann) => {
                // Parse priority from title e.g. [HIGH] Assignment update
                let priority = "MEDIUM";
                let cleanTitle = ann.title || "No Title";
                if (cleanTitle.startsWith("[")) {
                  const closingBracket = cleanTitle.indexOf("]");
                  if (closingBracket > -1) {
                    priority = cleanTitle.substring(1, closingBracket);
                    cleanTitle = cleanTitle.substring(closingBracket + 1).trim();
                  }
                }

                const isScheduled = ann.status === "PENDING";

                return (
                  <div key={ann.id} className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition duration-200 space-y-4 text-left relative overflow-hidden">
                    {/* Top line metadata */}
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded border uppercase ${
                          priority === "HIGH" 
                            ? "bg-rose-50 border-rose-100 text-rose-700" 
                            : priority === "LOW"
                            ? "bg-slate-50 border-slate-200 text-slate-600"
                            : "bg-amber-50 border-amber-100 text-amber-700"
                        }`}>
                          {priority} Priority
                        </span>
                        
                        {isScheduled && (
                          <span className="flex items-center gap-1 text-[9px] font-black px-2 py-0.5 bg-violet-50 text-violet-700 border border-violet-100 rounded uppercase">
                            <Clock size={10} />
                            <span>Scheduled</span>
                          </span>
                        )}
                      </div>

                      <span className="text-[10px] text-slate-400 font-bold">
                        {ann.sentAt ? new Date(ann.sentAt).toLocaleString() : new Date(ann.createdAt).toLocaleString()}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="space-y-1">
                      <h3 className="text-sm font-black text-slate-850 leading-tight">{cleanTitle}</h3>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed whitespace-pre-wrap">
                        {ann.content}
                      </p>
                    </div>

                    {/* Attachment Link */}
                    {ann.attachmentUrl && (
                      <div className="pt-2">
                        <a 
                          href={ann.attachmentUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 rounded-xl text-[10px] font-black text-violet-700 border border-slate-200 transition"
                        >
                          <ExternalLink size={12} />
                          <span>View Attachment Reference</span>
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Create Announcement Form */}
      {activeTab === "create" && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-lg space-y-6">
            <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-100">
              <Sparkles className="text-violet-650" size={16} />
              <span>Compose Message Bulletin</span>
            </h3>

            <form onSubmit={handlePublish} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">Target Batch *</label>
                  <select
                    value={targetBatchId}
                    onChange={(e) => setTargetBatchId(e.target.value)}
                    className="w-full px-4 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-500/20"
                  >
                    {batchesList.map((b) => (
                      <option key={b.id} value={b.id}>{b.name || b.batchCode}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">Priority Badge *</label>
                  <select
                    value={annPriority}
                    onChange={(e) => setAnnPriority(e.target.value)}
                    className="w-full px-4 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-500/20"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">Announcement Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Schedule Change for Lab Session"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">Bulletin Content *</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Write the full announcement here..."
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">Attachment Link (Optional)</label>
                <input
                  type="url"
                  placeholder="e.g. https://drive.google.com/..."
                  value={annAttachment}
                  onChange={(e) => setAnnAttachment(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-500/20"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">Schedule Posting (Optional - Leave blank to send now)</label>
                <input
                  type="datetime-local"
                  value={annScheduledAt}
                  onChange={(e) => setAnnScheduledAt(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold border border-slate-250 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-500/20"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setActiveTab("history")}
                  className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-650 font-bold text-xs rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSending}
                  className="px-6 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center gap-1.5"
                >
                  {isSending ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <Send size={14} />
                  )}
                  <span>{annScheduledAt ? "Schedule Announcement" : "Publish Announcement"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
