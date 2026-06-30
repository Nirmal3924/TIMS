"use client";

import { useState, useEffect } from "react";
import { 
  BookOpen, Search, Download, Eye, FileText, Calendar, 
  User, RefreshCw, AlertCircle, Topic, FolderMinus, Layers
} from "lucide-react";
import studyMaterialService from "@/services/studyMaterial.service";

export default function StudentStudyMaterialPage() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("All");

  // Detail Modal
  const [activeMaterial, setActiveMaterial] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const fetchMaterials = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await studyMaterialService.getStudentMaterials({ search });
      if (res?.success) {
        setMaterials(res.materials || []);
      }
    } catch (err) {
      setError(err?.message || "Failed to load study materials");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [search]);

  const handleViewDetails = async (materialId) => {
    setLoadingDetail(true);
    try {
      const data = await studyMaterialService.getById(materialId);
      setActiveMaterial(data);
      // Track view log silently
      await studyMaterialService.trackView(materialId);
      fetchMaterials(); // reload list metrics
    } catch (err) {
      alert("Failed to view details: " + err.message);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleDownload = async (materialId, fileId, fileName) => {
    try {
      // Track download log
      await studyMaterialService.trackDownload(materialId);
      
      const url = studyMaterialService.getDownloadUrl(fileId);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      fetchMaterials(); // Refresh count metrics
    } catch (err) {
      alert("Download failed: " + err.message);
    }
  };

  // Get unique topics for filters
  const topics = ["All", ...new Set(materials.map(m => m.topic).filter(Boolean))];

  const filteredMaterials = materials.filter(m => {
    if (selectedTopic === "All") return true;
    return m.topic === selectedTopic;
  });

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-3">
            <BookOpen className="text-pink-500" size={28} /> Study Materials
          </h1>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-tight mt-1">
            Access, read, and download study resources for your batch
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search topic or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 hover:bg-gray-100/70 focus:bg-white border border-gray-200 focus:border-pink-300 focus:ring-2 focus:ring-pink-100 rounded-2xl transition duration-200 text-sm"
          />
          <Search className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
        </div>
      </div>

      {/* Topics Filters */}
      {topics.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {topics.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTopic(t)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                selectedTopic === t
                  ? "bg-pink-500 text-white shadow-md shadow-pink-100"
                  : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-100"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {/* Main Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-gray-100">
          <RefreshCw className="animate-spin text-pink-500 mb-4" size={32} />
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Loading Learning Materials...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-white rounded-3xl border border-gray-100">
          <AlertCircle className="text-rose-500 mx-auto mb-3" size={36} />
          <h3 className="text-sm font-bold text-gray-800">Error Loading Material</h3>
          <p className="text-xs text-gray-500 mt-1">{error}</p>
        </div>
      ) : filteredMaterials.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-gray-100">
          <FolderMinus className="text-gray-300 mx-auto mb-3" size={40} />
          <h3 className="text-sm font-bold text-gray-800">No Learning Materials</h3>
          <p className="text-xs text-gray-500 mt-1">Check back later for uploaded study materials.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMaterials.map((material) => (
            <div 
              key={material.id}
              className="bg-white rounded-3xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-pink-600 bg-pink-50 px-2 py-0.5 rounded-md">
                    {material.topic || "General"}
                  </span>
                  <span className="text-[10px] text-gray-400 font-bold flex items-center gap-1">
                    <Eye size={12} /> {material.totalViews} views
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-black text-gray-900 line-clamp-1">{material.title}</h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{material.description || "No description provided."}</p>
                </div>

                <div className="pt-2 border-t border-gray-50 space-y-1.5 text-xs text-gray-500">
                  <div className="flex items-center gap-1.5">
                    <User size={13} className="text-gray-400" />
                    <span>Trainer: {material.trainer?.fullName}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar size={13} className="text-gray-400" />
                    <span>Uploaded: {new Date(material.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  onClick={() => handleViewDetails(material.id)}
                  disabled={loadingDetail}
                  className="flex-1 py-2.5 bg-gray-50 hover:bg-pink-50 hover:text-pink-600 border border-gray-100 hover:border-pink-200 text-gray-700 text-xs font-bold rounded-2xl transition duration-150 flex items-center justify-center gap-1"
                >
                  <Eye size={14} /> View Material
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details View Modal */}
      {activeMaterial && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-gray-100 max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="text-base font-black text-gray-900">{activeMaterial.title}</h3>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-0.5">Topic: {activeMaterial.topic || "General"}</p>
              </div>
              <button 
                onClick={() => setActiveMaterial(null)} 
                className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400 transition"
              >
                ✕
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              <div>
                <h4 className="font-bold text-gray-400 uppercase tracking-wider mb-1">Description</h4>
                <p className="text-gray-700 leading-relaxed bg-gray-50/50 p-3.5 rounded-2xl border border-gray-100/50">{activeMaterial.description || "No description provided."}</p>
              </div>

              {activeMaterial.files?.length > 0 ? (
                <div>
                  <h4 className="font-bold text-gray-400 uppercase tracking-wider mb-2">Resource Files</h4>
                  <div className="space-y-2">
                    {activeMaterial.files.map((file) => (
                      <div key={file.id} className="flex justify-between items-center p-3 border border-gray-100 rounded-2xl hover:bg-gray-50/30 transition">
                        <span className="font-semibold text-gray-700 flex items-center gap-2 truncate max-w-[280px]">
                          <FileText size={15} className="text-gray-400 flex-shrink-0" /> 
                          <span className="truncate">{file.fileName}</span>
                          <span className="text-[10px] text-gray-400 font-normal">({(file.fileSize / 1024 / 1024).toFixed(2)} MB)</span>
                        </span>
                        <button 
                          onClick={() => handleDownload(activeMaterial.id, file.id, file.fileName)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-pink-500 hover:bg-pink-600 text-white rounded-xl font-bold shadow-md shadow-pink-100 transition"
                        >
                          <Download size={13} /> Download
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-gray-400 py-4 text-center">No files attached to this learning material.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
