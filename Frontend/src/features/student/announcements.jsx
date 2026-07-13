"use client";

import { useState, useEffect } from "react";
import {
  Bell,
  Calendar,
  Sparkles,
  RefreshCw,
  Clock,
  ExternalLink,
  AlertCircle
} from "lucide-react";
import communicationService from "@/services/communication.service";

export default function StudentAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3000);
  };

  const loadAnnouncements = async () => {
    setIsLoading(true);
    try {
      const res = await communicationService.getAnnouncements();
      if (res && res.success) {
        setAnnouncements(res.data || []);
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to load announcements.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  return (
    <div className="space-y-8 bg-slate-50 min-h-screen p-4 sm:p-6 text-left">
      {/* Toast Alert */}
      {toast.show && (
        <div className="fixed top-5 right-5 z-55 flex items-center gap-2 px-4 py-3 bg-rose-50 border border-rose-100 text-rose-800 rounded-2xl shadow-xl text-xs font-bold transition-all duration-300">
          <AlertCircle size={16} />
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
            Class Bulletins
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight bg-gradient-to-r from-white via-violet-100 to-fuchsia-200 bg-clip-text text-transparent">
            Announcements & Notifications
          </h1>
          <p className="text-violet-200/70 text-xs sm:text-sm font-semibold max-w-xl">
            Keep track of batch updates, scheduling changes, exam reminders, and materials shared by your trainer.
          </p>
        </div>

        <button 
          onClick={loadAnnouncements}
          className="p-3 bg-slate-900/95 hover:bg-slate-800 text-violet-200 hover:text-white rounded-2xl transition border border-violet-850 shadow-lg relative z-10"
          title="Reload Data"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Timeline Board */}
      <div className="max-w-4xl mx-auto space-y-6">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Latest Announcements</h3>

        {isLoading ? (
          <div className="text-center py-16">
            <RefreshCw size={24} className="animate-spin text-violet-600 mx-auto mb-2" />
            <p className="text-xs font-bold text-gray-500">Retrieving bulletin board...</p>
          </div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-3xl shadow-sm">
            <Bell size={40} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 text-xs font-bold">No announcements posted for your batch yet.</p>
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

              return (
                <div key={ann.id} className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition duration-200 space-y-4 text-left relative overflow-hidden">
                  {/* Top metadata */}
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded border uppercase ${
                      priority === "HIGH" 
                        ? "bg-rose-50 border-rose-100 text-rose-700 font-extrabold" 
                        : priority === "LOW"
                        ? "bg-slate-50 border-slate-200 text-slate-650"
                        : "bg-amber-50 border-amber-100 text-amber-700"
                    }`}>
                      {priority} Priority
                    </span>

                    <span className="text-[10px] text-slate-400 font-bold">
                      {ann.sentAt ? new Date(ann.sentAt).toLocaleString() : new Date(ann.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {/* Title & Body */}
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
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 rounded-xl text-[10px] font-black text-violet-755 border border-slate-200 transition"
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
    </div>
  );
}
