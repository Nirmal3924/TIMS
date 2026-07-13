"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  UploadCloud,
  Trash2,
  Search,
  BookOpen,
  Calendar,
  AlertCircle,
  CheckCircle2,
  FolderOpen,
  Paperclip,
  Download
} from "lucide-react";
import useAuthStore from "@/store/authStore";
import useBatchStore from "@/store/batchStore";
import batchService from "@/services/batch.service";
import studyMaterialService from "@/services/studyMaterial.service";

export default function TrainerStudyMaterialPage() {
  const [mounted, setMounted] = useState(false);
  const [materials, setMaterials] = useState([]);
  const [batchesList, setBatchesList] = useState([]);
  
  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [file, setFile] = useState(null);
  
  // UI States
  const [searchQuery, setSearchQuery] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState(null);
  const [alertType, setAlertType] = useState("info"); // info, success, error

  const fileInputRef = useRef(null);
  const { user } = useAuthStore();
  const { fetchBatchesByTrainer } = useBatchStore();

  useEffect(() => {
    setMounted(true);
    loadBatches();
    loadMaterials();
  }, [user]);

  const loadBatches = async () => {
    try {
      const trainerId = user?.trainerProfileId || user?.id;
      console.log("TrainerStudyMaterialPage: trainerId resolved to:", trainerId);
      let list = [];
      if (trainerId) {
        const trainerBatches = await fetchBatchesByTrainer(trainerId);
        console.log("TrainerStudyMaterialPage: fetchBatchesByTrainer result:", trainerBatches);
        list = trainerBatches || [];
      }
      
      if (!list || list.length === 0) {
        console.log("TrainerStudyMaterialPage: Trainer batches empty, falling back to all batches");
        const res = await batchService.getAllBatches(1, 50);
        console.log("TrainerStudyMaterialPage: getAllBatches raw response:", res);
        
        if (Array.isArray(res)) {
          list = res;
        } else if (res && Array.isArray(res.data)) {
          list = res.data;
        } else if (res && res.data && Array.isArray(res.data.data)) {
          list = res.data.data;
        } else {
          list = [];
        }
      }
      
      const validBatches = (list || []).filter(b => b && b.id);
      console.log("TrainerStudyMaterialPage: Final parsed batches:", validBatches);
      setBatchesList(validBatches);
      if (validBatches.length > 0) {
        setSelectedBatchId(validBatches[0].id);
      }
    } catch (err) {
      console.error("Failed to load batches in TrainerStudyMaterialPage:", err);
    }
  };

  const loadMaterials = async () => {
    setIsLoading(true);
    try {
      const data = await studyMaterialService.getAll();
      setMaterials(data);
    } catch (err) {
      console.error("Failed to load materials", err);
      showAlert("Failed to load study materials. Please try again.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const showAlert = (message, type = "info") => {
    setAlertMessage(message);
    setAlertType(type);
    setTimeout(() => {
      setAlertMessage(null);
    }, 5000);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      return showAlert("Please provide a title.", "error");
    }
    if (!file) {
      return showAlert("Please select a file to upload.", "error");
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("batchId", selectedBatchId);
      formData.append("file", file);

      await studyMaterialService.upload(formData);
      showAlert("Study material uploaded successfully!", "success");
      
      // Reset Form
      setTitle("");
      setDescription("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      
      // Reload materials list
      loadMaterials();
    } catch (err) {
      console.error("Upload failed", err);
      showAlert(err.response?.data?.message || "File upload failed. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this study material?")) return;

    try {
      await studyMaterialService.delete(id);
      showAlert("Study material deleted successfully.", "success");
      loadMaterials();
    } catch (err) {
      console.error("Delete failed", err);
      showAlert("Failed to delete study material.", "error");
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
      m.batch?.name?.toLowerCase().includes(query) ||
      m.batch?.batchCode?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-8 pb-12 bg-gray-50/50 min-h-screen text-gray-800 antialiased p-6 md:p-8">
      {/* Header banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-100/60 via-blue-100/40 to-indigo-100/50 p-6 md:p-8 border border-white/60 shadow-sm backdrop-blur-md">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 text-[10px] font-bold text-teal-600 border border-teal-100/40 shadow-sm uppercase tracking-wider mb-3.5">
              <FolderOpen size={11} className="animate-pulse" />
              Resource Repository
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
              Study Material Hub
            </h1>
            <p className="mt-2 text-xs md:text-sm font-semibold text-gray-600 leading-relaxed">
              Upload notes, slides, exercises, or code templates for your batches. Students can easily access and view them.
            </p>
          </div>
        </div>
      </div>

      {/* Notifications Alert banner */}
      {alertMessage && (
        <div
          className={`flex items-center gap-3 p-4 rounded-2xl border transition-all duration-300 ${
            alertType === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : alertType === "error"
              ? "bg-rose-50 border-rose-200 text-rose-800"
              : "bg-blue-50 border-blue-200 text-blue-800"
          }`}
        >
          {alertType === "success" ? (
            <CheckCircle2 size={18} className="text-emerald-500 flex-shrink-0" />
          ) : alertType === "error" ? (
            <AlertCircle size={18} className="text-rose-500 flex-shrink-0" />
          ) : (
            <AlertCircle size={18} className="text-blue-500 flex-shrink-0" />
          )}
          <span className="text-xs md:text-sm font-semibold">{alertMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Panel */}
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm h-fit space-y-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <UploadCloud className="text-teal-600" size={20} />
              Upload New Material
            </h2>
            <p className="text-xs text-gray-500 mt-1">Fill in the details to publish learning resources.</p>
          </div>

          <form onSubmit={handleUploadSubmit} className="space-y-4">
            {/* Batch Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Target Batch</label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="w-full px-4 py-2.5 text-xs font-semibold rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 shadow-sm"
              >
                <option value="">Select Batch (All Batches/Public)</option>
                {batchesList.map(b => (
                  <option key={b.id} value={b.id}>{b.name || b.batchCode}</option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Material Title</label>
              <input
                type="text"
                placeholder="e.g. Next.js Architecture Slides"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 text-xs font-semibold rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 shadow-sm"
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Description</label>
              <textarea
                rows={3}
                placeholder="Explain what this material is for so students can quickly understand its purpose..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 text-xs font-semibold rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 shadow-sm resize-none"
              />
            </div>

            {/* File Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Attach Document</label>
              <div 
                className="border-2 border-dashed border-gray-200 hover:border-teal-500 rounded-2xl p-4 text-center cursor-pointer transition-colors bg-gray-50/50 hover:bg-teal-50/10 flex flex-col items-center justify-center space-y-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <Paperclip className="text-gray-400" size={24} />
                <span className="text-xs font-semibold text-gray-600 block">
                  {file ? file.name : "Select or drag file here"}
                </span>
                <span className="text-[10px] text-gray-400">
                  {file ? formatBytes(file.size) : "PDF, Word, Images, Zip, PPT etc. (Max 50MB)"}
                </span>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl text-xs font-bold shadow-md hover:from-teal-600 hover:to-emerald-700 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Publishing Resource...
                </>
              ) : (
                "Publish Material"
              )}
            </button>
          </form>
        </div>

        {/* List Panel */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="text-indigo-600" size={20} />
                  Published Materials
                </h2>
                <p className="text-xs text-gray-500 mt-1">Review, search, and manage uploaded resources.</p>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <input
                  type="text"
                  placeholder="Search materials..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs font-semibold rounded-2xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-sm"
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
                <p className="text-sm font-bold text-gray-700">No study materials found</p>
                <p className="text-xs text-gray-500 max-w-xs mx-auto">
                  {searchQuery ? "No results match your search filters." : "Upload materials on the left panel to make them available for students."}
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {filteredMaterials.map((material) => (
                  <div
                    key={material.id}
                    className="p-4 rounded-2xl border border-gray-100 bg-white hover:border-indigo-100 hover:shadow-md transition-all duration-300 flex items-start justify-between gap-4"
                  >
                    <div className="flex gap-3">
                      <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 flex-shrink-0 h-fit">
                        <BookOpen size={18} />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-extrabold text-gray-900 leading-snug">
                          {material.title}
                        </h3>
                        {material.description && (
                          <p className="text-xs text-gray-600 leading-relaxed max-w-lg">
                            {material.description}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 text-[10px] text-gray-400 font-semibold">
                          <span className="flex items-center gap-1">
                            <Paperclip size={10} />
                            {material.fileName} ({formatBytes(material.fileSize)})
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar size={10} />
                            {new Date(material.createdAt).toLocaleDateString()}
                          </span>
                          {material.batch && (
                            <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 font-bold text-[9px] border border-teal-100">
                              Batch: {material.batch.name || material.batch.batchCode}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Download link */}
                      <a
                        href={`http://localhost:5000${material.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-xl bg-gray-50 text-gray-500 hover:bg-teal-50 hover:text-teal-600 transition"
                        title="Download file"
                      >
                        <Download size={14} />
                      </a>
                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(material.id)}
                        className="p-2 rounded-xl bg-gray-50 text-gray-500 hover:bg-rose-50 hover:text-rose-600 transition"
                        title="Delete resource"
                      >
                        <Trash2 size={14} />
                      </button>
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
