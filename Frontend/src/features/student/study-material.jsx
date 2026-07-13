"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Search,
  BookOpen,
  Calendar,
  Download,
  User,
  Paperclip
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import studyMaterialService from "@/services/studyMaterial.service";

export default function StudentStudyMaterialPage() {
  const [mounted, setMounted] = useState(false);
  const [materials, setMaterials] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
    loadMaterials();
  }, []);

  const loadMaterials = async () => {
    setIsLoading(true);
    try {
      const data = await studyMaterialService.getAll();
      setMaterials(data);
    } catch (err) {
      console.error("Failed to load materials", err);
    } finally {
      setIsLoading(false);
    }
  };

  const formatBytes = (bytes, decimals = 2) => {
    if (!bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  if (!mounted) return null;

  const filteredMaterials = materials.filter(m => {
    const query = searchQuery.toLowerCase();
    return (
      m.title?.toLowerCase().includes(query) ||
      m.description?.toLowerCase().includes(query) ||
      m.fileName?.toLowerCase().includes(query) ||
      m.trainer?.fullName?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-8 pb-12 bg-gray-50/50 min-h-screen text-gray-800 antialiased p-6 md:p-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-100/60 via-blue-100/40 to-indigo-100/50 p-6 md:p-8 border border-white/60 shadow-sm backdrop-blur-md">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 text-[10px] font-bold text-indigo-600 border border-indigo-100/40 shadow-sm uppercase tracking-wider mb-3.5">
              <BookOpen size={11} className="animate-pulse" />
              Learning Resources
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
              Study Center
            </h1>
            <p className="mt-2 text-xs md:text-sm font-semibold text-gray-600 leading-relaxed">
              Access lecture slides, notes, assignments guidelines, and other code repositories uploaded by your trainer.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <FileText className="text-teal-600" size={20} />
              Material Feed
            </h2>
            <p className="text-xs text-gray-500 mt-1">Study materials shared with your active batches.</p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input
              type="text"
              placeholder="Search by title, desc or trainer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs font-semibold rounded-2xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 shadow-sm"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="py-20 text-center space-y-3">
            <span className="inline-block w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></span>
            <p className="text-xs font-semibold text-gray-500">Loading resources...</p>
          </div>
        ) : filteredMaterials.length === 0 ? (
          <div className="py-20 text-center space-y-3 border-2 border-dashed border-gray-100 rounded-2xl bg-gray-55/20">
            <FileText className="mx-auto text-gray-300 animate-bounce" size={48} />
            <p className="text-sm font-bold text-gray-700">No study materials available</p>
            <p className="text-xs text-gray-500 max-w-xs mx-auto">
              {searchQuery ? "No results match your search filters." : "Your trainers haven't uploaded any study materials for your batch yet."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMaterials.map((material) => (
              <div
                key={material.id}
                className="p-5 rounded-2xl border border-gray-100 bg-white hover:border-teal-100 hover:shadow-md transition-all duration-300 flex flex-col justify-between gap-4 h-full"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="text-sm font-extrabold text-gray-900 leading-snug">
                      {material.title}
                    </h3>
                  </div>
                  {material.description && (
                    <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                      {material.description}
                    </p>
                  )}
                </div>

                <div className="space-y-3 pt-2 border-t border-gray-50">
                  <div className="flex flex-wrap gap-y-1.5 justify-between items-center text-[10px] text-gray-400 font-semibold">
                    <span className="flex items-center gap-1">
                      <User size={11} className="text-teal-600" />
                      Uploaded by: {material.trainer?.fullName || "Trainer"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={11} />
                      {new Date(material.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 max-w-[70%] truncate">
                      <Paperclip size={11} className="flex-shrink-0" />
                      <span className="truncate">{material.fileName}</span>
                      <span className="text-[9px] text-gray-400 font-medium flex-shrink-0">({formatBytes(material.fileSize)})</span>
                    </div>

                    <a
                      href={`http://localhost:5000${material.fileUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white font-bold text-[10px] flex items-center gap-1.5 shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      <Download size={11} />
                      Download
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
