"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import trainerService from "@/services/trainer.service";

export default function HRTrainersPage() {
  const [trainers, setTrainers] = useState([]);
  const [filteredTrainers, setFilteredTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [specFilter, setSpecFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Pagination
  const [page, setPage] = useState(1);
  const limit = 8;

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState(null);

  // Form Field State
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    specialization: "",
    experience: 0,
    qualification: "",
    bio: "",
    joiningDate: "",
    status: "Active",
  });

  const fetchTrainersList = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await trainerService.getAllTrainers();
      if (res.success) {
        setTrainers(res.data || []);
      } else {
        setError(res.message || "Failed to retrieve trainer list");
      }
    } catch (err) {
      setError(err.message || "Failed to establish database connection");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainersList();
  }, []);

  // Filter application
  useEffect(() => {
    let output = trainers || [];

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      output = output.filter(
        (t) =>
          t.fullName?.toLowerCase().includes(q) ||
          t.email?.toLowerCase().includes(q) ||
          t.trainerId?.toLowerCase().includes(q) ||
          t.specialization?.toLowerCase().includes(q)
      );
    }

    if (specFilter !== "All") {
      output = output.filter((t) => t.specialization === specFilter);
    }

    if (statusFilter !== "All") {
      output = output.filter((t) => t.status === statusFilter);
    }

    setFilteredTrainers(output);
    setPage(1); // Reset page on filter change
  }, [trainers, searchQuery, specFilter, statusFilter]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "experience" ? Number(value) : value,
    }));
  };

  const openAdd = () => {
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      specialization: "",
      experience: 0,
      qualification: "",
      bio: "",
      joiningDate: new Date().toISOString().split("T")[0],
      status: "Active",
    });
    setSubmitError(null);
    setIsAddModalOpen(true);
  };

  const openEdit = (trainer) => {
    setSelectedTrainer(trainer);
    setFormData({
      fullName: trainer.fullName || "",
      email: trainer.email || "",
      phone: trainer.phone || "",
      specialization: trainer.specialization || "",
      experience: trainer.experience || 0,
      qualification: trainer.qualification || "",
      bio: trainer.bio || "",
      joiningDate: trainer.joiningDate
        ? new Date(trainer.joiningDate).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0],
      status: trainer.status || "Active",
    });
    setSubmitError(null);
    setIsEditModalOpen(true);
  };

  const openView = (trainer) => {
    setSelectedTrainer(trainer);
    setIsViewModalOpen(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await trainerService.createTrainer(formData);
      if (res.success) {
        setTrainers((prev) => [res.data, ...prev]);
        setIsAddModalOpen(false);
        setSuccessMessage("Trainer registered successfully!");
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        setSubmitError(res.message || "Failed to register trainer");
      }
    } catch (err) {
      setSubmitError(err.message || "Network transaction error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await trainerService.updateTrainer(selectedTrainer.id, formData);
      if (res.success) {
        setTrainers((prev) =>
          prev.map((t) => (t.id === selectedTrainer.id ? res.data : t))
        );
        setIsEditModalOpen(false);
        setSelectedTrainer(null);
        setSuccessMessage("Trainer details updated successfully!");
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        setSubmitError(res.message || "Failed to update trainer details");
      }
    } catch (err) {
      setSubmitError(err.message || "Network transaction error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (trainer) => {
    if (!confirm(`Are you sure you want to drop trainer ${trainer.fullName} from registry?`)) return;
    setIsDeleting(true);
    try {
      const res = await trainerService.deleteTrainer(trainer.id);
      if (res.success) {
        setTrainers((prev) => prev.filter((t) => t.id !== trainer.id));
        setSuccessMessage("Trainer dropped successfully.");
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        setError(res.message || "Unable to drop trainer");
      }
    } catch (err) {
      setError(err.message || "Delete transaction failure");
    } finally {
      setIsDeleting(false);
    }
  };

  // Pagination Logic
  const totalPages = Math.ceil(filteredTrainers.length / limit);
  const paginatedTrainers = filteredTrainers.slice((page - 1) * limit, page * limit);

  const specialties = ["All", ...new Set(trainers.map((t) => t.specialization).filter(Boolean))];

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 to-purple-950 p-6 rounded-3xl border border-slate-800 shadow-xl">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Sparkles className="text-purple-400" size={24} />
            Faculty Trainer Directory
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Register and manage TIMS instructional staff, specializations, and profiles.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchTrainersList}
            className="p-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-2xl transition-colors shadow-lg"
            title="Reload from Server"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-5 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm rounded-2xl transition-all shadow-lg shadow-purple-600/20 active:scale-95"
          >
            <Plus size={18} />
            Register Trainer
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-2xl flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        </div>
      )}
      {submitError && (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 px-4 py-3 rounded-2xl flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            <span>{submitError}</span>
          </div>
        </div>
      )}
      {successMessage && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-2xl flex items-center gap-2 text-sm">
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Filter panel */}
      <div className="bg-white p-5 border border-slate-100 rounded-3xl shadow-sm flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by ID, name, email, or specialization..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-slate-400" />
            <select
              value={specFilter}
              onChange={(e) => setSpecFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-3 text-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            >
              <option value="All">All Specializations</option>
              {specialties.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-3 text-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Grid Table */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <RefreshCw className="animate-spin text-purple-600" size={32} />
            <p className="text-slate-400 text-xs font-medium">Syncing trainer database...</p>
          </div>
        ) : paginatedTrainers.length === 0 ? (
          <div className="text-center py-24">
            <Briefcase size={48} className="mx-auto text-slate-350 mb-3" />
            <p className="text-slate-500 font-bold text-lg">No Trainers Registered</p>
            <p className="text-slate-400 text-xs mt-1">Try updating your filters or registering a new trainer.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-bold text-xs uppercase tracking-wider">
                  <th className="p-4">Trainer ID</th>
                  <th className="p-4">Name & Email</th>
                  <th className="p-4">Specialization</th>
                  <th className="p-4">Experience</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joining Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                {paginatedTrainers.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-purple-600 text-xs">
                      {t.trainerId || t.id.slice(0, 8)}
                    </td>
                    <td className="p-4">
                      <div>
                        <div className="font-bold text-slate-900">{t.fullName}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{t.email} • {t.phone}</div>
                      </div>
                    </td>
                    <td className="p-4 text-xs font-semibold text-slate-800">
                      {t.specialization}
                    </td>
                    <td className="p-4 text-xs text-slate-500 font-bold">
                      {t.experience} Years
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        t.status === "Active"
                          ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                          : "bg-slate-100 text-slate-500 border-slate-200"
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-slate-500">
                      {t.joiningDate ? new Date(t.joiningDate).toLocaleDateString() : "N/A"}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openView(t)}
                          className="p-2 hover:bg-slate-50 hover:text-blue-500 text-slate-400 rounded-xl transition"
                          title="View Profile"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => openEdit(t)}
                          className="p-2 hover:bg-slate-50 hover:text-amber-500 text-slate-400 rounded-xl transition"
                          title="Edit Details"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(t)}
                          className="p-2 hover:bg-slate-50 hover:text-rose-500 text-slate-400 rounded-xl transition"
                          title="Delete Trainer"
                          disabled={isDeleting}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-400">
              Showing page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page === 1 || loading}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                className="p-2 border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                disabled={page === totalPages || loading}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                className="p-2 border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Details Modal */}
      {isViewModalOpen && selectedTrainer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={() => setIsViewModalOpen(false)} />
          <div className="relative bg-white w-full max-w-lg rounded-3xl border border-slate-100 shadow-2xl p-6 text-slate-700 animate-in fade-in-50 duration-200">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="font-mono text-xs text-purple-600 font-bold">
                  {selectedTrainer.trainerId || selectedTrainer.id.slice(0, 8)}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">{selectedTrainer.fullName}</h3>
              </div>
              <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-xl">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-slate-400 font-bold block mb-1">Bio & Summary</span>
                <p className="text-slate-700 leading-relaxed italic">
                  "{selectedTrainer.bio || "No summary profile uploaded."}"
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 font-bold block mb-1">Specialization</span>
                  <span className="text-sm font-bold text-slate-800">{selectedTrainer.specialization}</span>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 font-bold block mb-1">Experience</span>
                  <span className="text-sm font-bold text-slate-800">{selectedTrainer.experience} Years</span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Email:</span>
                  <span className="text-slate-800 font-bold">{selectedTrainer.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Phone:</span>
                  <span className="text-slate-800 font-bold">{selectedTrainer.phone || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Qualification:</span>
                  <span className="text-slate-800 font-bold">{selectedTrainer.qualification || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Joining Date:</span>
                  <span className="text-slate-800 font-bold">
                    {selectedTrainer.joiningDate ? new Date(selectedTrainer.joiningDate).toLocaleDateString() : "N/A"}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex gap-3">
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  openEdit(selectedTrainer);
                }}
                className="flex-1 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl transition"
              >
                Edit details
              </button>
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="flex-1 py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl font-bold transition text-slate-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add & Edit Form Modal */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
            onClick={() => {
              setIsAddModalOpen(false);
              setIsEditModalOpen(false);
            }}
          />
          <div className="relative bg-white w-full max-w-lg rounded-3xl border border-slate-100 shadow-2xl overflow-hidden text-slate-700 animate-in fade-in-50 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900">
                {isAddModalOpen ? "Register Faculty Trainer" : "Modify Trainer Schema Details"}
              </h3>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setIsEditModalOpen(false);
                }}
                className="text-slate-400 hover:text-slate-650 p-1"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={isAddModalOpen ? handleAddSubmit : handleEditSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 font-bold mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleFormChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Email Address *</label>
                  <input
                    type="email"
                    required
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Phone Number *</label>
                  <input
                    type="text"
                    required
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-slate-500 font-bold mb-1.5">Specialization *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Python, Machine Learning"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Experience (Yrs) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    name="experience"
                    value={formData.experience}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Qualification</label>
                  <input
                    type="text"
                    placeholder="e.g. B.Tech, Ph.D"
                    name="qualification"
                    value={formData.qualification}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Status *</label>
                  <select
                    required
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-slate-500 font-bold mb-1.5">Joining Date *</label>
                  <input
                    type="date"
                    required
                    name="joiningDate"
                    value={formData.joiningDate}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1.5">Biography & Summary</label>
                <textarea
                  rows={3}
                  name="bio"
                  value={formData.bio}
                  onChange={handleFormChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl transition disabled:opacity-50"
                >
                  {isSubmitting ? "Processing..." : isAddModalOpen ? "Commit Record" : "Save Updates"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setIsEditModalOpen(false);
                  }}
                  className="flex-1 py-3 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-650 font-bold rounded-2xl transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
