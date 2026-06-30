"use client";

import { useState, useEffect } from "react";
import { 
  BookOpen, Search, Plus, Trash2, Edit2, Download, 
  Eye, RefreshCw, X, AlertCircle, BarChart2, Check, Layers
} from "lucide-react";
import studyMaterialService from "@/services/studyMaterial.service";
import batchService from "@/services/batch.service";
import courseService from "@/services/course.service";

export default function TrainerStudyMaterialPage() {
  const [materials, setMaterials] = useState([]);
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Overview stats
  const [stats, setStats] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);

  // Form states
  const [formMaterialId, setFormMaterialId] = useState(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formTopic, setFormTopic] = useState("");
  const [formBatchId, setFormBatchId] = useState("");
  const [formStatus, setFormStatus] = useState("Draft");
  const [formVisibility, setFormVisibility] = useState("Batch");
  const [formFiles, setFormFiles] = useState([]);

  // Analytics details
  const [activeMaterial, setActiveMaterial] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const params = {
        search,
        batchId: selectedBatch || undefined,
        courseId: selectedCourse || undefined,
        status: selectedStatus || undefined
      };
      const res = await studyMaterialService.getAll(params);
      if (res?.success) {
        setMaterials(res.materials || []);
      }
    } catch (err) {
      setError("Failed to load study materials: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchOverviewStats = async () => {
    try {
      const data = await studyMaterialService.getTrainerStats();
      setStats(data);
    } catch (err) {
      console.error("Failed to load overall metrics", err);
    }
  };

  const fetchFilters = async () => {
    try {
      const batchRes = await batchService.getAllBatches(1, 100);
      if (batchRes?.success) {
        setBatches(Array.isArray(batchRes.data) ? batchRes.data : batchRes.data?.batches || []);
      }
      const courseRes = await courseService.getAllCourses();
      if (courseRes?.success) {
        setCourses(courseRes.data || []);
      }
    } catch (err) {
      console.error("Failed to load filters", err);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [search, selectedBatch, selectedCourse, selectedStatus]);

  useEffect(() => {
    fetchOverviewStats();
    fetchFilters();
  }, []);

  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    if (!formTitle || !formBatchId) {
      alert("Title and Batch selection are required.");
      return;
    }

    const formData = new FormData();
    formData.append("title", formTitle);
    formData.append("description", formDescription);
    formData.append("topic", formTopic);
    formData.append("batchId", formBatchId);
    formData.append("status", formStatus);
    formData.append("visibility", formVisibility);

    Array.from(formFiles).forEach(file => {
      formData.append("files", file);
    });

    try {
      let res;
      if (formMaterialId) {
        res = await studyMaterialService.update(formMaterialId, formData);
      } else {
        res = await studyMaterialService.create(formData);
      }

      if (res?.success) {
        alert(formMaterialId ? "Study material updated" : "Study material uploaded");
        setIsCreateModalOpen(false);
        resetForm();
        fetchMaterials();
        fetchOverviewStats();
      } else {
        alert(res?.message || "Failed to save material");
      }
    } catch (err) {
      alert(err.message || "An error occurred");
    }
  };

  const resetForm = () => {
    setFormMaterialId(null);
    setFormTitle("");
    setFormDescription("");
    setFormTopic("");
    setFormBatchId("");
    setFormStatus("Draft");
    setFormVisibility("Batch");
    setFormFiles([]);
  };

  const openEditModal = (material) => {
    setFormMaterialId(material.id);
    setFormTitle(material.title);
    setFormDescription(material.description || "");
    setFormTopic(material.topic || "");
    setFormBatchId(material.batchId);
    setFormStatus(material.status);
    setFormVisibility(material.visibility);
    setFormFiles([]);
    setIsCreateModalOpen(true);
  };

  const handleDeleteMaterial = async (id) => {
    if (!confirm("Are you sure you want to delete this study material?")) return;
    try {
      const res = await studyMaterialService.delete(id);
      if (res?.success) {
        alert("Study material deleted successfully");
        fetchMaterials();
        fetchOverviewStats();
      } else {
        alert(res?.message || "Failed to delete");
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handlePublishToggle = async (material) => {
    try {
      let res;
      if (material.status === "Published") {
        res = await studyMaterialService.unpublish(material.id);
      } else {
        res = await studyMaterialService.publish(material.id);
      }
      if (res?.success) {
        fetchMaterials();
        fetchOverviewStats();
      } else {
        alert(res?.message || "Toggle publish failed");
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const openAnalyticsModal = async (material) => {
    setActiveMaterial(material);
    setIsAnalyticsModalOpen(true);
    setAnalyticsLoading(true);
    try {
      const data = await studyMaterialService.getAnalytics(material.id);
      setAnalyticsData(data);
    } catch (err) {
      alert("Failed to load analytics: " + err.message);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const handleDownload = (fileId, fileName) => {
    const url = studyMaterialService.getDownloadUrl(fileId);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-3">
            <BookOpen className="text-pink-500" size={28} /> Study Materials Management
          </h1>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mt-1">
            Upload, publish, and monitor batches' educational study guides
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => { resetForm(); setIsCreateModalOpen(true); }}
            className="flex items-center gap-2 px-5 py-3 bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold rounded-2xl shadow-lg shadow-pink-100 transition duration-200"
          >
            <Plus size={16} /> Upload Material
          </button>
        </div>
      </div>

      {/* KPI Stats Overview Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 border border-gray-100 rounded-3xl shadow-sm text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase">Total Materials</p>
            <p className="text-xl font-black text-gray-900 mt-1">{stats.totalMaterials}</p>
          </div>
          <div className="bg-white p-4 border border-gray-100 rounded-3xl shadow-sm text-center">
            <p className="text-[10px] text-emerald-600 font-bold uppercase">Published</p>
            <p className="text-xl font-black text-emerald-750 mt-1">{stats.publishedMaterials}</p>
          </div>
          <div className="bg-white p-4 border border-gray-100 rounded-3xl shadow-sm text-center">
            <p className="text-[10px] text-gray-500 font-bold uppercase">Downloads</p>
            <p className="text-xl font-black text-gray-900 mt-1">{stats.totalDownloads}</p>
          </div>
          <div className="bg-white p-4 border border-gray-100 rounded-3xl shadow-sm text-center">
            <p className="text-[10px] text-pink-600 font-bold uppercase">Views</p>
            <p className="text-xl font-black text-pink-900 mt-1">{stats.totalViews}</p>
          </div>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search topic or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 hover:bg-gray-100/70 focus:bg-white border border-gray-200 focus:border-pink-300 focus:ring-2 focus:ring-pink-100 rounded-2xl transition duration-200 text-sm"
          />
          <Search className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
        </div>

        {/* Batch */}
        <select
          value={selectedBatch}
          onChange={(e) => setSelectedBatch(e.target.value)}
          className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 focus:border-pink-300 rounded-2xl text-sm"
        >
          <option value="">Filter by Batch</option>
          {batches.map(b => (
            <option key={b.id} value={b.id}>{b.batchCode || b.name}</option>
          ))}
        </select>

        {/* Course */}
        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 focus:border-pink-300 rounded-2xl text-sm"
        >
          <option value="">Filter by Course</option>
          {courses.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        {/* Status */}
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 focus:border-pink-300 rounded-2xl text-sm"
        >
          <option value="">Filter by Status</option>
          <option value="Draft">Draft</option>
          <option value="Published">Published</option>
          <option value="Archived">Archived</option>
        </select>
      </div>

      {/* Grid listing */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-gray-100">
          <RefreshCw className="animate-spin text-pink-500 mb-4" size={32} />
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Loading Study Materials...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-white rounded-3xl border border-gray-100">
          <AlertCircle className="text-rose-500 mx-auto mb-3" size={36} />
          <h3 className="text-sm font-bold text-gray-800">Something went wrong</h3>
          <p className="text-xs text-gray-500 mt-1">{error}</p>
        </div>
      ) : materials.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-gray-100">
          <Layers className="text-gray-300 mx-auto mb-3" size={40} />
          <h3 className="text-sm font-bold text-gray-800">No Materials Found</h3>
          <p className="text-xs text-gray-500 mt-1">Click "Upload Material" to publish guides.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {materials.map((m) => (
            <div 
              key={m.id} 
              className="bg-white rounded-3xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-pink-600 bg-pink-50 px-2 py-0.5 rounded-md">
                    {m.batch?.batchCode || "Batch"}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    m.status === "Published" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-gray-50 text-gray-600 border border-gray-200"
                  }`}>
                    {m.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-black text-gray-900 line-clamp-1">{m.title}</h3>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">{m.topic || "Topic Not Assigned"}</p>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{m.description || "No description provided."}</p>
                </div>

                <div className="pt-2 border-t border-gray-50 grid grid-cols-2 text-xs text-gray-600">
                  <div>Views: <span className="font-semibold text-gray-800">{m.totalViews}</span></div>
                  <div>Downloads: <span className="font-semibold text-gray-800">{m.totalDownloads}</span></div>
                </div>

                {m.files?.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Resource Attachments:</p>
                    {m.files.map(file => (
                      <button 
                        key={file.id} 
                        onClick={() => handleDownload(file.id, file.fileName)} 
                        className="text-left text-pink-500 hover:underline flex items-center gap-1 text-[11px]"
                      >
                        <Download size={11} /> {file.fileName}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Operations Footer */}
              <div className="mt-5 pt-3 border-t border-gray-50 flex items-center justify-between gap-1">
                <button
                  onClick={() => openAnalyticsModal(m)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-pink-50 hover:text-pink-600 text-gray-600 text-[11px] font-bold rounded-xl border border-gray-100 transition"
                >
                  <BarChart2 size={13} /> View Analytics
                </button>

                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => handlePublishToggle(m)}
                    className={`p-2 rounded-xl ${m.status === 'Published' ? 'text-emerald-600 hover:bg-emerald-50' : 'text-gray-400 hover:bg-gray-50'}`}
                    title={m.status === 'Published' ? "Unpublish" : "Publish"}
                  >
                    <Check size={15} />
                  </button>
                  <button 
                    onClick={() => openEditModal(m)}
                    className="p-2 hover:bg-gray-50 text-blue-500 rounded-xl"
                    title="Edit"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button 
                    onClick={() => handleDeleteMaterial(m.id)}
                    className="p-2 hover:bg-rose-50 text-rose-500 rounded-xl"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MATERIAL DIALOG MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveMaterial} className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-gray-100 max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-base font-black text-gray-900">
                {formMaterialId ? "Edit Study Resource" : "Upload Study Resource"}
              </h3>
              <button type="button" onClick={() => setIsCreateModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase">Resource Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Next.js App Router Cheat Sheet"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 rounded-2xl text-xs focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase">Topic / Tag</label>
                <input
                  type="text"
                  placeholder="e.g. State Management"
                  value={formTopic}
                  onChange={(e) => setFormTopic(e.target.value)}
                  className="w-full bg-gray-50 px-4 py-2.5 border border-gray-200 rounded-2xl text-xs focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase">Description</label>
                <textarea
                  placeholder="What is this resource guide about..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full bg-gray-50 p-3 border border-gray-200 rounded-2xl text-xs focus:bg-white min-h-[80px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Assign to Batch</label>
                  <select
                    required
                    value={formBatchId}
                    onChange={(e) => setFormBatchId(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl text-xs"
                  >
                    <option value="">Select Batch</option>
                    {batches.map(b => (
                      <option key={b.id} value={b.id}>{b.batchCode || b.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-500 uppercase">Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full bg-gray-50 px-3 py-2.5 border border-gray-200 rounded-2xl text-xs"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500 uppercase font-black">Upload Files (Max 100MB)</label>
                <input
                  type="file"
                  multiple
                  onChange={(e) => setFormFiles(e.target.files)}
                  className="w-full bg-gray-50 p-2 border border-gray-200 rounded-2xl text-xs"
                />
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 border border-gray-200 rounded-xl font-bold text-gray-600">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl font-bold shadow-md shadow-pink-100">Save Resource</button>
            </div>
          </form>
        </div>
      )}

      {/* ANALYTICS DETAILS OVERLAY */}
      {isAnalyticsModalOpen && activeMaterial && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-gray-100">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-base font-black text-gray-900">Resource Access Insights</h3>
              <button onClick={() => setIsAnalyticsModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
            </div>

            <div className="p-6">
              {analyticsLoading ? (
                <div className="flex justify-center py-10"><RefreshCw className="animate-spin text-pink-500" size={24} /></div>
              ) : !analyticsData ? (
                <p className="text-center text-xs text-gray-400">Failed to load analytics details.</p>
              ) : (
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-pink-50 rounded-2xl text-center">
                    <p className="text-[9px] text-pink-600 font-bold uppercase">Total Views</p>
                    <p className="text-lg font-black text-pink-900 mt-1">{analyticsData.totalViews}</p>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-2xl text-center">
                    <p className="text-[9px] text-emerald-600 font-bold uppercase">Downloads</p>
                    <p className="text-lg font-black text-emerald-900 mt-1">{analyticsData.totalDownloads}</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-2xl text-center">
                    <p className="text-[9px] text-blue-600 font-bold uppercase">Unique Users</p>
                    <p className="text-lg font-black text-blue-900 mt-1">{analyticsData.uniqueStudents}</p>
                  </div>

                  {analyticsData.lastDownloadDate && (
                    <div className="border border-gray-100 rounded-2xl p-3 mt-2 col-span-3 text-center text-gray-500">
                      Last Download Occurrence: <span className="font-bold text-gray-800">{new Date(analyticsData.lastDownloadDate).toLocaleString()}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
